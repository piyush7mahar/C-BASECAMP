// Static contract check, not a substitute for running the migration in Postgres.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const sql = read('../supabase/migrations/20261204000000_create_profiles.sql')
  .replace(/^\s*--.*$/gm, '').trim().replace(/\s+/g, ' ').toLowerCase();

assert.match(sql, /^begin;.+commit;$/);
assert.match(sql, /id uuid primary key references auth\.users \(id\) on delete cascade/);
assert.match(sql, /display_name text not null default 'learner'/);
assert.match(sql, /created_at timestamptz not null default/);
assert.match(sql, /updated_at timestamptz not null default/);
assert.match(sql, /char_length\(display_name\) between 1 and 80/);
assert.match(sql, /alter table public\.profiles enable row level security;/);
assert.match(sql, /revoke all privileges on table public\.profiles from public, anon, authenticated;/);
assert.deepEqual(sql.match(/\bgrant [^;]+;/g), [
  'grant select on table public.profiles to authenticated;',
  'grant update (display_name) on table public.profiles to authenticated;',
]);
const owner = '\\(\\(select auth\\.uid\\(\\)\\) = id\\)';
assert.match(sql, new RegExp('on public\\.profiles for select to authenticated using ' + owner));
assert.match(sql, new RegExp('on public\\.profiles for update to authenticated using ' + owner + ' with check ' + owner));
assert.match(sql, /security definer set search_path = ''/);
assert.match(sql, /revoke all privileges on function public\.basecamp_create_profile\(\) from public, anon, authenticated;/);
assert.match(sql, /after insert on auth\.users/);
assert.match(sql, /insert into public\.profiles \(id, display_name, avatar_url\) values \(new\.id,/);
assert.match(sql, /insert into public\.profiles \(id\) select id from auth\.users on conflict \(id\) do nothing;/);
assert.doesNotMatch(sql, /\b(?:encrypted_password|password_hash|new\.email|raw_app_meta_data)\b/);

const setup = read('../AUTH-SETUP.md');
assert.match(setup, /\.RedirectTo }}\?token_hash={{ \.TokenHash }}&amp;type=email/);
assert.match(setup, /\.RedirectTo }}\?token_hash={{ \.TokenHash }}&amp;type=recovery/);
assert.match(setup, /https:\/\/YOUR_PROJECT_REF\.supabase\.co\/auth\/v1\/callback/);
assert.match(setup, /http:\/\/localhost:3000\/auth\/callback/);

console.log('Profile migration static contract passed: UUID ownership, RLS, restricted browser grants, safe profile trigger, and email callback setup. Live Postgres/Auth not exercised.');
