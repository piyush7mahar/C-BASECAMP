import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { buildCallbackUrl, exchangeAuthCallback, parseAuthCallback } from '../src/auth/authState.js';

// Use the installed SDK with deterministic local in-memory I/O only.
const origin = 'https://c-basecamp.netlify.app';
const endpoint = 'https://basecamp-sdk-fixture.invalid';
const email = 'learner@example.invalid';
const password = 'example-local-fixture-only';
const user = { id: 'ad1e7bfe-ce0b-4f7f-a46f-eb7a9819d614', email, aud: 'authenticated', user_metadata: {}, identities: [] };
const jwt = ['eyJhbGciOiJIUzI1NiJ9', Buffer.from(JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url'), 'mock'].join('.');
const sessionReply = { access_token: jwt, refresh_token: 'synthetic-only', expires_in: 3600, token_type: 'bearer', user };
const sent = [];
const eventNames = [];
const storage = new Map();
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'X-Supabase-Api-Version': '2024-01-01' } });
const client = createClient(endpoint, 'sb_publishable_isolated_fixture', {
  global: { fetch: async (input, config = {}) => {
    const url = new URL(input);
    assert.equal(url.origin, endpoint, 'All requests intercepted. No network permitted.');
    const body = config.body ? JSON.parse(config.body) : null;
    sent.push({ url, body });
    const operation = url.pathname.split('/').at(-1);
    if (operation === 'signup') return json(user);
    if (['resend', 'recover', 'logout'].includes(operation)) return json({});
    if (operation === 'verify' || operation === 'token') return json(sessionReply);
    if (operation === 'user' && config.method === 'PUT') return json(user);
    throw Error('Unexpected isolated SDK operation: ' + operation);
  } },
  auth: {
    flowType: 'pkce',
    detectSessionInUrl: false,
    persistSession: true,
    autoRefreshToken: false,
    storage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) },
  },
});
const { data: { subscription } } = client.auth.onAuthStateChange((event) => eventNames.push(event));
const signupUrl = buildCallbackUrl(origin, 'signup');
const resetUrl = buildCallbackUrl(origin, 'recovery');
function checkRequest(operation, redirect, extra = {}) {
  const { url, body } = sent.at(-1);
  assert.equal(url.pathname, '/auth/v1/' + operation);
  const goal = new URL(redirect);
  const actual = new URL(url.searchParams.get('redirect_to'));
  assert.equal(actual.origin + actual.pathname, goal.href);
  assert(body.code_challenge, `Missing PKCE challenge for ${operation}`);
  for (const [key, value] of Object.entries(extra)) assert.equal(body[key], value);
  return actual.searchParams.get('sb_flow_id');
}
try {
  const signup = await client.auth.signUp({ email, password, options: { data: { display_name: 'Test Learner' }, emailRedirectTo: signupUrl } });
  assert.equal(signup.error, null);
  assert.equal(signup.data.session, null);
  checkRequest('signup', signupUrl, { email });
  assert.deepEqual(sent.at(-1).body.data, { display_name: 'Test Learner' });
  const resend = await client.auth.resend({ email, type: 'signup', options: { emailRedirectTo: signupUrl } });
  assert.equal(resend.error, null);
  const resendFlow = checkRequest('resend', signupUrl, { type: 'signup', email });
  const resendParams = new URLSearchParams({ code: 'synthetic-resend' });
  if (resendFlow) resendParams.set('sb_flow_id', resendFlow);
  const resentConfirmation = await exchangeAuthCallback(client.auth, parseAuthCallback(signupUrl + '?' + resendParams, origin));
  assert.equal(resentConfirmation.data.intent, 'signup');
  assert.equal(resentConfirmation.data.session.user.id, user.id);

  const confirm = await exchangeAuthCallback(client.auth,
    parseAuthCallback(signupUrl + '?token_hash=synthetic-confirm&type=email', origin));
  assert.equal(confirm.data.intent, 'signup');
  assert.equal(confirm.data.session.user.id, user.id);
  assert.equal(sent.at(-1).body.type, 'email');

  const recovery = await client.auth.resetPasswordForEmail(email, { redirectTo: resetUrl });
  assert.equal(recovery.error, null);
  const flowId = checkRequest('recover', resetUrl, { email });
  const recoveryParams = new URLSearchParams({ code: 'synthetic-recovery' });
  if (flowId) recoveryParams.set('sb_flow_id', flowId);
  const callback = await exchangeAuthCallback(client.auth, parseAuthCallback(resetUrl + '?' + recoveryParams, origin));
  assert.equal(callback.data.intent, 'recovery');
  assert(eventNames.includes('PASSWORD_RECOVERY'));
  assert.equal(sent.at(-1).url.searchParams.get('grant_type'), 'pkce');
  assert.equal((await client.auth.updateUser({ password: 'different-fixture-only' })).error, null);
  assert.equal(sent.at(-1).body.password, 'different-fixture-only');

  const login = await client.auth.signInWithPassword({ email, password });
  assert.equal(login.error, null);
  assert.equal(login.data.session.user.id, user.id);
  assert.equal(sent.at(-1).url.searchParams.get('grant_type'), 'password');
  const google = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: buildCallbackUrl(origin), skipBrowserRedirect: true } });
  assert.equal(google.error, null);
  const googleUrl = new URL(google.data.url);
  assert.equal(googleUrl.searchParams.get('provider'), 'google');
  const googleRedirect = new URL(googleUrl.searchParams.get('redirect_to'));
  assert.equal(googleRedirect.pathname, '/auth/callback');
  assert.equal(googleRedirect.origin, origin);
  assert.equal((await client.auth.signOut({ scope: 'local' })).error, null);
  assert.equal((await client.auth.getSession()).data.session, null);
} finally {
  subscription.unsubscribe();
}
console.log('Pinned SDK passed using only intercepted network calls: signup, resend with PKCE, token confirmation, recovery proof, password update/login, Google redirect, and logout.');
