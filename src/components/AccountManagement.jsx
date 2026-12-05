import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { communityRpc, normalizeUsername } from '../utils/community.js';
import '../styles/account-management.css';

const statuses = {
  available: 'Username is available.',
  taken: 'That username is already taken.',
  reserved: 'That username is reserved.',
};
const returnPath = '/account?delete=1';
const deleteReturnKey = 'c-basecamp-delete-return';

export function UsernameSettings({ identity, uid, disabled }) {
  const id = useId();
  const { username, loading, error, refresh } = identity;
  const [input, setInput] = useState('');
  const [check, setCheck] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const candidate = normalizeUsername(input.trim());
  const changed = candidate && candidate !== username;
  const availability = check?.name === candidate ? check.value : '';
  useEffect(() => {
    if (!username || !changed || busy) return undefined;
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const value = await communityRpc('community_username_availability', { p_username: candidate });
        if (current) setCheck({ name: candidate, value: Object.hasOwn(statuses, value) ? value : 'taken' });
      } catch {
        if (current) setCheck({ name: candidate, value: 'unavailable' });
      }
    }, 350);
    return () => { current = false; clearTimeout(timer); };
  }, [candidate, changed, username, busy, attempt]);

  async function save(event) {
    event.preventDefault();
    if (lock.current || disabled || !changed || availability !== 'available') return;
    lock.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const result = await communityRpc('community_rename_username', {
        p_username: candidate, p_previous: username, p_expected_user: uid,
      });
      if (normalizeUsername(result) !== candidate) throw new Error('The change could not be confirmed. Refresh Account to check.');
      setInput('');
      setCheck(null);
      refresh(result);
      setNotice({ text: 'Username updated. Your old profile links still work.' });
    } catch (failure) {
      setNotice({ error: true, text: failure.message });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <section className="account-tool" aria-labelledby={id}>
    <h2 id={id}>Change username</h2>
    {loading && !username ? <p role="status">Checking your public username…</p>
      : error && !username ? <p role="alert">{error}</p>
      : !username ? <p><Link className="auth-text-link" to="/community">Choose your first username in Community</Link>.</p>
      : <form aria-label="Change username" className="auth-form" onSubmit={save}>
        <p>Current username: <strong>@{username}</strong>. Your display name, follows and messages stay the same. You can change your username once every 7 days.</p>
        <div className="auth-field">
          <label htmlFor={id + '-name'}>New username</label>
          <input id={id + '-name'} value={input} onChange={(event) => {
            setInput(event.target.value); setCheck(null); setNotice(null);
          }} maxLength={24} autoComplete="off" autoCapitalize="none" spellCheck={false}
            aria-describedby={id + '-rules'} disabled={busy || disabled} />
          <p id={id + '-rules'} className="auth-field-help">3–24 letters, numbers or underscores. Start and end with a letter or number.</p>
          <p role="status" className="auth-field-help">
            {input.trim() && (!candidate ? 'Enter a valid username.' : candidate === username ? 'This is your current username.'
              : availability === 'unavailable' ? 'Could not check availability. Try again.'
              : statuses[availability] || 'Checking availability…')}
          </p>
          {availability === 'unavailable' && <button type="button" className="auth-button auth-button--secondary auth-button--compact"
            onClick={() => { setCheck(null); setAttempt((count) => count + 1); }}>Retry availability check</button>}
        </div>
        <button type="submit" className="auth-button auth-button--secondary auth-button--compact"
          disabled={busy || disabled || !changed || availability !== 'available'}>{busy ? 'Saving…' : 'Save username'}</button>
      </form>}
    {notice && <p className={notice.error ? 'auth-field-error' : 'auth-field-help'} role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
  </section>;
}

function readReturn() {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(deleteReturnKey) || 'null');
    const age = Date.now() - value?.at;
    return typeof value?.uid === 'string' && age >= 0 && age < 10 * 60 * 1000 ? value.uid : null;
  } catch { return null; }
}

export function AccountDangerZone({ auth, disabled }) {
  const id = useId();
  const nav = useNavigate();
  const location = useLocation();
  const returned = new URLSearchParams(location.search).get('delete') === '1';
  const initial = useRef(returned ? readReturn() : null);
  const [open, setOpen] = useState(() => returned && initial.current === auth.user.id);
  const [readiness, setReady] = useState('');
  const [revision, setRevision] = useState(0);
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(() => returned && initial.current !== auth.user.id
    ? 'Sign in to the original account to resume account deletion. Nothing was deleted.' : '');
  const lock = useRef(false);
  const hasGoogle = auth.user.app_metadata?.provider === 'google' || auth.user.identities?.some((x) => x.provider === 'google');
  const hasPassword = auth.user.app_metadata?.provider === 'email' || auth.user.identities?.some((x) => x.provider === 'email');

  useEffect(() => {
    if (!returned) return;
    try { window.sessionStorage.removeItem(deleteReturnKey); } catch { /* Optional storage. */ }
    nav('/account', { replace: true });
  }, [returned, nav]);
  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    communityRpc('account_deletion_readiness').then(
      (result) => { if (active) setReady(result); },
      () => { if (active) setReady('unavailable'); },
    );
    return () => { active = false; };
  }, [open, revision]);

  function recheck() { setReady(''); setRevision((n) => n + 1); }
  async function act(action, run) {
    if (lock.current || disabled) return;
    lock.current = true;
    setBusy(action);
    setNotice('');
    try { await run(); }
    catch (failure) { setNotice(failure.message || 'Could not complete this step. Try again.'); }
    finally { lock.current = false; setBusy(''); }
  }
  function passwordLogin(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = String(new FormData(form).get('delete_password') || '');
    form.reset();
    if (!password) return;
    void act('password', async () => {
      const result = await auth.signIn({ email: auth.user.email, password });
      if (result.error) throw new Error(result.error.message);
      setConfirmation('');
      recheck();
    });
  }
  function googleLogin() {
    void act('google', async () => {
      try { window.sessionStorage.setItem(deleteReturnKey, JSON.stringify({ uid: auth.user.id, at: Date.now() })); }
      catch { /* After return, reopen Danger Zone if this browser blocks storage. */ }
      const result = await auth.signInWithGoogle({ next: returnPath, selectAccount: true });
      if (result.error) throw new Error(result.error.message);
    });
  }
  function deleteAccount(event) {
    event.preventDefault();
    if (confirmation !== 'DELETE' || readiness !== 'ready') return;
    void act('delete', async () => {
      const word = confirmation;
      setConfirmation('');
      let result;
      try {
        result = await communityRpc('account_delete_self', { p_expected_user: auth.user.id, p_confirmation: word });
      } catch (error) {
        // A timeout can be ambiguous; never retry the destructive call automatically.
        recheck();
        throw new Error(error.message + ' If the connection dropped, check whether you can still sign in before retrying.');
      }
      if (result !== 'deleted') throw new Error('Deletion could not be confirmed. Check whether you can still sign in.');
      void auth.finishDeletedAccount(auth.user.id);
      nav('/account?deleted=1', { replace: true, state: { accountDeleted: true } });
    });
  }
  return <section className="account-tool account-tool--danger" aria-labelledby={id}>
    <h2 id={id}>Danger zone</h2>
    {!open && <button type="button" className="auth-button auth-button--secondary auth-button--compact"
      disabled={disabled} onClick={() => { setNotice(''); setReady(''); setOpen(true); }}>Delete account…</button>}
    {notice && <p className="auth-field-error" role="alert">{notice}</p>}
    {open && <>
      <p><strong>This cannot be undone.</strong> Your sign-in, public profile, username history, follows, blocks and notifications will be removed. Reports linked to your account will also be removed.</p>
      <p>Your shared conversations will disappear from C Basecamp for <strong>both participants</strong>, including messages already received. This does not remove copies or screenshots saved elsewhere. Old handles may become available again.</p>
      {auth.user.email && <p className="account-tool__identity">Account: <strong>{auth.user.email}</strong></p>}
      {!readiness && <p role="status">Checking whether you need to sign in again…</p>}
      {readiness === 'ready' && <form className="auth-form" onSubmit={deleteAccount} aria-label="Confirm account deletion">
        <p>Sign-in verified. Confirm within five minutes of signing in.</p>
        <div className="auth-field">
          <label htmlFor={id + '-confirm'}>Type DELETE to confirm</label>
          <input id={id + '-confirm'} value={confirmation} maxLength={6} disabled={!!busy}
            autoComplete="off" spellCheck={false} onChange={(event) => setConfirmation(event.target.value)} />
        </div>
        <button type="submit" className="auth-button account-tool__delete" disabled={disabled || !!busy || confirmation !== 'DELETE'}>
          {busy === 'delete' ? 'Deleting…' : 'Permanently delete my account'}
        </button>
      </form>}
      {readiness === 'reauthenticate' && <>
        <p>Sign in again to verify that this is your account. Signing in will not delete anything.</p>
        {hasPassword && auth.user.email && <form className="auth-form" onSubmit={passwordLogin} aria-label="Verify your password">
          <div className="auth-field">
            <label htmlFor={id + '-password'}>Your current password</label>
            <input id={id + '-password'} type="password" name="delete_password" autoComplete="current-password" required disabled={!!busy} />
          </div>
          <button className="auth-button auth-button--secondary" disabled={disabled || !!busy}>
            {busy === 'password' ? 'Verifying…' : 'Verify password'}
          </button>
        </form>}
        {hasGoogle && <button type="button" className="auth-button auth-button--secondary" disabled={disabled || !!busy}
          onClick={googleLogin}>{busy === 'google' ? 'Opening Google…' : 'Verify with Google'}</button>}
        {!hasPassword && !hasGoogle && <p>Sign out, then sign in with your usual method and return here.</p>}
      </>}
      {readiness && readiness !== 'ready' && readiness !== 'reauthenticate'
        && <p role="status">{readiness === 'owner_protected' ? 'Owner accounts cannot be deleted here.' : 'Account deletion is unavailable for this session.'}</p>}
      {readiness === 'unavailable' && <button type="button" className="auth-button auth-button--secondary auth-button--compact"
        disabled={!!busy} onClick={recheck}>Check again</button>}
      <button type="button" className="auth-button auth-button--secondary auth-button--compact" disabled={!!busy}
        onClick={() => { setConfirmation(''); setNotice(''); setOpen(false); }}>Cancel</button>
    </>}
  </section>;
}
