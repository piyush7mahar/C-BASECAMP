import { COMMUNITY_PRIVACY_PATH } from '../data/legalPages.js';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import ProfileAvatar from './ProfileAvatar.jsx';
import { ChaukhambaArt } from './ProfileOwnerBadge.jsx';
import { useProfileMotionPaused } from './ProfileMotion.jsx';
import { NotificationInbox, compactUnread, unreadDescription, useUnreadNotificationCount } from './NotificationCenter.jsx';
import './header-auth.css';

function AccountControl({ user, profile, signOut }) {
  const isOwner = profile?.role === 'owner';
  const motionPaused = useProfileMotionPaused();
  const ownerTooltipId = useId();
  const ownerDescriptionId = useId();
  const unreadDescriptionId = useId();
  const notificationTitleId = useId();
  const [dismissedOwnerTooltip, setDismissedOwnerTooltip] = useState(false);
  const [mode, setMode] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const notificationEntry = useRef(null);
  const notificationHeading = useRef(null);
  const lastMode = useRef('');
  const signingOut = useRef(false);
  const alive = useRef(false);
  const count = useUnreadNotificationCount();
  const location = useLocation();
  const navigate = useNavigate();
  const open = Boolean(mode);
  const described = [
    isOwner ? ownerDescriptionId : '',
    isOwner ? ownerTooltipId : '',
    count > 0 ? unreadDescriptionId : '',
  ].filter(Boolean).join(' ') || undefined;

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  useEffect(() => {
    setMode('');
    setFailed(false);
  }, [location.key]);
  useEffect(() => {
    if (mode === 'notifications') notificationHeading.current?.focus();
    if (mode === 'account' && lastMode.current === 'notifications') notificationEntry.current?.focus();
    lastMode.current = mode;
  }, [mode]);
  useEffect(() => {
    if (!open) return undefined;
    const dismissOutside = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setMode('');
    };
    const dismissEscape = (event) => {
      if (event.key !== 'Escape' || !wrapperRef.current?.contains(event.target)) return;
      event.preventDefault();
      setMode('');
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', dismissOutside, true);
    document.addEventListener('focusin', dismissOutside, true);
    document.addEventListener('keydown', dismissEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside, true);
      document.removeEventListener('focusin', dismissOutside, true);
      document.removeEventListener('keydown', dismissEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!isOwner) return undefined;
    const dismissOwnerTooltip = (event) => {
      if (event.key === 'Escape') setDismissedOwnerTooltip(true);
    };
    document.addEventListener('keydown', dismissOwnerTooltip);
    return () => document.removeEventListener('keydown', dismissOwnerTooltip);
  }, [isOwner]);

  const logOut = async () => {
    if (signingOut.current) return;
    signingOut.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const result = await signOut();
      if (result?.error) { if (alive.current) setFailed(true); return; }
      if (alive.current) setMode('');
      navigate('/', { replace: true });
    } catch {
      if (alive.current) setFailed(true);
    } finally {
      signingOut.current = false;
      if (alive.current) setBusy(false);
    }
  };

  return (
    <div className="header-auth header-auth--signed-in" ref={wrapperRef}
      data-owner-tooltip-dismissed={dismissedOwnerTooltip ? '' : undefined}
      data-profile-motion-paused={motionPaused ? '' : undefined}>
      <button ref={buttonRef} type="button" className="header-auth__trigger"
        aria-label="Account" aria-expanded={open} aria-controls={open ? 'header-account-panel' : undefined}
        aria-describedby={described}
        onFocus={() => setDismissedOwnerTooltip(false)}
        onMouseEnter={() => setDismissedOwnerTooltip(false)}
        onClick={(event) => {
          setFailed(false);
          if (event.target.closest?.('.header-auth__notice-shortcut')) {
            setMode((current) => current === 'notifications' ? '' : 'notifications');
          } else {
            setMode((current) => current ? '' : 'account');
          }
        }}>
        {isOwner && <span className="header-auth__owner-badge" aria-hidden="true"><ChaukhambaArt compact /></span>}
        <ProfileAvatar compact profile={profile} user={user} />
        <span className="header-auth__label">Account</span>
        {count > 0 && <span className="header-auth__notice-shortcut" aria-hidden="true">{compactUnread(count)}</span>}
      </button>
      {count > 0 && <span id={unreadDescriptionId} hidden>{unreadDescription(count)}</span>}
      {isOwner && <>
        <span id={ownerDescriptionId} hidden>C Basecamp Owner, Chaukhamba badge.</span>
        <span className="header-auth__owner-tooltip" id={ownerTooltipId} role="tooltip">Creator of C Basecamp</span>
      </>}
      {mode === 'account' && (
        <div id="header-account-panel" className="header-auth__panel" aria-label="Account actions">
          <Link to="/account" onClick={() => setMode('')}>My Profile</Link>
          <Link to="/account?edit=1" onClick={() => setMode('')}>Edit Profile</Link>
          <Link to="/community" onClick={() => setMode('')}>Find Learners</Link>
          <Link to="/messages" onClick={() => setMode('')}>Messages</Link>
          <button ref={notificationEntry} type="button" onClick={() => setMode('notifications')}
            aria-label={count > 0 ? 'Notifications, ' + unreadDescription(count) : 'Notifications'}>
            Notifications{count > 0 && <span className="header-auth__notification-count" aria-hidden="true">{compactUnread(count)}</span>}
          </button>
          <Link to={COMMUNITY_PRIVACY_PATH} onClick={() => setMode('')}>Privacy</Link>
          <button type="button" onClick={logOut} disabled={busy}>{busy ? 'Logging out…' : 'Log out'}</button>
          {failed && <p role="alert">Couldn’t log out. Try again.</p>}
        </div>
      )}
      {mode === 'notifications' && (
        <section id="header-account-panel" className="header-auth__panel header-auth__notification-panel"
          aria-labelledby={notificationTitleId}>
          <div className="header-auth__notification-heading">
            <h2 ref={notificationHeading} id={notificationTitleId} tabIndex={-1}>Notifications</h2>
            <button className="notice-inbox__button" type="button" onClick={() => setMode('account')}>Back to Account</button>
          </div>
          <NotificationInbox compact />
          <Link className="header-auth__notice-view-all" to="/notifications" onClick={() => setMode('')}>View all notifications</Link>
        </section>
      )}
    </div>
  );
}

export default function HeaderAuth() {
  const { status, user, profile, signOut } = useAuth();
  if (status === 'loading') return <div className="header-auth header-auth--loading" aria-label="Checking account" aria-busy="true" />;
  if (!user) return (
    <div className="header-auth header-auth--guest" aria-label="Account actions">
      <Link to="/login">Log in</Link>
      <Link to="/signup" className="header-auth__signup">Sign up</Link>
    </div>
  );
  return <AccountControl key={user.id} user={user} profile={profile} signOut={signOut} />;
}
