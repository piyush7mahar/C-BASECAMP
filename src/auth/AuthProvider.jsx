import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  authFail, authFailure, authOk, buildCallbackUrl, cleanDisplayName, createCallbackCoordinator,
  exchangeAuthCallback, parseAuthCallback, safeAuthError, safeNextPath,
} from './authState.js';
import { isAvatarColor, profileEmail, profileName, sameEmail } from './profileState.js';
import { canRequestAuthEmails, emailActionOutcome } from './emailPolicy.js';
import { isAuthConfigured, loadSupabaseClient } from './supabaseClient.js';

const AuthContext = createContext(null);
const PROFILE_COLUMNS = 'id,display_name,avatar_color,role';
const PROFILE_LEGACY_COLUMNS = 'id,display_name';
const needsAvatarMigration = (error) => ['42703', 'PGRST204'].includes(error?.code);
const PENDING_KEY = 'c-basecamp-auth-pending';
const RECOVERY_KEY = 'c-basecamp-auth-recovery';
const PENDING_MS = 30 * 60 * 1000;
const RECOVERY_MS = 20 * 60 * 1000;
const ACCOUNT_STARTUP_TIMEOUT_MS = 10000;

function readSessionMetadata(key, lifetime) {
  try {
    const data = JSON.parse(window.sessionStorage.getItem(key) ?? 'null');
    if (!Number.isFinite(data?.at)) return null;
    const elapsed = Date.now() - data.at;
    return elapsed >= 0 && elapsed < lifetime ? data : null;
  } catch { return null; }
}

function writeSessionMetadata(key, value) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch { /* Metadata is optional when browser storage is disabled. */ }
}

function validEmail(value) {
  const email = typeof value === 'string' ? value.trim() : '';
  return email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/u.test(email) ? email : null;
}

function validNewPassword(password) {
  return typeof password === 'string' && password.length >= 8;
}

function invalidEmail() { return authFailure('email_address_invalid'); }
function invalidPassword() { return authFail('weak_password', 'Use at least 8 characters for your password.'); }
function invalidName() { return authFail('invalid_display_name', 'Enter a display name between 1 and 80 characters.'); }

export function AuthProvider({ children }) {
  const [status, setStatus] = useState(isAuthConfigured ? 'loading' : 'unavailable');
  const [session, setSession] = useState(null);
  const [profileState, setProfileState] = useState(null);
  const profileVersion = useRef(0);
  const [recovery, setRecovery] = useState(() => readSessionMetadata(RECOVERY_KEY, RECOVERY_MS));
  const state = useRef({ userId: null, recovery, recoveryEventVersion: 0 });
  const [callbacks] = useState(createCallbackCoordinator);
  const canSendAuthEmail = isAuthConfigured && canRequestAuthEmails(globalThis.window?.location?.origin);

  const storeRecovery = (metadata) => {
    state.current.recovery = metadata;
    writeSessionMetadata(RECOVERY_KEY, metadata);
    setRecovery(metadata);
  };

  const acceptRecoverySession = (nextSession) => {
    const userId = nextSession?.user?.id || null;
    if (userId) storeRecovery({ userId, at: Date.now() });
  };

  const commitSession = (nextSession) => {
    const userId = nextSession?.user?.id || null;
    if (state.current.userId !== userId) {
      profileVersion.current++;
      setProfileState(null);
    }
    state.current.userId = userId;
    if (state.current.recovery && state.current.recovery.userId !== userId) storeRecovery(null);
    setSession(nextSession ?? null);
  };

  useEffect(() => {
    if (!isAuthConfigured) return undefined;
    let mounted = true;
    let subscription;
    const markUnavailable = () => { if (mounted) setStatus('unavailable'); };
    const startupTimer = setTimeout(markUnavailable, ACCOUNT_STARTUP_TIMEOUT_MS);
    loadSupabaseClient().then((client) => {
      if (!mounted || !client) return;
      // Keep the observer synchronous; calling auth APIs in it may block the SDK's session lock.
      const result = client.auth.onAuthStateChange((event, nextSession) => {
        if (!mounted) return;
        clearTimeout(startupTimer);
        commitSession(nextSession);
        if (event === 'PASSWORD_RECOVERY') {
          state.current.recoveryEventVersion++;
          acceptRecoverySession(nextSession);
        }
        if (event === 'SIGNED_OUT') storeRecovery(null);
        setStatus('ready');
      });
      subscription = result.data.subscription;
    }).catch(() => {
      clearTimeout(startupTimer);
      markUnavailable();
    });
    return () => {
      mounted = false;
      clearTimeout(startupTimer);
      subscription?.unsubscribe();
    };
  }, [callbacks]);

  const withClient = async (run, fallback) => {
    if (globalThis.navigator?.onLine === false) return authFailure('offline');
    if (!isAuthConfigured) return authFailure('auth_unavailable');
    let client;
    try { client = await loadSupabaseClient(); } catch { return authFailure('auth_unavailable'); }
    try { return await run(client); } catch (error) { return safeAuthError(error, fallback); }
  };

  const signUp = async ({ name, email, password }) => {
    if (!isAuthConfigured) return authFailure('auth_unavailable');
    if (!canSendAuthEmail) return authFailure('auth_email_unavailable');
    const displayName = cleanDisplayName(name);
    const address = validEmail(email);
    if (!displayName) return invalidName();
    if (!address) return invalidEmail();
    if (!validNewPassword(password)) return invalidPassword();
    return withClient(async ({ auth }) => {
      const result = await auth.signUp({
        email: address, password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo: buildCallbackUrl(window.location.origin, 'signup'),
        },
      });
      const issue = emailActionOutcome(result);
      if (issue) return safeAuthError(issue);
      if (result.error) return authOk({ user: null, session: null });
      if (result.data?.session) {
        // This build requires confirmation. Treat an unexpected session as a
        // configuration problem, not a successful verified signup.
        await auth.signOut({ scope: 'local' });
        return authFail('confirmation_required', 'Email confirmation could not be started. Please contact C Basecamp support.');
      }
      writeSessionMetadata(PENDING_KEY, { intent: 'signup', at: Date.now() });
      return authOk(result.data);
    }, 'Could not create the account. Try again in a moment.');
  };

  const resendConfirmation = async (email) => {
    if (!canSendAuthEmail) return authFailure('auth_email_unavailable');
    const address = validEmail(email);
    if (!address) return invalidEmail();
    return withClient(async ({ auth }) => {
      const result = await auth.resend({
        type: 'signup', email: address,
        options: { emailRedirectTo: buildCallbackUrl(window.location.origin, 'signup') },
      });
      const issue = emailActionOutcome(result);
      return issue ? safeAuthError(issue, 'Could not request confirmation right now. Try again.') : authOk();
    }, 'Could not request confirmation right now. Try again.');
  };

  const signIn = async ({ email, password }) => {
    const address = validEmail(email);
    if (!address) return invalidEmail();
    if (typeof password !== 'string' || !password) return authFailure('invalid_credentials');
    return withClient(async ({ auth }) => {
      const result = await auth.signInWithPassword({ email: address, password });
      if (result.error) return safeAuthError(result.error);
      storeRecovery(null);
      writeSessionMetadata(PENDING_KEY, null);
      return authOk(result.data);
    }, 'Could not sign in. Check your connection and try again.');
  };

  const signInWithGoogle = async ({ next, selectAccount = false } = {}) => withClient(async ({ auth }) => {
    const pending = { intent: 'oauth', next: safeNextPath(next), at: Date.now() };
    writeSessionMetadata(PENDING_KEY, pending);
    try {
      const result = await auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: buildCallbackUrl(window.location.origin),
          ...(selectAccount ? { queryParams: { prompt: 'select_account' } } : {}),
        },
      });
      if (result.error) {
        writeSessionMetadata(PENDING_KEY, null);
        return safeAuthError(result.error);
      }
      return authOk(result.data);
    } catch (error) {
      writeSessionMetadata(PENDING_KEY, null);
      return safeAuthError(error, 'Could not start Google sign-in.');
    }
  });

  const signOut = async () => withClient(async ({ auth }) => {
    const result = await auth.signOut({ scope: 'local' });
    if (result.error) return safeAuthError(result.error, 'Could not sign out. Try again.');
    storeRecovery(null);
    writeSessionMetadata(PENDING_KEY, null);
    callbacks.clear();
    commitSession(null);
    return authOk();
  });

  const finishDeletedAccount = async (deletedUserId) => {
    // The server already removed all refresh sessions. Clear this device even
    // if it went offline after the delete response; don't sign out a new user.
    if (!deletedUserId || state.current.userId !== deletedUserId) return;
    storeRecovery(null);
    writeSessionMetadata(PENDING_KEY, null);
    callbacks.clear();
    commitSession(null);
    try {
      const client = await loadSupabaseClient();
      const { data } = await client.auth.getSession();
      if (data.session?.user.id === deletedUserId) await client.auth.signOut({ scope: 'local' });
    } catch { /* The deleted account's refresh session is already gone. */ }
  };
  const requestPasswordReset = async (email) => {
    if (!isAuthConfigured) return authFailure('auth_unavailable');
    if (!canSendAuthEmail) return authFailure('auth_email_unavailable');
    const address = validEmail(email);
    if (!address) return invalidEmail();
    return withClient(async ({ auth }) => {
      const result = await auth.resetPasswordForEmail(address, { redirectTo: buildCallbackUrl(window.location.origin, 'recovery') });
      const issue = emailActionOutcome(result);
      if (issue) return safeAuthError(issue, 'Could not send the request. Try again.');
      writeSessionMetadata(PENDING_KEY, { intent: 'recovery', at: Date.now() });
      return authOk();
    });
  };

  const completeCallback = async (url) => {
    if (!isAuthConfigured) return authFailure('auth_unavailable');
    const info = parseAuthCallback(url, window.location.origin);
    // This redirect is only a hint to check the other inbox; it cannot grant a session.
    if (info.kind === 'email-change-note') return authOk({ intent: 'email_change_pending', session: null });
    return callbacks.run(info, () => withClient(async ({ auth }) => {
      const pending = readSessionMetadata(PENDING_KEY, PENDING_MS) ?? {};
      const recoveryEventBefore = state.current.recoveryEventVersion;
      const result = await exchangeAuthCallback(auth, info, pending);
      if (result.error) return result;
      writeSessionMetadata(PENDING_KEY, null);
      const callbackSession = result.data.session;
      if (!callbackSession) return result;
      // Some SDK versions report recovery as an event rather than a redirect type.
      const observedRecovery = state.current.recoveryEventVersion > recoveryEventBefore
        && state.current.recovery?.userId === callbackSession.user.id;
      const intent = observedRecovery ? 'recovery' : result.data.intent;
      commitSession(callbackSession);
      if (intent === 'recovery') acceptRecoverySession(callbackSession);
      else if (state.current.recovery?.userId === callbackSession.user.id) storeRecovery(null);
      return authOk({ ...result.data, intent });
    }));
  };

  const updatePassword = async (password) => {
    if (!validNewPassword(password)) return invalidPassword();
    return withClient(async ({ auth }) => {
      const info = state.current.recovery;
      if (!info || !state.current.userId || info.userId !== state.current.userId || Date.now() - info.at >= RECOVERY_MS) {
        return authFailure('recovery_required');
      }
      const result = await auth.updateUser({ password });
      if (result.error) return safeAuthError(result.error, 'Could not change your password. Try again.');
      storeRecovery(null);
      callbacks.clear();
      return authOk(result.data);
    });
  };

  const user = session?.user ?? null;
  const signedInId = user?.id ?? null;
  const refreshProfile = async () => {
    const id = state.current.userId;
    if (!id) return authFailure('not_signed_in');
    const version = ++profileVersion.current;
    setProfileState((current) => ({ id, status: 'loading', data: current?.id === id ? current.data : null }));
    const response = await withClient(async (client) => {
      const result = await client.from('profiles').select(PROFILE_COLUMNS).eq('id', id).maybeSingle();
      if (needsAvatarMigration(result.error)) {
        const previous = await client.from('profiles').select(PROFILE_LEGACY_COLUMNS).eq('id', id).maybeSingle();
        if (!previous.error && previous.data) return authOk({ data: previous.data, status: 'migration' });
      }
      if (result.error) return safeAuthError(result.error, 'Could not load your profile. Try again.');
      return result.data ? authOk({ data: result.data, status: 'ready' }) : authFailure('profile_missing');
    });
    if (state.current.userId === id && version === profileVersion.current) {
      if (response.error) setProfileState({ id, data: null, status: 'error', error: response.error.message });
      else setProfileState({ id, ...response.data });
    }
    return response;
  };

  useEffect(() => {
    if (!signedInId) return undefined;
    void refreshProfile();
    // Cancel results from replayed effects and from the previous account.
    return () => { profileVersion.current++; };
  }, [signedInId]);

  const saveProfile = async (changes) => {
    const updates = {};
    if (Object.hasOwn(changes, 'display_name')) {
      const name = profileName(changes.display_name);
      if (!name) return invalidName();
      updates.display_name = name;
    }
    if (Object.hasOwn(changes, 'avatar_color')) {
      if (!isAvatarColor(changes.avatar_color)) return authFail('invalid_avatar_color', 'Choose one of the available avatar colors.');
      updates.avatar_color = changes.avatar_color;
    }
    const id = signedInId;
    if (!id || id !== state.current.userId) return authFailure('not_signed_in');
    if (!Object.keys(updates).length) return authOk();
    return withClient(async (client) => {
      if (state.current.userId !== id) return authFailure('not_signed_in');
      const result = await client.from('profiles').update(updates).eq('id', id).select(PROFILE_COLUMNS).maybeSingle();
      if (state.current.userId !== id) return authFailure('not_signed_in');
      if (needsAvatarMigration(result.error)) return authFail('profile_setup', 'Profile editing isn’t set up yet. Ask the site owner to apply the avatar migration.');
      if (result.error) return safeAuthError(result.error, 'Could not save your profile. Try again.');
      if (!result.data || result.data.id !== id) return authFailure('profile_missing');
      profileVersion.current++;
      setProfileState({ id, status: 'ready', data: result.data });
      return authOk(result.data);
    }, 'Could not save your profile. Try again.');
  };

  const requestEmailChange = async (value) => {
    const email = profileEmail(value);
    if (!email) return invalidEmail();
    const id = signedInId;
    if (!id || id !== state.current.userId) return authFailure('not_signed_in');
    if (sameEmail(user.email, email)) return authOk({ outcome: 'unchanged' });
    if (sameEmail(user.new_email, email)) return authOk({ outcome: 'pending' });
    return withClient(async ({ auth }) => {
      if (state.current.userId !== id) return authFailure('not_signed_in');
      const result = await auth.updateUser({ email }, { emailRedirectTo: buildCallbackUrl(window.location.origin) });
      if (state.current.userId !== id) return authFailure('not_signed_in');
      if (result.error?.code === 'email_address_not_authorized') {
        return authFail('email_delivery_restricted', 'This project’s email service can’t deliver to that address. Your current email is unchanged.');
      }
      if (['email_exists', 'user_already_exists'].includes(result.error?.code)) {
        return authFail('email_exists', 'Couldn’t use that email address. Your current email is unchanged.');
      }
      if (result.error) return safeAuthError(result.error, 'The email change request could not be sent. Your current email is unchanged.');
      if (result.data?.user?.id !== id) return authFailure('not_signed_in');
      // Only use the SDK response to classify the outcome. The Auth session
      // observer, not this request, owns the displayed canonical address.
      return authOk({ outcome: sameEmail(result.data.user.email, email) ? 'confirmed' : 'pending' });
    }, 'Could not send the email change request. Try again.');
  };

  const currentProfile = signedInId && profileState?.id === signedInId ? profileState : null;
  const recoveryReady = Boolean(user && recovery?.userId === user.id && Date.now() - recovery.at < RECOVERY_MS);
  return <AuthContext.Provider value={{
    configured: isAuthConfigured, status, session, user, recoveryReady, canSendAuthEmail,
    signUp, signIn, signInWithGoogle, signOut, finishDeletedAccount, resendConfirmation, requestPasswordReset, completeCallback,
    updatePassword, refreshProfile, saveProfile, requestEmailChange,
    profile: currentProfile?.data ?? null,
    profileStatus: currentProfile?.status ?? (signedInId ? 'loading' : 'idle'),
    profileError: currentProfile?.error ?? '',
  }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used within an AuthProvider.');
  return auth;
}
