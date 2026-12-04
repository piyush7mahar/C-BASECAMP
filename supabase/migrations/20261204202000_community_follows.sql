-- Apply after 20261204201500_community_notifications.sql. Activity and notice
-- creation are one transaction. Existing username/role/auth structures stay intact.
begin;

create table public.community_follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  followed_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('pending','accepted','rejected','cancelled')),
  created_at timestamptz not null default pg_catalog.now(),
  resolved_at timestamptz,
  primary key (follower_id, followed_id),
  constraint community_follows_no_self check (follower_id <> followed_id),
  constraint community_follows_status_resolution check ((status = 'pending') = (resolved_at is null))
);
create index community_follows_by_target on public.community_follows (followed_id, status, created_at desc, follower_id);
create index community_follows_by_sender on public.community_follows (follower_id, status, created_at desc, followed_id);
create index community_follows_terminal_retention on public.community_follows (resolved_at)
  where status in ('rejected','cancelled');
alter table public.community_follows enable row level security;
revoke all on table public.community_follows from public, anon, authenticated;

create table public.community_follow_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  requires_approval boolean not null default false
);
alter table public.community_follow_preferences enable row level security;
revoke all on table public.community_follow_preferences from public, anon, authenticated;

create function basecamp_private.follow_target_id(p_username text)
returns uuid
language sql stable set search_path = ''
as $$
  select p.id from public.profiles p
  where p.username is not null
    and pg_catalog.octet_length(p_username) between 3 and 24
    and p_username collate pg_catalog."C" ~ '^[a-zA-Z0-9][a-zA-Z0-9_]{1,22}[a-zA-Z0-9]$'
    and pg_catalog.lower(p.username) = pg_catalog.lower(p_username collate pg_catalog."C");
$$;
revoke all on function basecamp_private.follow_target_id(text) from public, anon, authenticated;

create function basecamp_private.follow_is_owner(p_user_id uuid)
returns boolean
language sql stable set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = p_user_id and basecamp_private.community_role(p.id, p.role) = 'owner'
  );
$$;
revoke all on function basecamp_private.follow_is_owner(uuid) from public, anon, authenticated;

create function basecamp_private.follow_requires_approval(p_actor uuid, p_target uuid)
returns boolean
language sql stable set search_path = ''
as $$
  select not basecamp_private.follow_is_owner(p_actor)
    and not basecamp_private.follow_is_owner(p_target)
    and exists (
      select 1 from public.community_follow_preferences prefs
      where prefs.user_id = p_target and prefs.requires_approval
    );
$$;
revoke all on function basecamp_private.follow_requires_approval(uuid, uuid) from public, anon, authenticated;

create function basecamp_private.follow_flags(p_actor uuid, p_target uuid)
returns table(viewer_follows boolean, viewer_requested boolean, follows_you boolean, approval_required boolean, blocked boolean)
language sql stable set search_path = ''
as $$
  select
    exists (select 1 from public.community_follows f
      where f.follower_id = p_actor and f.followed_id = p_target and f.status = 'accepted'),
    exists (select 1 from public.community_follows f
      where f.follower_id = p_actor and f.followed_id = p_target and f.status = 'pending'),
    exists (select 1 from public.community_follows f
      where f.follower_id = p_target and f.followed_id = p_actor and f.status = 'accepted'),
    basecamp_private.follow_requires_approval(p_actor, p_target),
    -- The viewer can see only the block they themselves created. The
    -- mutation still respects both directions without publishing which.
    exists (select 1 from public.community_dm_blocks b
      where b.blocker_id = p_actor and b.blocked_id = p_target);
$$;
revoke all on function basecamp_private.follow_flags(uuid, uuid) from public, anon, authenticated;

create function public.community_follow_state(p_username text)
returns table(
  followers bigint, following bigint, viewer_follows boolean, viewer_requested boolean,
  follows_you boolean, approval_required boolean, blocked boolean
)
language sql stable security definer set search_path = ''
as $$
  select
    (select count(*) from public.community_follows f where f.followed_id = target.id and f.status = 'accepted'),
    (select count(*) from public.community_follows f where f.follower_id = target.id and f.status = 'accepted'),
    flags.viewer_follows, flags.viewer_requested, flags.follows_you, flags.approval_required, flags.blocked
  from (select basecamp_private.follow_target_id(p_username) as id) target
  cross join lateral basecamp_private.follow_flags((select auth.uid()), target.id) flags
  where target.id is not null;
$$;
revoke all on function public.community_follow_state(text) from public, anon, authenticated;
grant execute on function public.community_follow_state(text) to anon, authenticated;

create function public.community_follow_states(p_usernames text[])
returns table(
  username text, followers bigint, following bigint, viewer_follows boolean, viewer_requested boolean,
  follows_you boolean, approval_required boolean, blocked boolean
)
language sql stable security definer set search_path = ''
as $$
  with requested_ids as (
    select distinct basecamp_private.follow_target_id(x.name) as id
    from pg_catalog.unnest(
      case when pg_catalog.cardinality(p_usernames) between 1 and 20 and auth.uid() is not null
        then p_usernames else array[]::text[] end
    ) as x(name)
  )
  select p.username, s.followers, s.following, s.viewer_follows, s.viewer_requested,
    s.follows_you, s.approval_required, s.blocked
  from requested_ids r join public.profiles p on p.id = r.id
  cross join lateral public.community_follow_state(p.username) s
  order by p.username;
$$;
revoke all on function public.community_follow_states(text[]) from public, anon, authenticated;
grant execute on function public.community_follow_states(text[]) to authenticated;

create function public.community_follow_list(
  p_username text, p_direction text, p_limit integer default 24, p_offset integer default 0
)
returns table(
  username text, display_name text, avatar_color text, role text,
  viewer_follows boolean, viewer_requested boolean, follows_you boolean, approval_required boolean, blocked boolean
)
language sql stable security definer set search_path = ''
as $$
  with target as (select basecamp_private.follow_target_id(p_username) as id),
  peers as (
    select f.follower_id as id, f.created_at from public.community_follows f, target
    where p_direction = 'followers' and f.followed_id = target.id and f.status = 'accepted'
    union all
    select f.followed_id as id, f.created_at from public.community_follows f, target
    where p_direction = 'following' and f.follower_id = target.id and f.status = 'accepted'
  )
  select p.username, basecamp_private.community_display_name(p.display_name),
    p.avatar_color, basecamp_private.community_role(p.id, p.role),
    flags.viewer_follows, flags.viewer_requested, flags.follows_you, flags.approval_required, flags.blocked
  from peers r join public.profiles p on p.id = r.id
  cross join lateral basecamp_private.follow_flags((select auth.uid()), p.id) flags
  where p.username is not null and coalesce(p_offset, 0) between 0 and 1000
  order by r.created_at desc, p.username
  limit least(greatest(coalesce(p_limit, 24), 1), 50)
  offset least(greatest(coalesce(p_offset, 0), 0), 1000);
$$;
revoke all on function public.community_follow_list(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.community_follow_list(text, text, integer, integer) to anon, authenticated;

create function public.community_follow_privacy()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select basecamp_private.follow_requires_approval(null, (select auth.uid()));
$$;
revoke all on function public.community_follow_privacy() from public, anon, authenticated;
grant execute on function public.community_follow_privacy() to authenticated;

create function public.community_set_follow_privacy(p_requires_approval boolean)
returns boolean
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
begin
  if v_actor is null then raise exception using errcode = '42501', message = 'sign_in_required'; end if;
  if p_requires_approval is null then raise exception using errcode = '22023', message = 'invalid_follow_privacy'; end if;
  if not exists (select 1 from public.profiles p where p.id = v_actor and p.username is not null) then
    raise exception using errcode = '42501', message = 'username_required';
  end if;

  perform community_dm_internal.lock_accounts(v_actor);
  -- Owner accounts are always effectively open; do not maintain an inert preference.
  if p_requires_approval and not basecamp_private.follow_is_owner(v_actor) then
    insert into public.community_follow_preferences(user_id, requires_approval)
      values(v_actor, true)
    on conflict (user_id) do nothing;
    return true;
  end if;
  delete from public.community_follow_preferences prefs where prefs.user_id = v_actor;
  -- Privacy affects future requests; existing pending decisions stay actionable.
  return false;
end;
$$;
revoke all on function public.community_set_follow_privacy(boolean) from public, anon, authenticated;
grant execute on function public.community_set_follow_privacy(boolean) to authenticated;

create function public.community_set_follow(p_username text, p_follow boolean)
returns table(
  followers bigint, following bigint, viewer_follows boolean, viewer_requested boolean,
  follows_you boolean, approval_required boolean, blocked boolean
)
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_target uuid;
  v_previous text;
  v_resolved_at timestamptz;
  v_next text;
  v_now timestamptz;
begin
  if v_actor is null then raise exception using errcode = '42501', message = 'sign_in_required'; end if;
  if not exists (select 1 from public.profiles p where p.id = v_actor and p.username is not null) then
    raise exception using errcode = '42501', message = 'username_required';
  end if;
  v_target := basecamp_private.follow_target_id(p_username);
  if p_follow is null or v_target = v_actor then
    raise exception using errcode = '22023', message = 'invalid_follow';
  end if;
  if v_target is null then raise exception using errcode = '42501', message = 'follow_unavailable'; end if;

  -- Same ordered pair locks as messaging and blocking. All decisions and
  -- notice writes happen after that lock and in the same transaction.
  perform community_dm_internal.lock_accounts(v_actor, v_target);
  v_now := pg_catalog.clock_timestamp();
  if p_follow and community_dm_internal.blocked(v_actor, v_target) then
    raise exception using errcode = '42501', message = 'follow_unavailable';
  end if;
  select f.status, f.resolved_at into v_previous, v_resolved_at
  from public.community_follows f
  where f.follower_id = v_actor and f.followed_id = v_target;

  if p_follow then
    if (v_previous = 'rejected' and v_resolved_at > v_now - interval '24 hours')
      or (v_previous = 'cancelled' and v_resolved_at > v_now - interval '60 seconds') then
      raise exception using errcode = 'PT429', message = 'follow_request_limited';
    end if;
    if v_previous is null or v_previous in ('rejected','cancelled') then
      v_next := case when basecamp_private.follow_requires_approval(v_actor, v_target) then 'pending' else 'accepted' end;
      insert into public.community_follows(follower_id, followed_id, status, created_at, resolved_at)
        values(v_actor, v_target, v_next, v_now, case when v_next = 'accepted' then v_now end)
      on conflict (follower_id, followed_id) do update
        set status = excluded.status, created_at = excluded.created_at, resolved_at = excluded.resolved_at;
      if v_next = 'pending' then
        perform basecamp_private.emit_follow_notice(v_target, v_actor, 'follow_request');
      else
        perform basecamp_private.emit_follow_notice(v_target, v_actor, 'new_follower');
      end if;
    end if;
  elsif v_previous in ('pending','accepted') then
    -- A short private cooldown on cancellation/unfollow closes the
    -- request/cancel spam loop without changing counts or leaking rejection.
    update public.community_follows f set status = 'cancelled', resolved_at = v_now
    where f.follower_id = v_actor and f.followed_id = v_target;
    if v_previous = 'pending' then
      perform basecamp_private.clear_follow_request_notice(v_target, v_actor);
    end if;
  end if;

  return query select s.followers, s.following, s.viewer_follows, s.viewer_requested,
     s.follows_you, s.approval_required, s.blocked
  from public.community_follow_state(p_username) s;
end;
$$;
revoke all on function public.community_set_follow(text, boolean) from public, anon, authenticated;
grant execute on function public.community_set_follow(text, boolean) to authenticated;

create function public.community_respond_follow(p_username text, p_accept boolean)
returns boolean
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_sender uuid;
begin
  if v_actor is null then raise exception using errcode = '42501', message = 'sign_in_required'; end if;
  v_sender := basecamp_private.follow_target_id(p_username);
  if p_accept is null or v_sender is null or v_sender = v_actor then
    raise exception using errcode = '22023', message = 'invalid_follow';
  end if;

  perform community_dm_internal.lock_accounts(v_actor, v_sender);
  if community_dm_internal.blocked(v_actor, v_sender) then return false; end if;
  -- Only the authenticated recipient can resolve this exact pending row.
  update public.community_follows f
  set status = case when p_accept then 'accepted' else 'rejected' end, resolved_at = pg_catalog.clock_timestamp()
  where f.followed_id = v_actor and f.follower_id = v_sender and f.status = 'pending';
  if not found then return false; end if;
  perform basecamp_private.clear_follow_request_notice(v_actor, v_sender);
  if p_accept then
    perform basecamp_private.emit_follow_notice(v_sender, v_actor, 'follow_accepted');
  end if;
  return true;
end;
$$;
revoke all on function public.community_respond_follow(text, boolean) from public, anon, authenticated;
grant execute on function public.community_respond_follow(text, boolean) to authenticated;

-- Compatibility for a request-only pane. Reads only the recipient's pending
-- users and uses the same public projection, not the raw profiles table.
create function public.community_follow_notifications()
returns table(username text, display_name text, avatar_color text, role text, requested_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select p.username, basecamp_private.community_display_name(p.display_name), p.avatar_color,
    basecamp_private.community_role(p.id, p.role), f.created_at
  from public.community_follows f join public.profiles p on p.id = f.follower_id
  where f.followed_id = (select auth.uid()) and f.status = 'pending'
  order by f.created_at desc, p.username limit 50;
$$;

create function public.community_follow_notification_count()
returns bigint
language sql stable security definer set search_path = ''
as $$
  select count(*) from public.community_follows f
  where f.followed_id = (select auth.uid()) and f.status = 'pending';
$$;
revoke all on function public.community_follow_notifications(), public.community_follow_notification_count()
  from public, anon, authenticated;
grant execute on function public.community_follow_notifications(), public.community_follow_notification_count()
  to authenticated;

-- Optional admin maintenance (not scheduled): terminal rows older than 7 days
-- may be pruned from community_follows after their invisible cooldowns expire.
-- Leave accepted/pending relationships untouched.
commit;
