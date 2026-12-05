import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeUsername, formatUsername, profilePath } from '../src/utils/communityUsername.js';
import { getMetadata, getIndexablePaths } from '../src/utils/pageMetadata.js';

const source = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
for (const raw of ['HYUN_DYO', 'hyun_dyo', 'hYuN_Dyo']) {
  assert.equal(normalizeUsername(raw), 'hyun_dyo');
  assert.equal(formatUsername(raw), '@HYUN_DYO');
  assert.equal(profilePath(raw), '/u/hyun_dyo');
}
for (const raw of ['xy', 'x'.repeat(25), '_alice', 'alice_', '@alice', 'foo bar', 'alice\n', 'alice.example.com', 'rhàul', 'a/b', 'a?b', null]) {
  assert.equal(normalizeUsername(raw), '', String(raw));
  assert.equal(formatUsername(raw), '', String(raw));
}
assert.equal(normalizeUsername('a'.repeat(24)), 'a'.repeat(24));
assert.equal(formatUsername('C_7'), '@C_7');
assert.equal(profilePath('https://example.com'), '/community');
for (const path of ['/community', '/messages', '/community/privacy', '/notifications', '/u/hyun_dyo']) {
  const meta = getMetadata(path, [], 'https://example.test');
  assert.ok(meta.tags.some(({ name, content }) => name === 'robots' && content === 'noindex,follow'));
  assert.ok(!getIndexablePaths([]).includes(path));
}
assert.match(source('src/components/CommunityIdentity.jsx'), /<ProfileRoleBadge role=\{profile\?\.role\}/);
assert.doesNotMatch(source('src/components/CommunityIdentity.jsx'), /user_metadata|localStorage|HYUN_DYO|@gmail/);
assert.match(source('src/components/HeaderAuth.jsx'), /className="global-control-popover header-auth__panel"[\s\S]*to="\/community"[\s\S]*to="\/messages"[\s\S]*to=\{COMMUNITY_PRIVACY_PATH\}/);
assert.match(source('src/App.jsx'), /lazy\(\(\) => import\('\.\/pages\/CommunityPages.jsx'\)/);
assert.match(source('src/utils/community.js'), /throw new Error\(preferred \|\| byCode \|\| COMMUNITY_UNAVAILABLE\)/);
for (const path of ['src/pages/MessagePages.jsx','src/pages/CommunityPages.jsx']) {
  const page = source(path);
  assert.doesNotMatch(page, /service_role|VITE_SUPABASE|access_token|refresh_token|\.from\(['"]profiles|\.user_metadata/);
}
console.log('Community frontend contracts passed: canonical username, uppercase formatting, safe route metadata, trusted badge, scoped menu, and sanitized RPC errors. This is not a live database test.');


const follow = source('supabase/migrations/20261204202000_community_follows.sql');
const notices = source('supabase/migrations/20261204201500_community_notifications.sql');
const safeguards = source('supabase/migrations/20261204203000_community_owner_safeguards.sql');
const messages = source('src/pages/MessagePages.jsx');
for (const sql of [follow, notices]) assert.match(sql, /enable row level security/);
assert.match(follow, /primary key \(follower_id, followed_id\)/);
assert.match(follow, /check \(follower_id <> followed_id\)/);
assert.match(follow, /f.followed_id = v_actor and f.follower_id = v_sender and f.status = 'pending'/);
assert.match(follow, /community_role\(p.id, p.role\) = 'owner'/);
assert.match(follow, /community_dm_internal.blocked\(v_actor, v_target\)/);
assert.doesNotMatch(follow, /hyun_dyo|service_role/);
assert.match(notices, /after insert on public.community_dm_messages/i);
assert.match(notices, /where n.recipient_id = v_recipient/);
assert.match(notices, /grant execute on function public.community_notifications/);
assert.match(safeguards, /community_role\(p.id, p.role\) = 'owner'/);
assert.equal((safeguards.match(/is_bound_creator\(v_actor\) and community_dm_internal.inbox_closed\(v_peer\)/g) || []).length, 2);
assert.match(safeguards, /owner_block_unavailable/);
assert.match(safeguards, /clear_follow_request_notice\(v_actor, v_peer\)/);
assert.doesNotMatch(safeguards, /hyun_dyo|replace function public.community_report/i);
assert.match(messages, /<CommunityIdentity profile=\{contact\} link/);
assert.match(messages, /community_set_follow_privacy/);
console.log('Social static checks passed: follow constraints, recipient-scoped notices, owner boundary and chat profile links. Database execution remains a separate test.');
