import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { authFailure, authOk, buildCallbackUrl, cleanDisplayName, createCallbackCoordinator, exchangeAuthCallback, parseAuthCallback, safeAuthError } from '../src/auth/authState.js';
import { canRequestAuthEmails, emailActionOutcome, EMAIL_RESEND_COOLDOWN_MS } from '../src/auth/emailPolicy.js';
import { getIndexablePaths, getMetadata } from '../src/utils/pageMetadata.js';

const origin = 'https://c-basecamp.netlify.app';
assert.equal(canRequestAuthEmails(origin), true);
assert.equal(canRequestAuthEmails('https://staging.netlify.app'), false);
assert.equal(canRequestAuthEmails('http://127.0.0.1:4173'), true);
assert.equal(canRequestAuthEmails('http://192.168.0.2:4173'), false);
assert.equal(canRequestAuthEmails('https://c-basecamp.netlify.app.evil.test'), false);
assert.equal(canRequestAuthEmails(origin, false), false);
assert.equal(buildCallbackUrl(origin, 'signup'), origin + '/auth/confirm');
assert.equal(buildCallbackUrl(origin, 'recovery'), origin + '/reset-password');
assert.equal(buildCallbackUrl(origin), origin + '/auth/callback');
assert.equal(buildCallbackUrl('http://localhost:3000', 'signup'), 'http://localhost:3000/auth/confirm');
assert.equal(cleanDisplayName('user@example.test'), null);
assert.equal(cleanDisplayName('  Piyush    M.  '), 'Piyush M.');
assert.equal(EMAIL_RESEND_COOLDOWN_MS, 60_000);

for (const code of ['email_exists', 'user_already_exists', 'email_already_confirmed', 'user_not_found', 'email_not_found', 'email_not_confirmed']) {
  assert.equal(emailActionOutcome({ error: { code } }), null, code);
}
assert.equal(emailActionOutcome(authOk()), null);
assert.equal(emailActionOutcome(authFailure('over_email_send_rate_limit')).code, 'over_email_send_rate_limit');
assert.equal(safeAuthError({ status: 429 }).error.code, 'over_request_rate_limit');
assert.equal(safeAuthError({ name: 'AuthRetryableFetchError' }).error.code, 'network_error');

const confirm = '/auth/confirm', reset = '/reset-password';
const parse = (path) => parseAuthCallback(origin + path, origin);
assert.deepEqual(parse(confirm), { kind: 'missing' });
assert.deepEqual(parse(confirm + '?token_hash=confirmation&type=email'),
  { kind: 'token', type: 'email', tokenHash: 'confirmation', next: null });
assert.equal(parse(confirm + '?token_hash=bad&type=recovery').kind, 'invalid');
assert.equal(parse(reset + '?token_hash=bad&type=email').kind, 'invalid');
assert.equal(parse(reset + '?token_hash=dup&token_hash=dup&type=recovery').kind, 'invalid');
assert.equal(parse(reset + '#access_token=not-allowed&refresh_token=not-allowed&type=recovery').kind, 'invalid');
assert.equal(parse(confirm + '#error_code=otp_expired').code, 'callback_expired');
assert.equal((await exchangeAuthCallback({}, parse(confirm))).error.code, 'callback_missing');
assert.equal((await exchangeAuthCallback({}, parse(reset + '?foo=bar'))).error.code, 'callback_invalid');

const session = { user: { id: 'synthetic-test-user' } };
const seen = [];
const auth = {
  async verifyOtp(input) { seen.push(input); return { data: { session } }; },
  async exchangeCodeForSession(code) {
    return { data: { session, redirectType: code === 'recovery-pkce' ? 'recovery' : null } };
  },
};
for (const [path, intent] of [
  [confirm + '?token_hash=confirmation&type=email','signup'],
  [confirm + '?code=signup-pkce','signup'],
  [reset + '?token_hash=recovery&type=recovery','recovery'],
  [reset + '?code=recovery-pkce','recovery'],
  [reset + '?code=ordinary&type=recovery','oauth'],
  ['/auth/callback?code=google','oauth'],
]) assert.equal((await exchangeAuthCallback(auth, parse(path))).data.intent, intent);
assert.deepEqual(seen, [
  { type: 'email', token_hash: 'confirmation' },
  { type: 'recovery', token_hash: 'recovery' },
]);

let calls = 0;
const retry = createCallbackCoordinator();
const info = parse(confirm + '?code=retry');
const networkFailure = () => { calls++; return authFailure('network_error'); };
const one = retry.run(info, networkFailure);
assert.equal(retry.run(info, networkFailure), one);
assert.equal((await one).error.code, 'network_error');
assert.equal((await retry.run(info, () => { calls++; return authOk(); })).error, null);
assert.equal(calls, 2);
const timeout = await exchangeAuthCallback({ async verifyOtp() { throw new TypeError('private detail'); } }, parse(confirm + '?token_hash=once&type=email'));
assert.equal(timeout.error.code, 'network_error');
assert.doesNotMatch(JSON.stringify(timeout), /private detail/);

assert(!getIndexablePaths([]).includes(confirm));
assert(getMetadata(confirm, [], origin).tags.some((tag) => tag.name === 'robots' && /noindex/.test(tag.content)));
assert.match(readFileSync('public/_headers', 'utf8'), /\/auth\/\*\n  Cache-Control: no-store\n  Referrer-Policy: no-referrer/);
const provider = readFileSync('src/auth/AuthProvider.jsx', 'utf8');
assert.match(provider, /navigator\?\.onLine === false/);
assert.match(provider, /auth\.signUp\(\{[\s\S]+data: \{ display_name: displayName \}/);
assert.match(provider, /auth\.resend\(\{\s*type: 'signup'/);
assert.match(provider, /provider: 'google',[\s\S]*redirectTo: buildCallbackUrl\(window.location.origin\)/);
assert.match(provider, /if \(!info \|\| !state\.current\.userId/);
assert.doesNotMatch(provider, /smtp\.gmail\.com|linkIdentity\(/);
console.log('Email auth checks passed: production gate, provider calls, neutral account responses, callback validation and privacy, retry, recovery trust, and noindex. No emails sent.');
