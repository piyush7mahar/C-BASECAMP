import assert from 'node:assert/strict';
import {
  assertPublicAuthKeys, buildCallbackUrl, cleanDisplayName, createCallbackCoordinator,
  exchangeAuthCallback, isPublicSupabaseKey, parseAuthCallback, readAuthConfig,
  safeAuthError, safeNextPath,
} from '../src/auth/authState.js';

const url = 'https://example.supabase.co';
const app = 'https://basecamp.example';
const publishable = 'sb_publishable_test-only';
const secret = 'sb_secret_must-not-appear';
const jwt = (role) => [
  Buffer.from('{"alg":"HS256"}').toString('base64url'),
  Buffer.from(JSON.stringify({ role })).toString('base64url'),
  'signature',
].join('.');
const anon = jwt('anon');
const legacyAdmin = jwt('service_role');

assert.equal(readAuthConfig().configured, false);
assert.deepEqual(readAuthConfig({ VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: publishable }), { configured: true, url, key: publishable });
assert.deepEqual(readAuthConfig({ VITE_SUPABASE_URL: 'http://127.0.0.1:54321/', VITE_SUPABASE_ANON_KEY: anon }), {
  configured: true, url: 'http://127.0.0.1:54321', key: anon,
});
for (const endpoint of ['http://example.com', 'javascript:alert(1)', 'https://user:pass@example.com', url + '/private', url + '#hash', url + '?secret=1']) {
  assert.equal(readAuthConfig({ VITE_SUPABASE_URL: endpoint, VITE_SUPABASE_ANON_KEY: anon }).configured, false);
}
assert.equal(isPublicSupabaseKey(legacyAdmin), false);
assert.equal(isPublicSupabaseKey(jwt('authenticated')), false);
assert.equal(isPublicSupabaseKey(anon), true);
assert.equal(isPublicSupabaseKey(publishable), true);
assert.equal(isPublicSupabaseKey(secret), false);
for (const env of [
  { VITE_SUPABASE_PUBLISHABLE_KEY: secret }, { VITE_SUPABASE_ANON_KEY: legacyAdmin },
  { VITE_SUPABASE_SERVICE_ROLE_KEY: 'danger-value' }, { VITE_SUPABASE_PROJECT_SECRET: 'danger-value' },
  { VITE_SUPABASE_PUBLISHABLE_KEY: publishable, VITE_SUPABASE_ANON_KEY: legacyAdmin },
]) {
  assert.throws(() => assertPublicAuthKeys(env), (error) => error.message.includes('publishable') && !Object.values(env).some((value) => value !== publishable && error.message.includes(value)));
}
assert.doesNotThrow(() => assertPublicAuthKeys({ VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: publishable, SUPABASE_SERVICE_ROLE_KEY: 'server-only' }));

const callback = buildCallbackUrl(app);
assert.equal(callback, app + '/auth/callback');
for (const candidate of [
  'https://elsewhere.example', '//elsewhere.example', '/\\elsewhere.example', '/%5celsewhere.example',
  '/%2Felsewhere.example', '/%00elsewhere.example', '/auth/callback', '/auth/../login', '/login?next=/account',
  '/reset-password', '/sign-in', '/%zz', '\n//elsewhere.example',
]) assert.equal(safeNextPath(candidate), null, candidate);
assert.equal(safeNextPath('/topic/ptr-pointer#practice'), '/topic/ptr-pointer#practice');
assert.equal(safeNextPath('/search?q=%23include'), '/search?q=%23include');
assert.equal(safeNextPath('/account'), '/account');

const parse = (query) => parseAuthCallback(callback + query, app);
assert.deepEqual(parse('?code=opaque&next=%2Fexplore&sb_flow_id=flow'), { kind: 'code', code: 'opaque', flowId: 'flow', next: '/explore' });
assert.deepEqual(parse('?token_hash=opaque&type=email'), { kind: 'token', tokenHash: 'opaque', type: 'email', next: null });
assert.deepEqual(parse('?token_hash=opaque&type=recovery'), { kind: 'token', tokenHash: 'opaque', type: 'recovery', next: null });
for (const query of [
  '', '?code=duplicate&code=two', '?code=one&token_hash=two&type=email', '?token_hash=value', '?token_hash=value&type=invite',
  '#access_token=not-supported&refresh_token=not-supported', '?type=recovery',
]) assert.equal(parse(query).kind, 'invalid', query);
assert.equal(parseAuthCallback('https://other.test/auth/callback?code=opaque', app).kind, 'invalid');
assert.equal(parseAuthCallback(app + '/other?code=opaque', app).kind, 'invalid');
assert.deepEqual(parse('?error=access_denied&error_description=do-not-display'), { kind: 'error', code: 'access_denied' });
assert.deepEqual(parse('#error_code=otp_expired&error_description=do-not-display'), { kind: 'error', code: 'callback_expired' });
assert.equal(cleanDisplayName('   Piyush   Mahar  '), 'Piyush Mahar');
assert.equal(cleanDisplayName('a'.repeat(81)), null);
assert.equal(cleanDisplayName(''), null);
assert(!JSON.stringify(safeAuthError({ code: 'constructor', message: secret })).includes(secret));

const session = { user: { id: 'learner-1' } };
const seen = [];
const mock = {
  async verifyOtp(values) { seen.push(['otp', values]); return { data: { session }, error: null }; },
  async exchangeCodeForSession(code, options) {
    seen.push(['pkce', code, options]);
    return { data: { session, redirectType: code === 'recovery-code' ? 'recovery' : null }, error: null };
  },
};
const recovery = await exchangeAuthCallback(mock, parse('?token_hash=verified&type=recovery'), { intent: 'oauth', next: '/explore' });
assert.equal(recovery.data.intent, 'recovery');
assert.deepEqual(seen.at(-1), ['otp', { type: 'recovery', token_hash: 'verified' }]);
assert.equal((await exchangeAuthCallback(mock, parse('?token_hash=verified&type=email'))).data.intent, 'signup');
assert.equal((await exchangeAuthCallback(mock, parse('?code=recovery-code'))).data.intent, 'recovery');
const oauth = await exchangeAuthCallback(mock, parse('?code=normal&type=recovery&sb_flow_id=abc'), { intent: 'recovery', next: '//external.test' });
assert.deepEqual(seen.at(-1), ['pkce', 'normal', { flowId: 'abc' }]);
assert.deepEqual(oauth.data, { intent: 'oauth', next: '/account', session });
const oauthNext = await exchangeAuthCallback(mock, parse('?code=normal'), { intent: 'oauth', next: '/explore' });
assert.equal(oauthNext.data.next, '/explore');
assert.equal((await exchangeAuthCallback({ async verifyOtp() { return { error: { message: secret } }; } }, parse('?token_hash=expired&type=email'))).error.code, 'callback_expired');

const coordinator = createCallbackCoordinator();
const event = parse('?code=once');
let calls = 0;
const first = coordinator.run(event, async () => ++calls);
const replay = coordinator.run(event, async () => ++calls);
assert.equal(first, replay);
assert.equal(await replay, 1);
assert.equal(await coordinator.run(event, async () => ++calls), 1);
coordinator.clear();
assert.equal(await coordinator.run(event, async () => ++calls), 2);
console.log('Auth state QA passed: public-only config, local redirects, callback validation, explicit PKCE/recovery classification, safe errors, and duplicate exchange protection. No live auth contacted.');
