import assert from 'node:assert/strict';
import fs from 'node:fs';
import { normalizeUsername } from '../src/utils/communityUsername.js';
const read = (path) => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const sql = read('supabase/migrations/20261205113000_account_management.sql');
const ui = read('src/components/AccountManagement.jsx');
assert.equal(normalizeUsername('Henry_23'), 'henry_23');
for (const raw of ['aa', '_private', 'bad-', 'some@domain.invalid', 'hyün', 'longer_than_twenty_four_letters']) {
  assert.equal(normalizeUsername(raw), '', raw);
}
const deletion = sql.match(/create function public\.account_delete_self[\s\S]*?\$\$;/i)?.[0];
assert(deletion);
for (const required of [/auth\.uid\(\)/, /v_actor is distinct from p_expected_user/, /p_confirmation is distinct from 'DELETE'/,
  /is_community_owner\(v_actor\)/, /account_recent_login\(v_actor\)/, /storage\.objects/, /delete from auth\.users u where u\.id = v_actor/]) {
  assert.match(deletion, required);
}
assert.match(sql, /auth\.sessions s/);
assert.match(sql, /s\.user_id = p_user/);
assert.match(sql, /m->>'method' in \('password','oauth'\)/);
assert.match(sql, /community_username_history[\s\S]+on delete cascade/);
assert.match(sql, /pg_advisory_xact_lock/);
assert.match(sql, /lock table public\.profiles in share row exclusive mode/);
assert.match(sql, /on conflict \(username\) do update set profile_id = excluded\.profile_id/);
assert.match(sql, /username_change_cooldown/);
assert.match(sql, /alter table basecamp_private\.community_username_history enable row level security/);
assert.match(sql, /account_delete_self\(uuid,text\) from public, anon, authenticated/);
assert.doesNotMatch(sql, /grant\s+execute[^;]+account_delete_self[^;]+\bto\s+(?:anon|public)\s*;/i);
assert.doesNotMatch(ui, /(?:service_role|SUPABASE_SECRET|auth\.admin)/);
assert.match(ui, /confirmation !== 'DELETE' \|\| readiness !== 'ready'/);
assert.match(ui, /both participants/);
assert.match(read('src/pages/CommunityPages.jsx'), /pathname:\s*profilePath\(response\.profile\.username\)/);
assert.match(read('src/pages/AuthPages.jsx'), /profile\?\.role === 'learner' && <AccountDangerZone/);
console.log('Account management static checks passed. SQL behavior requires disposable local Supabase QA.');
