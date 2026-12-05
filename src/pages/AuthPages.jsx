import { useEffect, useId, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { cleanDisplayName, parseAuthCallback, safeNextPath } from '../auth/authState.js';
import { EMAIL_RESEND_COOLDOWN_MS } from '../auth/emailPolicy.js';
import ProfileAvatar from '../components/ProfileAvatar.jsx';
import { PublicUsername } from '../components/CommunityIdentity.jsx';
import { useMyUsername } from '../utils/community.js';
import { UsernameSettings, AccountDangerZone } from '../components/AccountManagement.jsx';
import ProfileRoleBadge from '../components/ProfileRoleBadge.jsx';
import { PixelLoader, ProfileMonal, ProfileSaveButton, ProfileFeedback, useProfileMotionPaused } from '../components/ProfileMotion.jsx';
import { AVATAR_COLORS, DEFAULT_AVATAR_COLOR, avatarName, editableProfileChanges, isAvatarColor, profileEmail, profileName, sameEmail } from '../auth/profileState.js';
import '../styles/auth.css';
import '../styles/profile-editor.css';

const ACCOUNT = '/account';
const MIN_PASSWORD = 8;
const MAX_DISPLAY_NAME = 80;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function nextFrom(search) {
  return safeNextPath(new URLSearchParams(search).get('next')) || ACCOUNT;
}

function authLink(path, next) {
  return next && next !== ACCOUNT ? `${path}?next=${encodeURIComponent(next)}` : path;
}

function Panel({ title, description, children, bottom, account = false }) {
  const id = useId();
  return (
    <div className={`auth-page${account ? ' auth-page--account' : ''}`}>
      <section className="auth-panel" aria-labelledby={id}>
        <header className="auth-intro">
          <p className="auth-kicker" aria-hidden="true"><span className="auth-pixel" /> C Basecamp account</p>
          <h1 id={id}>{title}</h1>
          {description && <p className="auth-lead">{description}</p>}
        </header>
        {children}
        {bottom && <div className="auth-bottom">{bottom}</div>}
      </section>
    </div>
  );
}

function BackHome() {
  return <Link to="/" className="auth-text-link">Back to C Basecamp</Link>;
}

function Notice({ children, kind = 'info' }) {
  if (!children) return null;
  return <p className={`auth-notice auth-notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</p>;
}

function AuthAvailability({ auth }) {
  if (!auth.configured) return <Notice kind="info">Account services are not configured for this deployment. You can still browse all lessons.</Notice>;
  if (auth.status === 'loading') return <PixelLoader label="Checking account services…" />;
  if (auth.status === 'unavailable') return <Notice kind="error">Account services are unavailable right now. Try reloading this page, or browse the lessons without an account.</Notice>;
  return null;
}

function useAction() {
  const [busy, setBusy] = useState('');
  const locked = useRef(false);
  async function run(action, callback) {
    if (locked.current) return;
    locked.current = true;
    setBusy(action);
    try {
      await callback();
    } finally {
      locked.current = false;
      setBusy('');
    }
  }
  return [busy, run];
}

function InputField({ label, name, type = 'text', autoComplete, error, help, password, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const describedBy = [error ? `${id}-error` : null, help ? `${id}-help` : null].filter(Boolean).join(' ');
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className={`auth-field-control${password ? ' auth-field-control--password' : ''}`}>
        <input
          {...props}
          id={id}
          name={name}
          type={password && !visible ? 'password' : type}
          autoComplete={autoComplete}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy || undefined}
        />
        {password && (
          <button className="auth-toggle auth-password-toggle" type="button" aria-controls={id}
            data-visible={visible ? 'true' : 'false'}
            aria-label={`${visible ? 'Hide' : 'Show'} ${name === 'confirmation' ? 'password confirmation' : label.toLowerCase()}`}
            onClick={() => setVisible((value) => !value)}>
            <svg className="auth-password-eye" width="18" height="18" viewBox="0 0 16 16"
              shapeRendering="crispEdges" aria-hidden="true" focusable="false">
              <g className="auth-password-eye__lid">
                <path fill="currentColor" d="M0 7h2V5h2V3h8v2h2v2h2v2h-2v2h-2v2H4v-2H2V9H0zm2 1v1h2v2h8V9h2V7h-2V5H4v2H2z" fillRule="evenodd" />
                <path className="auth-password-eye__pupil" fill="currentColor" d="M6 6h4v4H6z" />
                <path className="auth-password-eye__glint" fill="#f9e9ff" d="M6 6h2v1H6z" />
              </g>
              <path className="auth-password-eye__slash" fill="currentColor" d="M1 13h2v-2h2V9h2V7h2V5h2V3h2V1h2v2h-2v2h-2v2H9v2H7v2H5v2H3v2H1z" />
            </svg>
            <span>{visible ? 'Hide' : 'Show'}</span>
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="auth-field-error" role="alert">{error}</p>}
      {help && <p id={`${id}-help`} className="auth-field-help">{help}</p>}
    </div>
  );
}

function GoogleButton({ disabled, label, onClick }) {
  return (
    <button type="button" className="auth-button auth-button--google" disabled={disabled} onClick={onClick}>
      <svg className="auth-google-mark" width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path fill="#4285F4" d="M22.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.9a5 5 0 0 1-2.2 3.3v2.8h3.5c2.1-1.9 3.4-4.7 3.4-8z" />
        <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.8a6.6 6.6 0 0 1-9.8-3.4H2.4v2.9A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M6 14.1a6.6 6.6 0 0 1 0-4.2V7H2.4a11 11 0 0 0 0 10z" />
        <path fill="#EA4335" d="M12 5.4c1.6 0 3 .5 4.1 1.6l3.1-3.1A11 11 0 0 0 2.4 7L6 9.9a6.6 6.6 0 0 1 6-4.5z" />
      </svg>
      {label}
    </button>
  );
}

function validateEmail(value) {
  return value.length <= 254 && EMAIL_PATTERN.test(value) ? '' : 'Enter a valid email address.';
}

function validatePassword(password, confirmation) {
  const errors = {};
  if (password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters.`;
  if (password.length > 128) errors.password = 'Use no more than 128 characters.';
  if (password !== confirmation || !confirmation) errors.confirmation = 'Passwords do not match.';
  return errors;
}

function setValidation(form, errors, setErrors) {
  setErrors(errors);
  const first = Object.keys(errors)[0];
  if (first) {
    // Wait for the inline error and its accessible description to render.
    requestAnimationFrame(() => form.elements.namedItem(first)?.focus());
    return false;
  }
  return true;
}

function ResendConfirmation({ email, queuedAt = 0 }) {
  const auth = useAuth();
  const [busy, run] = useAction();
  const [deadline, setDeadline] = useState(queuedAt ? queuedAt + EMAIL_RESEND_COOLDOWN_MS : 0);
  const [now, setNow] = useState(Date.now);
  const [message, setMessage] = useState(null);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  useEffect(() => {
    if (!seconds) return undefined;
    const id = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(id);
  }, [seconds, deadline]);
  async function resend() {
    if (auth.status !== 'ready' || seconds || busy) return;
    await run('resend', async () => {
      setMessage(null);
      const time = Date.now();
      setNow(time);
      setDeadline(time + EMAIL_RESEND_COOLDOWN_MS);
      const result = await auth.resendConfirmation(email);
      setMessage(result.error
        ? { kind: 'error', text: result.error.message }
        : { kind: 'success', text: 'If confirmation is needed for that address, check your inbox and spam folder.' });
    });
  }
  return <div className="auth-resend">
    <button className="auth-button auth-button--secondary" type="button" onClick={resend}
      disabled={!auth.canSendAuthEmail || auth.status !== 'ready' || !!busy || seconds > 0}
      aria-busy={!!busy}>
      {busy ? 'Sending email…' : 'Resend confirmation'}
    </button>
    {seconds > 0 && <p className="auth-field-help">Resend available in {seconds}s.</p>}
    {message && <Notice kind={message.kind}>{message.text}</Notice>}
  </div>;
}

function CredentialPage({ signup = false }) {
  const auth = useAuth();
  const { search } = useLocation();
  const navigate = useNavigate();
  const next = nextFrom(search);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(null);
  const [unconfirmed, setUnconfirmed] = useState('');
  const [busy, run] = useAction();
  const disabled = !auth.configured || auth.status !== 'ready' || !!busy;
  const title = signup ? 'Create your account' : 'Log in';
  const canSendAuthEmail = auth.canSendAuthEmail === true;
  const showEmailForm = !signup || canSendAuthEmail;
  const description = signup
    ? (canSendAuthEmail ? 'Create a C Basecamp account with Google or your email.' : 'Use Google to create your C Basecamp account.')
    : 'Use Google or log in with your existing email and password.';

  if (auth.recoveryReady) return <Navigate to="/reset-password" replace />;
  if (auth.user && !(signup && busy === 'credentials')) return <Navigate to={next} replace />;

  async function onSubmit(event) {
    event.preventDefault();
    if (disabled || !showEmailForm) return;
    const form = event.currentTarget;
    const input = new FormData(form);
    const email = String(input.get('email') || '').trim();
    const password = String(input.get('password') || '');
    const name = signup ? String(input.get('name') || '').trim() : '';
    const validation = {};
    const emailError = validateEmail(email);
    if (signup && !cleanDisplayName(name)) validation.name = 'Enter a display name (1–80 characters), not an email address.';
    if (emailError) validation.email = emailError;
    if (signup) Object.assign(validation, validatePassword(password, String(input.get('confirmation') || '')));
    else if (!password) validation.password = 'Enter your password.';
    setError('');
    setUnconfirmed('');
    if (!setValidation(form, validation, setFieldErrors)) return;
    await run('credentials', async () => {
      try {
        const result = signup ? await auth.signUp({ name, email, password }) : await auth.signIn({ email, password });
        if (!signup && result.error?.code === 'email_not_confirmed') setUnconfirmed(email);
        else if (result.error) setError(result.error.message);
        else if (signup && !result.data?.session) {
          form.elements.namedItem('password').value = '';
          form.elements.namedItem('confirmation').value = '';
          setAwaitingConfirmation({ email, at: Date.now() });
        }
        else navigate(next, { replace: true });
      } catch {
        setError('We couldn’t complete that request. Try again.');
      }
    });
  }

  async function google() {
    if (disabled) return;
    setError('');
    await run('google', async () => {
      try {
        const result = await auth.signInWithGoogle({ next });
        if (result.error) setError(result.error.message);
      } catch {
        setError('Google sign-in could not be started. Try again.');
      }
    });
  }

  if (awaitingConfirmation) {
    return (
      <Panel title="Check your email" description="Confirm your email address before you log in." bottom={<BackHome />}>
        <Notice>If confirmation is needed for <strong>{awaitingConfirmation.email}</strong>, a link will arrive shortly. Didn’t receive it? Check your spam folder.</Notice>
        <div className="auth-result-actions"><ResendConfirmation email={awaitingConfirmation.email} queuedAt={awaitingConfirmation.at} />
        <Link className="auth-button auth-button--primary" to={authLink('/login', next)}>Back to log in</Link></div>
      </Panel>
    );
  }

  return (
    <Panel
      title={title}
      description={description}
      bottom={signup
        ? <>Already have an account? <Link to={authLink('/login', next)}>Log in</Link></>
        : <>New to C Basecamp? <Link to={authLink('/signup', next)}>Sign up</Link></>}
    >
      <AuthAvailability auth={auth} />
      <Notice kind="error">{error}</Notice>
      {unconfirmed && <div className="auth-result-actions">
        <Notice kind="error"><strong>Email not verified.</strong> Confirm your email before logging in. Check your inbox or request another confirmation email.</Notice>
        <ResendConfirmation email={unconfirmed} />
      </div>}
      <GoogleButton disabled={disabled} onClick={google} label={busy === 'google' ? 'Opening Google…' : 'Continue with Google'} />
      {showEmailForm ? (
        <>
          <div className="auth-divider">or</div>
          <form className="auth-form" onSubmit={onSubmit} noValidate aria-busy={!!busy}
            aria-label={signup ? 'Sign up with email' : 'Log in with email'}>
            {signup && <InputField label="Display name" name="name" autoComplete="name" maxLength={MAX_DISPLAY_NAME} required error={fieldErrors.name} disabled={disabled} />}
            <InputField label="Email" name="email" type="email" autoComplete="email" maxLength={254} required error={fieldErrors.email} disabled={disabled} />
            <InputField label="Password" name="password" autoComplete={signup ? 'new-password' : 'current-password'} maxLength={128} required password error={fieldErrors.password} disabled={disabled}
              help={signup ? `Use at least ${MIN_PASSWORD} characters.` : null} />
            {signup && <InputField label="Confirm password" name="confirmation" autoComplete="new-password" maxLength={128} required password error={fieldErrors.confirmation} disabled={disabled} />}
            {!signup && canSendAuthEmail && <Link className="auth-field-link" to="/forgot-password">Forgot password?</Link>}
            <button className="auth-button auth-button--primary" type="submit" disabled={disabled}>
              {busy === 'credentials' ? (signup ? 'Creating account…' : 'Logging in…') : (signup ? 'Create account' : 'Log in')}
            </button>
          </form>
          {!signup && !canSendAuthEmail && <p className="auth-email-note"><Link to="/forgot-password">Password reset help</Link>. This site isn’t sending password reset emails right now.</p>}
        </>
      ) : <p className="auth-email-note">Use Google on this preview, or open the production site to sign up with email.</p>}
    </Panel>
  );
}

export function LoginPage() {
  return <CredentialPage key="login" />;
}

export function SignupPage() {
  return <CredentialPage key="signup" signup />;
}

export function ForgotPasswordPage() {
  const auth = useAuth();
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, run] = useAction();
  const canSendAuthEmail = auth.canSendAuthEmail === true;
  const disabled = !canSendAuthEmail || !auth.configured || auth.status !== 'ready' || !!busy;

  async function onSubmit(event) {
    event.preventDefault();
    if (disabled) return;
    const form = event.currentTarget;
    const email = String(new FormData(form).get('email') || '').trim();
    const problem = validateEmail(email);
    setError('');
    if (!setValidation(form, problem ? { email: problem } : {}, setFieldErrors)) return;
    await run('reset', async () => {
      try {
        const result = await auth.requestPasswordReset(email);
        if (result.error) setError(result.error.message);
        else setSent(true);
      } catch {
        setError('A reset link could not be requested right now. Try again.');
      }
    });
  }

  return (
    <Panel title={sent ? "Check your email" : "Reset password"}
      description={!sent && canSendAuthEmail ? 'Enter the email address you use for C Basecamp.' : null}
      bottom={<Link to="/login">Back to log in</Link>}>
      <AuthAvailability auth={auth} />
      <Notice kind="error">{error}</Notice>
      {!canSendAuthEmail ? (
        <Notice>If you signed up with Google, go back to log in and choose Continue with Google. An existing email-and-password account can still log in with its current password.</Notice>
      ) : sent ? (
        <Notice>If an account exists for that address, a password reset link has been sent. Check your inbox and spam folder.</Notice>
      ) : (
        <form className="auth-form" onSubmit={onSubmit} noValidate aria-busy={!!busy}>
          <InputField label="Email" name="email" type="email" autoComplete="email" maxLength={254} required error={fieldErrors.email} disabled={disabled} />
          <button className="auth-button auth-button--primary" type="submit" disabled={disabled}>
            {busy ? 'Sending email…' : 'Send reset link'}
          </button>
        </form>
      )}
    </Panel>
  );
}

export function ResetPasswordRoute() {
  const { search, hash } = useLocation();
  return search || hash ? <AuthCallbackPage mode="recovery" /> : <ResetPasswordPage />;
}

export function ResetPasswordPage() {
  const auth = useAuth();
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);
  const navigate = useNavigate();
  const [busy, run] = useAction();

  async function onSubmit(event) {
    event.preventDefault();
    if (busy || !auth.recoveryReady) return;
    const form = event.currentTarget;
    const input = new FormData(form);
    const password = String(input.get('password') || '');
    const confirmation = String(input.get('confirmation') || '');
    setError('');
    if (!setValidation(form, validatePassword(password, confirmation), setFieldErrors)) return;
    await run('password', async () => {
      try {
        const result = await auth.updatePassword(password);
        if (result.error) setError(result.error.message);
        else setCompleted(true);
      } catch {
        setError('We couldn’t update your password. Try again.');
      }
    });
  }

  return (
    <Panel title={completed ? 'Password updated' : 'Create new password'} description={completed ? 'Your C Basecamp password has been changed.' : 'Choose a new password for your C Basecamp account.'}
      bottom={!completed && <Link to="/login">Back to log in</Link>}>
      <AuthAvailability auth={auth} />
      <Notice kind="error">{error}</Notice>
      {completed ? <button type="button" className="auth-button auth-button--primary" disabled={!!busy}
        onClick={() => run('logout', async () => {
          const result = await auth.signOut();
          if (result.error) setError(result.error.message);
          else navigate('/login', { replace: true });
        })}>{busy ? 'Signing out…' : 'Log in'}</button> :
        auth.configured && auth.status === 'ready' && (auth.recoveryReady ? (
          <form className="auth-form" onSubmit={onSubmit} noValidate aria-busy={!!busy}>
            <InputField label="New password" name="password" autoComplete="new-password" maxLength={128} required password error={fieldErrors.password} disabled={!!busy}
              help={`Use at least ${MIN_PASSWORD} characters.`} />
            <InputField label="Confirm password" name="confirmation" autoComplete="new-password" maxLength={128} required password error={fieldErrors.confirmation} disabled={!!busy} />
            <button className="auth-button auth-button--primary" type="submit" disabled={!!busy}>{busy ? 'Updating password…' : 'Update password'}</button>
          </form>
        ) : <>
          <Notice kind="error">{auth.canSendAuthEmail
            ? 'This reset link is invalid or expired. Open the link from your inbox, or request a new one.'
            : 'This reset link is invalid or expired. Password reset emails are unavailable on this site right now.'}</Notice>
          <Link className="auth-button auth-button--secondary" to="/forgot-password">
            {auth.canSendAuthEmail ? 'Request a new reset link' : 'Password reset help'}
          </Link>
        </>)}
    </Panel>
  );
}

export function AuthCallbackPage({ mode = 'legacy' }) {
  const auth = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const exchange = useRef(null);
  const originalUrl = useRef(typeof window === 'undefined' ? '' : window.location.href);
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const { completeCallback } = auth;
  const info = parseAuthCallback(originalUrl.current, globalThis.window?.location.origin);
  const needsConsent = info.kind === 'token';
  const waiting = needsConsent && attempt === 0;

  useEffect(() => {
    // Keep the one-time credential in this mounted page only. Remove it from
    // the address bar even while the SDK starts or the user reads the prompt.
    if (window.location.search || window.location.hash) window.history.replaceState(window.history.state, '', pathname);
  }, [pathname]);

  useEffect(() => {
    if (waiting || !auth.configured || auth.status !== 'ready') return undefined;
    let active = true;
    if (exchange.current?.attempt !== attempt) {
      exchange.current = { attempt, promise: Promise.resolve()
        .then(() => completeCallback(originalUrl.current))
        .catch(() => ({ error: { code: 'network_error', message: 'Unable to reach C Basecamp. Check your connection and try again.' } })) };
    }
    exchange.current.promise.then((reply) => {
      if (!active) return;
      if (reply.error || !reply.data) {
        setResult({ kind: 'error', error: reply.error });
        return;
      }
      if (reply.data.intent === 'email_change_pending') {
        setResult({ kind: 'email-change-pending' });
        return;
      }
      if (reply.data.intent === 'recovery') {
        if (mode === 'recovery') setResult({ kind: 'reset' });
        else navigate('/reset-password', { replace: true });
        return;
      }
      if (mode === 'recovery') {
        setResult({ kind: 'error', error: { message: 'Open a valid password-reset link to continue.' } });
        return;
      }
      if (reply.data.intent === 'signup' && reply.data.session) {
        setResult({ kind: 'confirmed' });
        return;
      }
      if (reply.data.session) navigate(safeNextPath(reply.data.next) || ACCOUNT, { replace: true });
      else setResult({ kind: 'error' });
    });
    return () => { active = false; };
  }, [auth.configured, auth.status, completeCallback, navigate, waiting, attempt, mode]);

  if (result?.kind === 'reset') return <ResetPasswordPage />;
  const title = result?.kind === 'confirmed' ? 'Email verified'
    : result?.kind === 'email-change-pending' ? 'Email change pending'
    : result?.kind === 'error' ? (mode === 'recovery' ? 'Reset link not accepted' : 'Sign-in link not accepted')
    : mode === 'recovery' ? 'Verify password reset' : 'Confirm your account';
  return (
    <Panel title={title} bottom={<BackHome />}>
      <AuthAvailability auth={auth} />
      {waiting && <>
        <Notice>Continue only if you requested this email from C Basecamp.</Notice>
        <button type="button" className="auth-button auth-button--primary" disabled={auth.status !== 'ready'}
          onClick={() => setAttempt(1)}>{info.type === 'recovery' ? 'Continue to password reset' : 'Verify email'}</button>
      </>}
      {!waiting && !result && auth.configured && auth.status === 'ready' && <PixelLoader label="Verifying…" />}
      {result?.kind === 'email-change-pending' && <>
        <Notice>Check both inboxes and open any remaining confirmation link. C Basecamp keeps showing your current address until Supabase confirms the new one.</Notice>
        <Link className="auth-button auth-button--primary" to={ACCOUNT}>Back to account</Link>
      </>}
      {result?.kind === 'error' && (
        <>
          <Notice kind="error">{result.error?.message || 'This sign-in link is invalid or expired.'}</Notice>
          {result.error?.code === 'callback_expired' && mode !== 'recovery' &&
            <p className="auth-field-help">If you already verified your email, go to log in. If you opened a link in a different browser, try the browser you used to sign up.</p>}
          {['network_error', 'offline'].includes(result.error?.code) &&
            <button type="button" className="auth-button auth-button--secondary"
              onClick={() => { setResult(null); setAttempt((old) => old + 1); }}>Try again</button>}
          <div className="auth-link-row"><Link to="/login">Go to log in</Link><Link to="/forgot-password">Request a reset link</Link></div>
        </>
      )}
      {result?.kind === 'confirmed' && <>
        <Notice kind="success">Welcome to C Basecamp. Your account is ready.</Notice>
        <Link className="auth-button auth-button--primary" to={ACCOUNT}>Continue to account</Link>
      </>}
    </Panel>
  );
}

function memberSince(date) {
  if (!date) return null;
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? null : value.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
}

function providerLabel(provider) {
  if (provider === 'google') return 'Google';
  if (provider === 'email') return 'Email';
  return typeof provider === 'string' && /^[a-z][a-z0-9_]{1,25}$/i.test(provider)
    ? provider.charAt(0).toUpperCase() + provider.slice(1)
    : null;
}

function ProfileView({ auth }) {
  const navigate = useNavigate();
  const location = useLocation();
  const identity = useMyUsername();
  const { username } = identity;
  const editFromMenu = new URLSearchParams(location.search).get('edit') === '1';
  const { user, profile, profileStatus, profileError, refreshProfile, saveProfile, requestEmailChange, signOut } = auth;
  const [draft, setDraft] = useState(null);
  const [colorReaction, setColorReaction] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [requestedEmail, setRequestedEmail] = useState(null);
  const [busy, run] = useAction();
  const editButton = useRef(null);
  const editHeading = useRef(null);
  const pauseMotion = useProfileMotionPaused();
  const displayName = avatarName(profile, user);
  const activeEmail = user.email || '';
  const providerPending = profileEmail(user.new_email);
  const pendingEmail = providerPending && !sameEmail(providerPending, activeEmail)
    ? providerPending
    : requestedEmail && sameEmail(requestedEmail.from, activeEmail) ? requestedEmail.to : null;
  const since = memberSince(user.created_at);
  const provider = providerLabel(user.app_metadata?.provider);

  useEffect(() => {
    if (!editFromMenu || profileStatus !== 'ready' || !profile || busy) return;
    if (!draft) {
      setFeedback(null);
      setFieldErrors({});
      setColorReaction(0);
      setDraft({ display_name: profile.display_name, email: activeEmail, avatar_color: isAvatarColor(profile.avatar_color) ? profile.avatar_color : DEFAULT_AVATAR_COLOR });
      requestAnimationFrame(() => editHeading.current?.focus({ preventScroll: true }));
    }
    navigate('/account', { replace: true });
  }, [editFromMenu, profileStatus, profile, activeEmail, busy, draft, navigate]);

  function startEditing() {
    if (profileStatus !== 'ready' || !profile || busy) return;
    setFeedback(null);
    setFieldErrors({});
    setColorReaction(0);
    setDraft({ display_name: profile.display_name, email: activeEmail, avatar_color: isAvatarColor(profile.avatar_color) ? profile.avatar_color : DEFAULT_AVATAR_COLOR });
    requestAnimationFrame(() => editHeading.current?.focus({ preventScroll: true }));
  }

  function exitEditor() {
    setDraft(null);
    setFieldErrors({});
    requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }));
  }

  function updateDraft(field, value) {
    setFieldErrors((current) => ({ ...current, [field]: '' }));
    if (field === 'avatar_color') setColorReaction((current) => current + 1);
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function onSave(event) {
    event.preventDefault();
    if (busy || !draft || !profile || profileStatus !== 'ready') return;
    const { avatar_color: color } = draft;
    const name = profileName(draft.display_name);
    const email = profileEmail(draft.email);
    const errors = {};
    if (!name) errors.display_name = 'Enter 1 to 80 characters, with at least one visible character and no control characters.';
    if (!email) errors.email = 'Enter a valid email address.';
    if (!isAvatarColor(color)) errors.avatar_color = 'Choose an avatar color.';
    setFeedback(null);
    if (!setValidation(event.currentTarget, errors, setFieldErrors)) return;
    const changes = editableProfileChanges(profile, name, color);
    const hasProfileChanges = Object.keys(changes).length > 0;
    const hasEmailChange = !sameEmail(email, activeEmail) && !sameEmail(email, pendingEmail);
    if (!hasProfileChanges && !hasEmailChange) return;
    await run('save', async () => {
      let profileSaved = false;
      try {
        if (hasProfileChanges) {
          const result = await saveProfile(changes);
          if (result.error || !result.data) {
            setFeedback({ kind: 'error', title: 'Profile not saved', message: result.error?.message || 'Your changes weren’t saved. Try again.' });
            return; // Do not send an email when an earlier profile update failed.
          }
          profileSaved = true;
          setDraft((current) => current && ({ ...current, display_name: result.data.display_name, avatar_color: result.data.avatar_color }));
        }
        if (hasEmailChange) {
          const result = await requestEmailChange(email);
          if (result.error || !result.data) {
            setFeedback({
              kind: profileSaved ? 'partial' : 'error',
              title: profileSaved ? 'Profile saved. Email change failed.' : 'Email change failed',
              message: result.error?.message || 'Couldn’t request the email change. Your current email is unchanged.',
            });
            return;
          }
          if (result.data.outcome === 'pending') {
            setRequestedEmail({ from: activeEmail, to: email });
            setFeedback({ kind: 'pending', title: profileSaved ? 'Profile saved. Email confirmation pending.' : 'Email confirmation pending',
              message: 'Check your new inbox. If Secure email change is enabled, confirm from your current inbox too. Your current address stays active until confirmation is complete.' });
          } else {
            setRequestedEmail(null);
            setFeedback({ kind: 'success', title: profileSaved ? 'Profile saved' : result.data.outcome === 'confirmed' ? 'Email updated' : 'Email unchanged',
              message: result.data.outcome === 'confirmed' ? 'Your verified address was updated by Supabase Auth.' : '' });
          }
        } else {
          setFeedback({ kind: 'success', title: 'Profile saved', message: 'Your account and header now show the saved profile.' });
        }
        exitEditor();
      } catch {
        setFeedback({ kind: profileSaved ? 'partial' : 'error',
          title: profileSaved ? 'Profile saved. Email change failed.' : 'Save failed',
          message: 'Something went wrong. Review your details and try again.' });
      }
    });
  }

  async function onSignOut() {
    if (busy) return;
    setFeedback(null);
    await run('logout', async () => {
      try {
        const result = await signOut();
        if (result.error) setFeedback({ kind: 'error', title: 'Couldn’t log out', message: result.error.message });
        else navigate('/', { replace: true });
      } catch {
        setFeedback({ kind: 'error', title: 'Couldn’t log out', message: 'Try again.' });
      }
    });
  }

  const hasChanges = draft && (profileName(draft.display_name) !== profile?.display_name
    || draft.avatar_color !== profile?.avatar_color
    || (!sameEmail(draft.email, activeEmail) && !sameEmail(draft.email, pendingEmail)));
  const pendingStillCurrent = feedback?.kind !== 'pending' || pendingEmail;
  return (
    <Panel title="Your account" account bottom={<BackHome />}>
      <div className="profile-editor" data-profile-motion-paused={pauseMotion ? '' : undefined}>
        <ProfileMonal />
        {draft ? (
          <>
          <form className="auth-form profile-edit-form" onSubmit={onSave} noValidate aria-label="Edit profile">
            <h2 ref={editHeading} tabIndex={-1}>Edit profile</h2>
            <div className="profile-avatar-preview">
              <span>Avatar preview</span>
              <div key={colorReaction} className={colorReaction ? 'profile-avatar-preview__reaction' : undefined}>
                <ProfileAvatar profile={draft} user={user} />
              </div>
            </div>
            <InputField label="Display name" name="display_name" autoComplete="nickname" value={draft.display_name}
              onChange={(event) => updateDraft('display_name', event.target.value)} required error={fieldErrors.display_name} disabled={!!busy} />
            <InputField label="Email" name="email" type="email" autoComplete="email" maxLength={254} value={draft.email}
              onChange={(event) => updateDraft('email', event.target.value)} required error={fieldErrors.email} disabled={!!busy}
              help="Changing this address may require confirmation in both inboxes." />
            <fieldset className="profile-colors" disabled={!!busy}>
              <legend>Avatar color</legend>
              <div className="profile-swatches">
                {AVATAR_COLORS.map((color) => (
                  <label key={color} title={color} className="profile-swatch" data-avatar-color={color}>
                    <input type="radio" name="avatar_color" value={color} checked={draft.avatar_color === color}
                      aria-label={`Select ${color[0].toUpperCase() + color.slice(1)} avatar color`}
                      onChange={() => updateDraft('avatar_color', color)} />
                    <span aria-hidden="true" />
                  </label>
                ))}
              </div>
              {fieldErrors.avatar_color && <p role="alert" className="auth-field-error">{fieldErrors.avatar_color}</p>}
            </fieldset>
            <div className="profile-edit-actions">
              <ProfileSaveButton busy={busy === 'save'} disabled={!!busy || !hasChanges} />
              <button type="button" className="auth-button auth-button--secondary auth-button--compact"
                disabled={!!busy} onClick={() => { setFeedback(null); exitEditor(); }}>Cancel</button>
            </div>
          </form>
          {profile?.role === 'learner' && <UsernameSettings identity={identity} uid={user.id} disabled={!!busy} />}
          </>
        ) : (
          <>
            <div className="auth-profile-head">
              <ProfileAvatar profile={profile} user={user} />
              <div className="profile-identity">
                <div className="profile-identity__name-row">
                  {displayName !== '?' && <p className="auth-profile-name">{displayName}</p>}
                  <ProfileRoleBadge role={profile?.role} />
                </div>
                {username && <PublicUsername username={username} link />}
                {activeEmail && <p className="auth-profile-email">{activeEmail}</p>}
              </div>
            </div>
            {(since || provider) && (
              <dl className="auth-profile-facts">
                {since && <div><dt>Member since</dt><dd>{since}</dd></div>}
                {provider && <div><dt>Sign-in method</dt><dd>{provider}</dd></div>}
              </dl>
            )}
            {profileStatus === 'ready' && <button ref={editButton} type="button" className="auth-button auth-button--secondary auth-button--compact"
              onClick={startEditing} disabled={!!busy}>Edit profile</button>}
          </>
        )}
        {profileStatus === 'loading' && <PixelLoader label="Loading your profile…" />}
        {(profileStatus === 'error' || profileStatus === 'migration') && (
          <>
            <Notice kind={profileStatus === 'error' ? 'error' : 'info'}>{profileStatus === 'migration'
              ? 'Profile editing isn’t set up yet. Ask the site owner to apply the profile appearance migration, then retry.'
              : profileError || 'Could not load your profile.'}</Notice>
            <button type="button" className="auth-button auth-button--secondary auth-button--compact" disabled={!!busy}
              onClick={() => { void refreshProfile(); }}>Retry profile</button>
          </>
        )}
        {pendingEmail && feedback?.kind !== 'pending' &&
          <Notice>Email confirmation pending. Check your inboxes; your current email remains active.</Notice>}
        <ProfileFeedback feedback={pendingStillCurrent ? feedback : null} />
      </div>
      {!draft && profileStatus === 'ready' && profile?.role === 'learner' && <AccountDangerZone auth={auth} disabled={!!busy} />}
      <div className="auth-account-footer">
        <button type="button" className="auth-button auth-button--secondary auth-button--compact" onClick={onSignOut} disabled={!!busy}>
          {busy === 'logout' ? 'Logging out…' : 'Log out'}
        </button>
      </div>
    </Panel>
  );
}

export function ProtectedAccount({ children }) {
  const auth = useAuth();
  if (!auth.configured || auth.status !== 'ready') {
    return <Panel title="Your account" account bottom={<BackHome />}><AuthAvailability auth={auth} /></Panel>;
  }
  if (!auth.user || auth.recoveryReady) return <Navigate to={auth.recoveryReady ? '/reset-password' : '/login?next=%2Faccount'} replace />;
  return children || <ProfileView key={auth.user.id} auth={auth} />;
}

export function AccountPage() {
  const location = useLocation();
  if (location.state?.accountDeleted === true) {
    return <Panel title="Account deleted" bottom={<BackHome />}>
      <Notice kind="success">Your C Basecamp account was deleted. Public lessons are still available.</Notice>
    </Panel>;
  }
  return <ProtectedAccount />;
}
