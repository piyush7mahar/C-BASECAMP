-- Use a fresh project or review any existing public.profiles table and policies
-- first. Applying this migration never changes the Auth users or their passwords.
begin;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Learner',
  avatar_url text,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint profiles_display_name_valid check (
    pg_catalog.char_length(display_name) between 1 and 80
    and display_name = pg_catalog.btrim(display_name)
    and display_name !~ '[[:cntrl:]]'
  ),
  -- Only import a provider-hosted HTTPS image. This is not an arbitrary
  -- user-supplied image URL or an upload endpoint.
  constraint profiles_avatar_google_https check (
    avatar_url is null or (
      pg_catalog.char_length(avatar_url) <= 2048
      and avatar_url ~ '^https://lh[1-6][.]googleusercontent[.]com/[^[:space:][:cntrl:]]+$'
    )
  )
);

alter table public.profiles enable row level security;

-- Supabase projects can grant table permissions automatically on creation.
-- Replace those defaults with explicit minimum browser privileges.
revoke all privileges on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

create policy "Owners can read their profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Owners can change their display name"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create function public.basecamp_touch_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.display_name is distinct from old.display_name then
    new.updated_at := pg_catalog.now();
  end if;
  return new;
end;
$$;

revoke all privileges on function public.basecamp_touch_profile() from public, anon, authenticated;

create trigger basecamp_profile_touch
  before update on public.profiles
  for each row execute function public.basecamp_touch_profile();

create function public.basecamp_create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  name_key text;
  candidate text;
  safe_name text;
  avatar_key text;
  safe_avatar text;
begin
  -- These metadata values are user-controllable and purely presentational.
  -- Reject nonstrings, clip names, and never use metadata for ownership.
  foreach name_key in array array['display_name', 'full_name', 'name'] loop
    if pg_catalog.jsonb_typeof(new.raw_user_meta_data -> name_key) = 'string' then
      candidate := pg_catalog.btrim(pg_catalog.substr(
        pg_catalog.btrim(pg_catalog.regexp_replace(
          pg_catalog.substr(new.raw_user_meta_data ->> name_key, 1, 640),
          '[[:cntrl:]]', '', 'g'
        )),
        1, 80
      ));
      if candidate <> '' then
        safe_name := candidate;
        exit;
      end if;
    end if;
  end loop;

  foreach avatar_key in array array['avatar_url', 'picture'] loop
    if pg_catalog.jsonb_typeof(new.raw_user_meta_data -> avatar_key) = 'string' then
      candidate := new.raw_user_meta_data ->> avatar_key;
      if pg_catalog.char_length(candidate) <= 2048
          and candidate ~ '^https://lh[1-6][.]googleusercontent[.]com/[^[:space:][:cntrl:]]+$' then
        safe_avatar := candidate;
        exit;
      end if;
    end if;
  end loop;

  insert into public.profiles (id, display_name, avatar_url)
  values (new.id, coalesce(safe_name, 'Learner'), safe_avatar);
  return new;
end;
$$;

revoke all privileges on function public.basecamp_create_profile() from public, anon, authenticated;

create trigger basecamp_create_profile_on_signup
  after insert on auth.users
  for each row execute function public.basecamp_create_profile();

-- Existing Auth users also need a profile. Deliberately use safe defaults;
-- the signup trigger normalizes display metadata for new Auth users.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

commit;
