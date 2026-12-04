begin;

alter table public.profiles
  add column avatar_color text not null default 'lavender',
  add column role text not null default 'learner',
  add constraint profiles_role_valid check (role in ('learner', 'owner')),
  add constraint profiles_avatar_color_valid check (
    avatar_color in ('lavender', 'violet', 'blue', 'teal', 'green', 'amber', 'rose', 'red')
  );

-- Preserve both existing owner-only RLS policies; extend only the column grants.
revoke update on table public.profiles from public, anon, authenticated;
revoke update (id, avatar_url, created_at, updated_at, role)
  on table public.profiles from public, anon, authenticated;
grant update (display_name, avatar_color) on table public.profiles to authenticated;

-- The original trigger continues to hold exclusive control of updated_at.
create or replace function public.basecamp_touch_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.display_name is distinct from old.display_name
     or new.avatar_color is distinct from old.avatar_color
     or new.role is distinct from old.role then
    new.updated_at := pg_catalog.now();
  end if;
  return new;
end;
$$;

revoke all privileges on function public.basecamp_touch_profile() from public, anon, authenticated;

commit;
