-- Private, text-only, 1:1 messaging. Apply after the community identity migration.
-- Clients have no table access; authenticated users use participant-checked RPCs.
begin;

create table public.community_dm_conversations (
  id uuid primary key default gen_random_uuid(),
  user_low uuid not null references public.profiles(id) on delete cascade,
  user_high uuid not null references public.profiles(id) on delete cascade,
  created_by uuid not null,
  created_at timestamptz not null default clock_timestamp(),
  constraint community_dm_canonical_pair check (user_low < user_high),
  constraint community_dm_creator_is_member check (created_by in (user_low, user_high)),
  constraint community_dm_unique_pair unique (user_low, user_high)
);

create index community_dm_conversations_by_high on public.community_dm_conversations (user_high);
create index community_dm_conversations_by_creator on public.community_dm_conversations (created_by, created_at desc);

create table public.community_dm_members (
  conversation_id uuid not null references public.community_dm_conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default clock_timestamp(),
  last_read_id bigint not null default 0 check (last_read_id >= 0),
  primary key (conversation_id, user_id)
);

create index community_dm_members_by_user on public.community_dm_members (user_id);

create table public.community_dm_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null,
  sender_id uuid not null,
  body text not null,
  created_at timestamptz not null default clock_timestamp(),
  constraint community_dm_sender_is_member foreign key (conversation_id, sender_id)
    references public.community_dm_members(conversation_id, user_id) on delete cascade,
  constraint community_dm_message_body check (
    char_length(body) between 1 and 2000
    and body = btrim(body, U&'\0009\000A\000B\000C\000D\0020\0085\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\200B\2028\2029\202F\205F\3000\FEFF')
  )
);

create index community_dm_messages_by_conversation on public.community_dm_messages (conversation_id, id desc);
create index community_dm_messages_by_sender on public.community_dm_messages (sender_id, created_at desc);

create table public.community_dm_privacy (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  inbox_policy text not null default 'everyone' check (inbox_policy in ('everyone', 'nobody'))
);

create table public.community_dm_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default clock_timestamp(),
  primary key (blocker_id, blocked_id),
  constraint community_dm_no_self_block check (blocker_id <> blocked_id)
);

create index community_dm_blocks_by_target on public.community_dm_blocks (blocked_id);

create table public.community_dm_reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('spam', 'harassment', 'impersonation', 'other')),
  details text not null default '' check (char_length(details) <= 1000),
  created_at timestamptz not null default clock_timestamp(),
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'closed')),
  constraint community_dm_no_self_report check (reporter_id <> reported_user_id)
);

create index community_dm_reports_by_reporter on public.community_dm_reports (reporter_id, created_at desc);
create index community_dm_reports_by_subject on public.community_dm_reports (reported_user_id);

alter table public.community_dm_conversations enable row level security;
alter table public.community_dm_members enable row level security;
alter table public.community_dm_messages enable row level security;
alter table public.community_dm_privacy enable row level security;
alter table public.community_dm_blocks enable row level security;
alter table public.community_dm_reports enable row level security;

-- No client RLS policies by design. Even if a table is REST-exposed, grants
-- protect against direct read/write; the existing privileged migration owner
-- executes the tightly scoped RPCs below with table-owner privileges.
revoke all on table public.community_dm_conversations, public.community_dm_members,
  public.community_dm_messages, public.community_dm_privacy, public.community_dm_blocks,
  public.community_dm_reports from public, anon, authenticated;
revoke all on sequence public.community_dm_messages_id_seq, public.community_dm_reports_id_seq
  from public, anon, authenticated;

create schema community_dm_internal;
revoke all on schema community_dm_internal from public, anon, authenticated;

create function community_dm_internal.viewer(p_require_username boolean default false)
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception using errcode = '42501', message = 'sign_in_required';
  end if;
  if p_require_username and not exists (
    select 1 from public.profiles p where p.id = v_actor and p.username is not null
  ) then
    raise exception using errcode = '42501', message = 'username_required';
  end if;
  return v_actor;
end;
$$;

create function community_dm_internal.resolve_user(p_username text, p_actor uuid)
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_user uuid;
  v_username text := lower(btrim(coalesce(p_username, '')) collate pg_catalog."C");
begin
  if left(v_username, 1) = '@' then
    v_username := substr(v_username, 2);
  end if;
  if v_username collate pg_catalog."C" ~ '^[a-z0-9][a-z0-9_]{1,22}[a-z0-9]$' then
    select p.id into v_user from public.profiles p
    where p.username is not null and lower(p.username) = v_username collate pg_catalog."C";
  end if;
  if v_user is null or v_user = p_actor then
    raise exception using errcode = '22023', message = 'user_unavailable';
  end if;
  return v_user;
end;
$$;

create function community_dm_internal.lock_accounts(p_first uuid, p_second uuid default null)
returns void
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_first bigint := hashtextextended('c-basecamp:dm:' || p_first::text, 0);
  v_second bigint := hashtextextended('c-basecamp:dm:' || p_second::text, 0);
begin
  -- PostgREST performs RPCs in READ COMMITTED transactions. A custom SQL
  -- client with an older fixed transaction snapshot must not bypass a block
  -- or privacy update committed while it waited for this account lock.
  if current_setting('transaction_isolation') not in ('read committed', 'read uncommitted') then
    raise exception using errcode = '40001', message = 'community_retry_transaction';
  end if;
  -- Sort by actual lock key (not UUID) so even a hash collision cannot
  -- reverse the lock order. A single-account policy change uses that same key.
  if v_second is null or v_first = v_second then
    perform pg_advisory_xact_lock(v_first);
  else
    perform pg_advisory_xact_lock(least(v_first, v_second));
    perform pg_advisory_xact_lock(greatest(v_first, v_second));
  end if;
end;
$$;

create function community_dm_internal.blocked(p_actor uuid, p_peer uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.community_dm_blocks b where
      (b.blocker_id = p_actor and b.blocked_id = p_peer) or
      (b.blocker_id = p_peer and b.blocked_id = p_actor)
  );
$$;

create function community_dm_internal.other_member(p_conversation_id uuid, p_actor uuid)
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_peer uuid;
begin
  select case when c.user_low = p_actor then c.user_high else c.user_low end
    into v_peer
  from public.community_dm_conversations c
  where c.id = p_conversation_id and p_actor in (c.user_low, c.user_high);
  if v_peer is null then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;
  return v_peer;
end;
$$;

revoke execute on all functions in schema community_dm_internal from public, anon, authenticated;

create function public.community_open_conversation(p_username text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer(true);
  v_peer uuid := community_dm_internal.resolve_user(p_username, v_actor);
  v_id uuid;
  v_low uuid := least(v_actor, v_peer);
  v_high uuid := greatest(v_actor, v_peer);
begin
  perform community_dm_internal.lock_accounts(v_actor, v_peer);

  -- All checks are after taking the same account locks used by policy and
  -- block mutations. Check block before returning even an existing thread.
  if community_dm_internal.blocked(v_actor, v_peer) then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;
  select c.id into v_id from public.community_dm_conversations c
  where c.user_low = v_low and c.user_high = v_high;
  if v_id is not null then return v_id; end if;

  if exists (
    select 1 from public.community_dm_privacy p
    where p.user_id = v_peer and p.inbox_policy = 'nobody'
  ) then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;
  if exists (
    select 1 from public.community_dm_conversations c
    where c.created_by = v_actor and c.created_at >= clock_timestamp() - interval '1 hour'
    offset 29 limit 1
  ) then
    raise exception using errcode = 'PT429', message = 'conversation_rate_limit';
  end if;

  insert into public.community_dm_conversations (user_low, user_high, created_by)
  values (v_low, v_high, v_actor) returning id into v_id;

  insert into public.community_dm_members (conversation_id, user_id)
  values (v_id, v_low), (v_id, v_high);
  return v_id;
end;
$$;

create function public.community_conversations()
returns table (
  conversation_id uuid, username text, display_name text, avatar_color text, role text,
  last_body text, last_at timestamptz, unread boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer();
begin
  return query
  select c.id, p.username, basecamp_private.community_display_name(p.display_name), p.avatar_color,
    basecamp_private.community_role(p.id, p.role), latest.body, latest.created_at,
    exists (
      select 1 from public.community_dm_messages m
      where m.conversation_id = c.id and m.id > membership.last_read_id and m.sender_id <> v_actor
    )
  from public.community_dm_members membership
  join public.community_dm_conversations c on c.id = membership.conversation_id
    and v_actor in (c.user_low, c.user_high)
  join public.profiles p on p.id = case when c.user_low = v_actor then c.user_high else c.user_low end
  left join lateral (
    select m.body, m.created_at from public.community_dm_messages m
    where m.conversation_id = c.id order by m.id desc limit 1
  ) latest on true
  where membership.user_id = v_actor and p.username is not null
  order by coalesce(latest.created_at, c.created_at) desc, c.id;
end;
$$;

create function public.community_messages(p_conversation_id uuid, p_before_id bigint default null)
returns table (id text, body text, created_at timestamptz, own boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer();
begin
  perform community_dm_internal.other_member(p_conversation_id, v_actor);
  if p_before_id is not null and not exists (
    select 1 from public.community_dm_messages m
    where m.conversation_id = p_conversation_id and m.id = p_before_id
  ) then
    raise exception using errcode = '22023', message = 'invalid_message_cursor';
  end if;
  return query
  select m.id::text, m.body, m.created_at, m.sender_id = v_actor
  from public.community_dm_messages m
  where m.conversation_id = p_conversation_id and (p_before_id is null or m.id < p_before_id)
  order by m.id desc
  limit 50;
end;
$$;

create function public.community_send(p_conversation_id uuid, p_body text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer(true);
  v_peer uuid := community_dm_internal.other_member(p_conversation_id, v_actor);
  v_id bigint;
  v_body text;
begin
  -- Bound hostile payloads before running text normalization.
  if p_body is null or char_length(p_body) > 4000 then
    raise exception using errcode = '22023', message = 'invalid_message';
  end if;
  v_body := btrim(p_body, U&'\0009\000A\000B\000C\000D\0020\0085\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\200B\2028\2029\202F\205F\3000\FEFF');
  if char_length(v_body) not between 1 and 2000 then
    raise exception using errcode = '22023', message = 'invalid_message';
  end if;

  perform community_dm_internal.lock_accounts(v_actor, v_peer);
  if community_dm_internal.blocked(v_actor, v_peer) then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;

  -- Existing chats remain usable if a member disables new inbound conversations.
  -- The actor's lock serializes this cap across every conversation.
  if exists (
    select 1 from public.community_dm_messages m
    where m.sender_id = v_actor and m.created_at >= clock_timestamp() - interval '1 minute'
    offset 23 limit 1
  ) then
    raise exception using errcode = 'PT429', message = 'message_rate_limit';
  end if;

  insert into public.community_dm_messages (conversation_id, sender_id, body)
  values (p_conversation_id, v_actor, v_body) returning id into v_id;
  return v_id::text;
end;
$$;

create function public.community_mark_read(p_conversation_id uuid, p_message_id bigint)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer();
begin
  perform community_dm_internal.other_member(p_conversation_id, v_actor);
  if p_message_id is null or not exists (
    select 1 from public.community_dm_messages m
    where m.conversation_id = p_conversation_id and m.id = p_message_id
  ) then
    raise exception using errcode = '22023', message = 'invalid_message_cursor';
  end if;
  update public.community_dm_members p
  set last_read_id = p_message_id
  where p.conversation_id = p_conversation_id and p.user_id = v_actor and p.last_read_id < p_message_id;
end;
$$;

create function public.community_set_block(p_username text, p_blocked boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer(true);
  v_peer uuid := community_dm_internal.resolve_user(p_username, v_actor);
begin
  if p_blocked is null then
    raise exception using errcode = '22023', message = 'invalid_user';
  end if;
  perform community_dm_internal.lock_accounts(v_actor, v_peer);
  if p_blocked then
    insert into public.community_dm_blocks (blocker_id, blocked_id) values (v_actor, v_peer)
    on conflict do nothing;
  else
    delete from public.community_dm_blocks b where b.blocker_id = v_actor and b.blocked_id = v_peer;
  end if;
end;
$$;

create function public.community_blocked()
returns table (username text, display_name text, avatar_color text, role text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer();
begin
  return query
  select p.username, basecamp_private.community_display_name(p.display_name), p.avatar_color,
    basecamp_private.community_role(p.id, p.role)
  from public.community_dm_blocks b join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = v_actor and p.username is not null
  order by b.created_at desc, p.username;
end;
$$;

create function public.community_set_privacy(p_policy text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer(true);
begin
  if p_policy is null or p_policy not in ('everyone', 'nobody') then
    raise exception using errcode = '22023', message = 'invalid_privacy';
  end if;
  perform community_dm_internal.lock_accounts(v_actor);
  insert into public.community_dm_privacy (user_id, inbox_policy) values (v_actor, p_policy)
  on conflict (user_id) do update set inbox_policy = excluded.inbox_policy;
end;
$$;

create function public.community_privacy()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer();
  v_policy text;
begin
  select p.inbox_policy into v_policy from public.community_dm_privacy p where p.user_id = v_actor;
  return coalesce(v_policy, 'everyone');
end;
$$;

create function public.community_report(p_username text, p_reason text, p_details text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer(true);
  v_peer uuid := community_dm_internal.resolve_user(p_username, v_actor);
  v_details text;
begin
  if p_reason is null or p_reason not in ('spam', 'harassment', 'impersonation', 'other')
     or char_length(coalesce(p_details, '')) > 2000 then
    raise exception using errcode = '22023', message = 'invalid_report';
  end if;
  v_details := btrim(coalesce(p_details, ''), U&'\0009\000A\000B\000C\000D\0020\0085\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\200B\2028\2029\202F\205F\3000\FEFF');
  if char_length(v_details) > 1000 then
    raise exception using errcode = '22023', message = 'invalid_report';
  end if;

  perform community_dm_internal.lock_accounts(v_actor);
  if exists (
    select 1 from public.community_dm_reports r
    where r.reporter_id = v_actor and r.created_at >= clock_timestamp() - interval '1 hour'
    offset 4 limit 1
  ) then
    raise exception using errcode = 'PT429', message = 'report_rate_limit';
  end if;

  insert into public.community_dm_reports (reporter_id, reported_user_id, reason, details)
  values (v_actor, v_peer, p_reason, v_details);
end;
$$;

revoke all on function public.community_open_conversation(text), public.community_conversations(),
  public.community_messages(uuid, bigint), public.community_send(uuid, text),
  public.community_mark_read(uuid, bigint), public.community_set_block(text, boolean),
  public.community_blocked(), public.community_set_privacy(text), public.community_privacy(),
  public.community_report(text, text, text) from public, anon, authenticated;

grant execute on function public.community_open_conversation(text), public.community_conversations(),
  public.community_messages(uuid, bigint), public.community_send(uuid, text),
  public.community_mark_read(uuid, bigint), public.community_set_block(text, boolean),
  public.community_blocked(), public.community_set_privacy(text), public.community_privacy(),
  public.community_report(text, text, text) to authenticated;

commit;
