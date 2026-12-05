-- Requires the existing Community/Owner migrations. Installation renames or deletes nobody.
begin;
create table basecamp_private.community_username_history (
  username text collate pg_catalog."C" primary key
    check (username ~ '^[a-z0-9][a-z0-9_]{1,22}[a-z0-9]$'),
  profile_id uuid not null references public.profiles(id) on delete cascade deferrable initially deferred,
  changed_at timestamptz
);
create index community_username_history_by_profile
  on basecamp_private.community_username_history (profile_id, changed_at desc);
alter table basecamp_private.community_username_history enable row level security;
revoke all on basecamp_private.community_username_history from public, anon, authenticated;

-- Use one unique registry for active and former handles. Hold a write lock
-- across backfill and trigger replacement so no simultaneous claim is omitted.
lock table public.profiles in share row exclusive mode;
insert into basecamp_private.community_username_history (username, profile_id)
select p.username, p.id from public.profiles p where p.username is not null;

create function basecamp_private.account_username(p_name text)
returns text language sql immutable set search_path = '' as $$
  select case when pg_catalog.octet_length(p_name) between 3 and 24
    and p_name collate pg_catalog."C" ~ '^[a-zA-Z0-9][a-zA-Z0-9_]{1,22}[a-zA-Z0-9]$'
    then pg_catalog.lower(p_name collate pg_catalog."C") end;
$$;

create or replace function basecamp_private.protect_community_username()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_old text;
  v_lock bigint;
begin
  if tg_op = 'UPDATE' then
    v_old := old.username;
    if v_old is not null and new.id is distinct from old.id then
      raise exception 'username_already_claimed' using errcode = 'P0001';
    end if;
    if v_old is not null and new.username is distinct from v_old and (
        new.username is null or old.role is distinct from 'learner'
        or new.role is distinct from 'learner' or basecamp_private.is_community_owner(old.id)) then
      raise exception 'owner_account_protected' using errcode = 'P0001';
    end if;
  end if;
  if basecamp_private.is_reserved_username(new.username)
      or (new.username = 'hyun_dyo' and
        (not basecamp_private.is_community_owner(new.id) or new.role is distinct from 'owner')) then
    raise exception 'username_reserved' using errcode = 'P0001';
  end if;
  if new.username is not null and new.username is distinct from v_old then
    -- Serialize claims and alias creation for both affected names. Direct
    -- client updates to the username column remain forbidden.
    for v_lock in
      select distinct pg_catalog.hashtextextended('c-basecamp-username:' || n, 0)
      from pg_catalog.unnest(array[v_old, new.username]) t(n) where n is not null order by 1
    loop
      perform pg_catalog.pg_advisory_xact_lock(v_lock);
    end loop;
    insert into basecamp_private.community_username_history (username, profile_id) values (new.username, new.id)
    on conflict (username) do update set profile_id = excluded.profile_id
      where community_username_history.profile_id = excluded.profile_id;
    if not found then raise exception 'username_taken' using errcode = 'P0001'; end if;
    if v_old is not null then
      update basecamp_private.community_username_history set changed_at = pg_catalog.now()
      where username = v_old and profile_id = new.id;
    end if;
  end if;
  return new;
end;
$$;

create function public.community_username_availability(p_username text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_name text := basecamp_private.account_username(p_username);
begin
  if v_actor is null or not exists (select 1 from public.profiles p where p.id = v_actor) then
    raise exception 'not_signed_in' using errcode = 'P0001';
  end if;
  if v_name is null then return 'invalid'; end if;
  if v_name = 'hyun_dyo' or basecamp_private.is_reserved_username(v_name) then return 'reserved'; end if;
  if exists (select 1 from public.profiles p where p.id = v_actor and p.username = v_name) then return 'current'; end if;
  if exists (select 1 from public.profiles p where p.username = v_name)
      or exists (select 1 from basecamp_private.community_username_history h
        where h.username = v_name and h.profile_id <> v_actor) then return 'taken'; end if;
  return 'available';
end;
$$;

create function public.community_rename_username(p_username text, p_previous text, p_expected_user uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_name text := basecamp_private.account_username(p_username);
  v_current text;
  v_role text;
begin
  if v_actor is null or v_actor is distinct from p_expected_user then raise exception 'not_signed_in' using errcode = 'P0001'; end if;
  select p.username, p.role into v_current, v_role from public.profiles p where p.id = v_actor for update;
  if not found then raise exception 'profile_missing' using errcode = 'P0001'; end if;
  if v_role is distinct from 'learner' or basecamp_private.is_community_owner(v_actor) then
    raise exception 'owner_account_protected' using errcode = 'P0001';
  end if;
  if v_current is null then raise exception 'username_required' using errcode = 'P0001'; end if;
  if v_name is null then raise exception 'invalid_username' using errcode = 'P0001'; end if;
  if v_current = v_name then return v_current; end if;
  if v_current is distinct from p_previous then raise exception 'username_changed_elsewhere' using errcode = 'P0001'; end if;
  if exists (select 1 from basecamp_private.community_username_history h where h.profile_id = v_actor
     and h.changed_at > pg_catalog.now() - interval '7 days') then
    raise exception 'username_change_cooldown' using errcode = 'P0001';
  end if;
  update public.profiles set username = v_name, updated_at = pg_catalog.now() where id = v_actor;
  return v_name;
exception when unique_violation then
  raise exception 'username_taken' using errcode = 'P0001';
end;
$$;

-- Same safe public projection. Aliases return the latest canonical handle.
create or replace function public.community_profile(p_username text)
returns table (username text, display_name text, avatar_color text, role text)
language sql stable security definer set search_path = '' as $$
  select p.username, basecamp_private.community_display_name(p.display_name), p.avatar_color,
    basecamp_private.community_role(p.id, p.role)
  from public.profiles p
  where p.username = basecamp_private.account_username(p_username)
    or (p.username is not null and p.id = (
      select h.profile_id from basecamp_private.community_username_history h
      where h.username = basecamp_private.account_username(p_username)));
$$;

-- A refreshed JWT with a recent iat does not count as a fresh sign-in.
create function basecamp_private.account_recent_login(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.sessions s
    where s.id = case when (auth.jwt()->>'session_id') ~ '^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$' then (auth.jwt()->>'session_id')::uuid end
      and s.user_id = p_user
      and s.created_at between pg_catalog.now() - interval '5 minutes' and pg_catalog.now() + interval '5 seconds'
      and exists (
        select 1 from pg_catalog.jsonb_array_elements(
          case when pg_catalog.jsonb_typeof(auth.jwt()->'amr') = 'array' then auth.jwt()->'amr' else '[]'::jsonb end
        ) as methods(m)
        where m->>'method' in ('password','oauth')
          and case when m->>'timestamp' ~ '^[0-9]{1,12}$' then
            (m->>'timestamp')::numeric between
              extract(epoch from pg_catalog.now() - interval '5 minutes')
              and extract(epoch from pg_catalog.now() + interval '5 seconds')
            else false end));
$$;

create function public.account_deletion_readiness()
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_role text;
begin
  if v_actor is null then return 'not_signed_in'; end if;
  select p.role into v_role from public.profiles p where p.id = v_actor;
  if not found then return 'profile_missing'; end if;
  if v_role is distinct from 'learner' or basecamp_private.is_community_owner(v_actor) then return 'owner_protected'; end if;
  if not basecamp_private.account_recent_login(v_actor) then return 'reauthenticate'; end if;
  return 'ready';
end;
$$;

create function public.account_delete_self(p_expected_user uuid, p_confirmation text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_role text;
begin
  if v_actor is null or v_actor is distinct from p_expected_user then raise exception 'not_signed_in' using errcode = 'P0001'; end if;
  if p_confirmation is distinct from 'DELETE' then raise exception 'delete_confirmation_required' using errcode = 'P0001'; end if;
  perform 1 from auth.users u where u.id = v_actor for update;
  if not found then raise exception 'not_signed_in' using errcode = 'P0001'; end if;
  select p.role into v_role from public.profiles p where p.id = v_actor for update;
  if not found then raise exception 'profile_missing' using errcode = 'P0001'; end if;
  if v_role is distinct from 'learner' or basecamp_private.is_community_owner(v_actor) then
    raise exception 'owner_account_protected' using errcode = 'P0001';
  end if;
  if not basecamp_private.account_recent_login(v_actor) then raise exception 'delete_fresh_login_required' using errcode = 'P0001'; end if;
  -- This version does not manage uploads. Refuse rather than orphan files.
  if exists (select 1 from storage.objects o where pg_catalog.to_jsonb(o)->>'owner_id' = v_actor::text
      or pg_catalog.to_jsonb(o)->>'owner' = v_actor::text) then
    raise exception 'delete_storage_owned' using errcode = 'P0001';
  end if;
  -- Existing foreign keys atomically remove the profile and linked Community data.
  delete from auth.users u where u.id = v_actor;
  if not found then raise exception 'not_signed_in' using errcode = 'P0001'; end if;
  return 'deleted';
end;
$$;

revoke all on function basecamp_private.account_username(text), basecamp_private.account_recent_login(uuid) from public, anon, authenticated;
revoke all on function public.community_username_availability(text), public.community_rename_username(text,text,uuid),
  public.account_deletion_readiness(), public.account_delete_self(uuid,text) from public, anon, authenticated;
grant execute on function public.community_username_availability(text), public.community_rename_username(text,text,uuid),
  public.account_deletion_readiness(), public.account_delete_self(uuid,text) to authenticated;
commit;
