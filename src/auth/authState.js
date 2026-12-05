const CALLBACK_PATH = '/auth/callback';
const EMAIL_CONFIRM_PATH = '/auth/confirm';
const RESET_PATH = '/reset-password';
const EMAIL_CHANGE_NOTE = 'Confirmation link accepted. Please proceed to confirm link sent to the other email';
const MAX_NEXT_LENGTH = 1024;
const PUBLIC_ENV_KEYS = ['VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_ANON_KEY'];
const INVALID_PUBLIC_MESSAGE = 'Use only a Supabase publishable or legacy anon key in the website configuration.';

export function isPublicSupabaseKey(key) {
  if (typeof key !== 'string') return false;
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  const jwt = key.split('.');
  if (jwt.length !== 3 || jwt.some((segment) => !/^[A-Za-z0-9_-]+$/.test(segment))) return false;
  try {
    const payload = atob(jwt[1].replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(payload)?.role === 'anon';
  } catch { return false; }
}

/** Call before Vite can inline browser env values. Never include a rejected key in the error. */
export function assertPublicAuthKeys(env = {}) {
  for (const [name, value] of Object.entries(env)) {
    if (!String(value ?? '').trim()) continue;
    if (/^VITE_SUPABASE_.*(?:SECRET|SERVICE_ROLE|SERVICE_KEY|PRIVATE)/i.test(name)) {
      throw new Error(INVALID_PUBLIC_MESSAGE);
    }
    if (PUBLIC_ENV_KEYS.includes(name) && !isPublicSupabaseKey(String(value).trim())) {
      throw new Error(INVALID_PUBLIC_MESSAGE);
    }
  }
}

export function readAuthConfig(env = {}) {
  const unavailable = { configured: false, url: null, key: null };
  try { assertPublicAuthKeys(env); } catch { return unavailable; }
  const key = PUBLIC_ENV_KEYS.map((name) => String(env[name] ?? '').trim()).find(Boolean);
  const endpoint = String(env.VITE_SUPABASE_URL ?? '').trim();
  if (!endpoint || !key) return unavailable;

  try {
    const url = new URL(endpoint);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (!(url.protocol === 'https:' || (url.protocol === 'http:' && local))) return unavailable;
    if (url.username || url.password || url.search || url.hash || url.pathname !== '/') return unavailable;
    return { configured: true, url: url.origin, key };
  } catch { return unavailable; }
}

/** Accept app-local URLs only. Auth routes are not valid post-sign-in destinations. */
export function safeNextPath(value) {
  if (typeof value !== 'string' || value.length > MAX_NEXT_LENGTH) return null;
  const path = value.trim();
  if (!/^\/(?!\/)/u.test(path) || /[\\\u0000-\u001f\u007f]/u.test(path)) return null;
  try {
    const url = new URL(path, 'https://app.invalid');
    if (url.origin !== 'https://app.invalid') return null;
    // Check encoded slashes/backslashes and app dot-segment normalization.
    const decoded = decodeURIComponent(url.pathname);
    if (decoded.startsWith('//') || /[\\\u0000-\u001f\u007f]/u.test(decoded)) return null;
    const normalizedPath = new URL(decoded, 'https://app.invalid').pathname;
    if (/^\/(?:auth(?:\/|$)|login(?:\/|$)|sign-?in(?:\/|$)|sign-?up(?:\/|$)|forgot-password(?:\/|$)|reset-password(?:\/|$)|update-password(?:\/|$))/i.test(normalizedPath)) return null;
    return url.pathname + url.search + url.hash;
  } catch { return null; }
}

export function parseAuthCallback(value, origin) {
  try {
    const url = new URL(value, origin);
    const path = url.pathname.replace(/\/$/, '');
    if (url.origin !== origin || ![CALLBACK_PATH, EMAIL_CONFIRM_PATH, RESET_PATH].includes(path) || url.username || url.password) {
      return { kind: 'invalid' };
    }
    const params = url.searchParams;
    const fragment = new URLSearchParams(url.hash.slice(1));
    const field = (name) => params.get(name);
    if (params.has('error') || params.has('error_code') || fragment.has('error') || fragment.has('error_code')) {
      const code = params.get('error_code') || fragment.get('error_code') || params.get('error') || fragment.get('error');
      const cancelled = code === 'access_denied' && path === CALLBACK_PATH;
      return { kind: 'error', code: cancelled ? 'access_denied' : 'callback_expired' };
    }
    if (fragment.has('access_token') || fragment.has('refresh_token')) return { kind: 'invalid' };
    if (['code', 'token_hash', 'type', 'next', 'sb_flow_id'].some((name) => params.getAll(name).length > 1)) {
      return { kind: 'invalid' };
    }
    const code = field('code');
    const tokenHash = field('token_hash');
    const type = field('type');
    const next = safeNextPath(field('next'));
    if ((code && tokenHash) || (path === EMAIL_CONFIRM_PATH && tokenHash && !['email', 'signup'].includes(type))
      || (path === RESET_PATH && tokenHash && type !== 'recovery')) return { kind: 'invalid' };
    if (path === CALLBACK_PATH && !code && !tokenHash && [params.get('message'), fragment.get('message')].includes(EMAIL_CHANGE_NOTE)) {
      return { kind: 'email-change-note' };
    }
    if (code && code.length <= 2048) return { kind: 'code', code, flowId: field('sb_flow_id'), next, ...(path !== CALLBACK_PATH ? { path } : {}) };
    if (tokenHash && tokenHash.length <= 2048 && ['email', 'signup', 'recovery', 'email_change'].includes(type)) {
      return { kind: 'token', tokenHash, type, next };
    }
    if (!url.search && !url.hash) return path === CALLBACK_PATH ? { kind: 'invalid' } : { kind: 'missing' };
  } catch { /* Invalid callback URL. */ }
  return { kind: 'invalid' };
}

export function buildCallbackUrl(origin, intent) {
  const path = intent === 'signup' ? EMAIL_CONFIRM_PATH : intent === 'recovery' ? RESET_PATH : CALLBACK_PATH;
  return new URL(path, origin).href;
}

export function authOk(data = null) {
  return { data, error: null };
}

export function authFail(code, message) {
  return { data: null, error: { code, message } };
}

const ERROR_MESSAGES = Object.freeze({
  invalid_credentials: 'Incorrect email or password.',
  email_not_confirmed: 'Check your inbox and confirm your email before signing in.',
  validation_failed: 'Check the details you entered and try again.',
  email_address_invalid: 'Enter a valid email address.',
  weak_password: 'Choose a stronger password.',
  same_password: 'Choose a different password from your current one.',
  over_request_rate_limit: 'Too many requests. Wait a moment and try again.',
  over_email_send_rate_limit: 'Wait a moment before asking for another email.',
  provider_disabled: 'Google sign-in is not available right now. Try email sign-in instead.',
  access_denied: 'Sign-in was cancelled. You can try again when ready.',
  offline: 'You’re offline. Reconnect to continue authentication.',
  network_error: 'Unable to reach C Basecamp. Check your connection and try again.',
  callback_missing: 'Open the link from your email to continue.',
  callback_invalid: 'This link is invalid. Open the original email or request a new link.',
  callback_expired: 'This link has expired or already been used. Request a new one.',
  recovery_required: 'Open a valid password-reset link before setting a new password.',
  profile_missing: 'Your profile is not ready yet. Try again in a moment.',
  not_signed_in: 'Sign in to continue.',
  auth_email_unavailable: 'Account email is unavailable here. You can still use Google or browse without an account.',
  auth_unavailable: 'Accounts are not configured on this copy of C Basecamp.',
});

export function safeAuthError(error, fallback = 'Something went wrong. Try again in a moment.') {
  if (error?.name === 'AuthRetryableFetchError' || error instanceof TypeError || error?.status === 0 || error?.status >= 502) return authFailure('network_error');
  const rawCode = error?.status === 429 && !Object.hasOwn(ERROR_MESSAGES, error?.code)
    ? 'over_request_rate_limit' : error?.code;
  const code = typeof rawCode === 'string' && Object.hasOwn(ERROR_MESSAGES, rawCode) ? rawCode : 'request_failed';
  return authFail(code, ERROR_MESSAGES[code] || fallback);
}

export function authFailure(code) {
  return safeAuthError({ code });
}

export function cleanDisplayName(name) {
  if (typeof name !== 'string') return null;
  const value = name.normalize('NFC').trim().replace(/\s+/gu, ' ');
  if (!value || value.includes('@') || [...value].length > 80 || /[\u0000-\u001f\u007f]/u.test(value)) return null;
  return value;
}

/** One promise per callback navigation, including a React StrictMode replay. */
export function createCallbackCoordinator() {
  let previous = null;
  return {
    run(info, task) {
      const credential = info.kind === 'code' ? info.code : info.tokenHash;
      if (!credential) return Promise.resolve().then(task);
      if (previous?.kind === info.kind && previous?.credential === credential) return previous.promise;
      const promise = Promise.resolve().then(task).then((reply) => {
        if (['network_error', 'offline'].includes(reply?.error?.code) && previous?.promise === promise) previous = null;
        return reply;
      });
      previous = { kind: info.kind, credential, promise };
      return promise;
    },
    clear() { previous = null; },
  };
}

/** Recovery status comes from a verified recovery email token or the SDK's PKCE redirect type. */
export async function exchangeAuthCallback(auth, info, pending = {}) {
  if (info.kind === 'error') return authFailure(info.code);
  if (info.kind !== 'token' && info.kind !== 'code') return authFailure(info.kind === 'missing' ? 'callback_missing' : 'callback_invalid');

  try {
    const result = info.kind === 'token'
      ? await auth.verifyOtp({ type: info.type, token_hash: info.tokenHash })
      : await auth.exchangeCodeForSession(info.code, info.flowId ? { flowId: info.flowId } : undefined);
    const session = result?.data?.session;
    if (result?.error) {
      const error = safeAuthError(result.error);
      return ['network_error', 'over_request_rate_limit'].includes(error.error.code) ? error : authFailure('callback_expired');
    }
    if (!session?.user?.id) {
      if (result?.data && info.kind === 'token' && info.type === 'email_change') return authOk({ intent: 'email_change_pending', session: null });
      return authFailure('callback_expired');
    }
    const recovery = info.kind === 'token'
      ? info.type === 'recovery'
      : ['recovery', 'PASSWORD_RECOVERY'].includes(result.data.redirectType);
    // Browser metadata can name a signup or keep an in-site return path, never grant recovery.
    const intent = recovery ? 'recovery'
      : info.kind === 'token' && info.type === 'email_change' ? 'email_change'
      : (info.kind === 'token' || info.path === EMAIL_CONFIRM_PATH || pending.intent === 'signup' ? 'signup' : 'oauth');
    const next = safeNextPath(info.next) || (pending.intent === 'oauth' ? safeNextPath(pending.next) : null) || '/account';
    return authOk({ intent, next, session });
  } catch (error) {
    return safeAuthError(error, ERROR_MESSAGES.callback_expired);
  }
}
