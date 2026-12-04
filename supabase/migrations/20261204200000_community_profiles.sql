-- Apply once after the existing profile and appearance migrations. Browser role
-- grants remain private; the new SECURITY DEFINER RPCs project only safe fields.
begin;

create schema basecamp_private;
revoke all on schema basecamp_private from public, anon, authenticated;

-- No FK: deleting the old Auth account must not free the reserved username
-- for a different UUID. No reassignment RPC is provided.
create table basecamp_private.community_owner_binding (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null
);
alter table basecamp_private.community_owner_binding enable row level security;
revoke all on table basecamp_private.community_owner_binding from public, anon, authenticated;

create function basecamp_private.prevent_owner_rebind()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'community_owner_binding_immutable' using errcode = 'P0001';
end;
$$;
revoke all on function basecamp_private.prevent_owner_rebind() from public, anon, authenticated;
create trigger community_owner_binding_immutable
  before update or delete or truncate on basecamp_private.community_owner_binding
  for each statement execute function basecamp_private.prevent_owner_rebind();

create function basecamp_private.is_community_owner(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from basecamp_private.community_owner_binding b
    where b.singleton and b.user_id = p_user_id
  );
$$;
revoke all on function basecamp_private.is_community_owner(uuid) from public, anon, authenticated;

create function basecamp_private.is_reserved_username(p_username text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_username in (
    'admin', 'administrator', 'owner', 'moderator', 'support', 'help',
    'staff', 'official', 'cbasecamp', 'c_basecamp', 'basecamp', 'system', 'root'
  );
$$;
revoke all on function basecamp_private.is_reserved_username(text) from public, anon, authenticated;

alter table public.profiles
  add column username text collate pg_catalog."C",
  add constraint profiles_community_username_format check (
    username is null or username ~ '^[a-z0-9][a-z0-9_]{1,22}[a-z0-9]$'
  );
create unique index profiles_community_username_ci
  on public.profiles ((pg_catalog.lower(username)) text_pattern_ops)
  where username is not null;

-- No client may write the new field directly, even on their own row. The
-- original display-name, avatar-color and private SELECT grants stay intact.
revoke insert, update, delete on table public.profiles from public, anon, authenticated;
-- Table-level revocation also removes column grants. Restore only the two
-- original editable fields so the existing Edit Profile interface still works.
grant update (display_name, avatar_color) on table public.profiles to authenticated;
revoke select on table public.profiles from public, anon;

create function basecamp_private.protect_community_username()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if old.username is not null and new.username is distinct from old.username then
      raise exception 'username_already_claimed' using errcode = 'P0001';
    end if;
    if old.username is not null and new.id is distinct from old.id then
      raise exception 'username_already_claimed' using errcode = 'P0001';
    end if;
  end if;

  if basecamp_private.is_reserved_username(new.username)
      or (new.username = 'hyun_dyo'
          and (not basecamp_private.is_community_owner(new.id) or new.role is distinct from 'owner')) then
    raise exception 'username_reserved' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function basecamp_private.protect_community_username() from public, anon, authenticated;
create trigger profiles_community_username_guard
  before insert or update of username, id, role on public.profiles
  for each row execute function basecamp_private.protect_community_username();

-- SQL Editor / migration admin only. Do not call this from the website.
-- Example: select basecamp_private.bind_community_owner('PASTE_OWNER_UID'::uuid);
-- Requires the existing trusted owner role; this function never grants a role.
create function basecamp_private.bind_community_owner(p_user_id uuid)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_trusted_role text;
  v_username text;
  v_owner uuid;
begin
  if p_user_id is null then
    raise exception 'community_owner_uuid_required' using errcode = 'P0001';
  end if;

  select p.role, p.username into v_trusted_role, v_username
  from public.profiles p
  where p.id = p_user_id
  for update;
  if not found or v_trusted_role is distinct from 'owner' then
    raise exception 'community_owner_profile_required' using errcode = 'P0001';
  end if;
  if v_username is not null and v_username <> 'hyun_dyo' then
    raise exception 'community_owner_has_different_username' using errcode = 'P0001';
  end if;

  insert into basecamp_private.community_owner_binding (user_id)
  values (p_user_id)
  on conflict (singleton) do nothing;
  select b.user_id into v_owner
  from basecamp_private.community_owner_binding b where b.singleton;
  if v_owner is distinct from p_user_id then
    raise exception 'community_owner_already_bound' using errcode = 'P0001';
  end if;

  if v_username is null then
    update public.profiles p
    set username = 'hyun_dyo', updated_at = pg_catalog.now()
    where p.id = p_user_id;
  end if;
  return 'hyun_dyo';
end;
$$;
revoke all on function basecamp_private.bind_community_owner(uuid) from public, anon, authenticated;

create function basecamp_private.community_display_name(p_display_name text)
returns text
language sql
immutable
set search_path = ''
as $$
  -- Do not expose email-shaped display metadata or structurally obvious
  -- identifiers/tokens, even if they already existed in a private profile.
  select case
    when p_display_name is null
      or p_display_name ~* '(@|https?://|sb_(secret|publishable)_|eyJ[a-zA-Z0-9_-]{6,}[.])'
      or p_display_name ~ '[[:xdigit:]]{8}-[[:xdigit:]]{4}-[[:xdigit:]]{4}-[[:xdigit:]]{4}-[[:xdigit:]]{12}'
      then 'Learner'
    else p_display_name
  end;
$$;
revoke all on function basecamp_private.community_display_name(text) from public, anon, authenticated;

create function basecamp_private.community_role(p_user_id uuid, p_role text)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when p_role = 'owner' and basecamp_private.is_community_owner(p_user_id) then 'owner'
    else 'learner'
  end;
$$;
revoke all on function basecamp_private.community_role(uuid, text) from public, anon, authenticated;

create function public.community_my_username()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.username from public.profiles p where p.id = auth.uid();
$$;
revoke all on function public.community_my_username() from public, anon, authenticated;
grant execute on function public.community_my_username() to authenticated;

create function public.community_claim_username(p_username text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_username text;
  v_current text;
  v_role text;
begin
  if v_user_id is null then
    raise exception 'not_signed_in' using errcode = 'P0001';
  end if;
  if p_username is null or pg_catalog.octet_length(p_username) not between 3 and 24
      or p_username collate pg_catalog."C" !~ '^[a-zA-Z0-9][a-zA-Z0-9_]{1,22}[a-zA-Z0-9]$' then
    raise exception 'invalid_username' using errcode = 'P0001';
  end if;
  v_username := pg_catalog.lower(p_username collate pg_catalog."C");
  if basecamp_private.is_reserved_username(v_username)
      or (v_username = 'hyun_dyo' and not basecamp_private.is_community_owner(v_user_id)) then
    raise exception 'username_reserved' using errcode = 'P0001';
  end if;

  -- Serialize claims from the same account. The expression index serializes
  -- contenders from different accounts without leaking the existing owner's ID.
  select p.username, p.role into v_current, v_role
  from public.profiles p where p.id = v_user_id for update;
  if not found then
    raise exception 'profile_missing' using errcode = 'P0001';
  end if;
  if v_current is not null then
    if v_current = v_username then return v_current; end if;
    raise exception 'username_already_claimed' using errcode = 'P0001';
  end if;
  if v_role = 'owner' and not basecamp_private.is_community_owner(v_user_id) then
    -- Leave the existing owner unclaimed until the admin setup binds their UID.
    raise exception 'owner_binding_required' using errcode = 'P0001';
  end if;

  update public.profiles p
  set username = v_username, updated_at = pg_catalog.now()
  where p.id = v_user_id;
  return v_username;
exception when unique_violation then
  raise exception 'username_taken' using errcode = 'P0001';
end;
$$;
revoke all on function public.community_claim_username(text) from public, anon, authenticated;
grant execute on function public.community_claim_username(text) to authenticated;

create function public.community_profile(p_username text)
returns table (username text, display_name text, avatar_color text, role text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.username,
     basecamp_private.community_display_name(p.display_name),
     p.avatar_color,
     basecamp_private.community_role(p.id, p.role)
  from public.profiles p
  where p.username is not null
    and pg_catalog.octet_length(p_username) between 3 and 24
    and p_username collate pg_catalog."C" ~ '^[a-zA-Z0-9][a-zA-Z0-9_]{1,22}[a-zA-Z0-9]$'
    and pg_catalog.lower(p.username) = pg_catalog.lower(p_username collate pg_catalog."C");
$$;
revoke all on function public.community_profile(text) from public, anon, authenticated;
grant execute on function public.community_profile(text) to anon, authenticated;

create function public.community_search(p_query text)
returns table (username text, display_name text, avatar_color text, role text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_query text;
  v_username text;
  v_username_pattern text;
  v_display_name text;
begin
  if auth.uid() is null or p_query is null or pg_catalog.octet_length(p_query) > 320 then return; end if;
  v_query := pg_catalog.btrim(p_query);
  if pg_catalog.char_length(v_query) not between 2 and 80 or v_query ~ '[[:cntrl:]]' then return; end if;
  v_display_name := pg_catalog.lower(v_query);

  if v_query collate pg_catalog."C" ~ '^@?[a-zA-Z0-9_]{2,24}$' then
    v_username := pg_catalog.lower(pg_catalog.ltrim(v_query, '@') collate pg_catalog."C");
    v_username_pattern := pg_catalog.replace(v_username, '_', pg_catalog.chr(92) || '_') || '%';
  end if;

  return query
  select p.username,
     basecamp_private.community_display_name(p.display_name),
     p.avatar_color,
     basecamp_private.community_role(p.id, p.role)
  from public.profiles p
  where p.username is not null
    and (
      (v_username_pattern is not null and pg_catalog.lower(p.username) like v_username_pattern escape pg_catalog.chr(92))
      or pg_catalog.strpos(pg_catalog.lower(basecamp_private.community_display_name(p.display_name)), v_display_name) > 0
    )
  order by case
    when pg_catalog.lower(p.username) = v_username then 0
    when v_username_pattern is not null and pg_catalog.lower(p.username) like v_username_pattern escape pg_catalog.chr(92) then 1
    else 2 end,
    p.username
  limit 20;
end;
$$;
revoke all on function public.community_search(text) from public, anon, authenticated;
grant execute on function public.community_search(text) to authenticated;

commit;
