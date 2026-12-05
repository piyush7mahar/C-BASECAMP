import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { COMMUNITY_PRIVACY_PATH } from '../data/legalPages.js';
import { communityRpc, normalizeUsername } from '../utils/community.js';
import { ChaukhambaArt } from './ProfileOwnerBadge.jsx';
import { useProfileMotionPaused } from './ProfileMotion.jsx';
import GlobalNotifications from './GlobalNotifications.jsx';
import { accountIdentityLabel, accountLetter, needsAccountUsername } from './headerAccountIdentity.js';
import useGlobalPopover from './useGlobalPopover.js';
import './header-auth.css';

function AccountControls({ user, profile, profileStatus, signOut }) {
  const isOwner = profile?.role === 'owner';
  const motionPaused = useProfileMotionPaused();
  const panelId = useId();
  const identityId = useId();
  const [username, setUsername] = useState('');
  const [selection, setSelection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const wrapper = useRef(null);
  const signingOut = useRef(false);
  const mounted = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();
  const mode = selection?.key === location.key ? selection.mode : '';
  const accountOpen = mode === 'account';

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    if (profileStatus === 'loading' || (!isOwner && !needsAccountUsername(profile))) return undefined;
    let active = true;
    communityRpc('community_my_username').then((value) => {
      if (active) setUsername(normalizeUsername(value));
    }).catch(() => {});
    return () => { active = false; };
  }, [isOwner, profile, profileStatus]);

  const close = useCallback(() => setSelection(null), []);
  useLayoutEffect(close, [location.key, close]);
  useGlobalPopover(mode, wrapper, close);
  const toggle = (value) => {
    setFailed(false);
    setSelection((previous) => previous?.mode === value && previous.key === location.key
      ? null
      : { mode: value, key: location.key });
  };

  const logOut = async () => {
    if (signingOut.current) return;
    signingOut.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const result = await signOut();
      if (result?.error) { if (mounted.current) setFailed(true); return; }
      if (mounted.current) close();
      navigate('/', { replace: true });
    } catch {
      if (mounted.current) setFailed(true);
    } finally {
      signingOut.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  return (
    <div className="header-auth header-auth--signed-in" ref={wrapper}
      data-profile-motion-paused={motionPaused ? '' : undefined}>
      {isOwner && (
        <span className="header-auth__owner-badge" role="img" aria-label="C Basecamp Owner, Chaukhamba badge"
          title="Creator of C Basecamp"><ChaukhambaArt compact /></span>
      )}
      <GlobalNotifications open={mode === 'notifications'} onToggle={() => toggle('notifications')} onClose={close} />
      <div className="global-control-anchor" data-active={accountOpen ? '' : undefined}>
        <button type="button" className="global-control-trigger header-auth__trigger"
          data-global-control="account" aria-label="Account" aria-expanded={accountOpen}
          aria-controls={accountOpen ? panelId : undefined} onClick={() => toggle('account')}>
          <span aria-hidden="true">{accountLetter(profile, username, user)}</span>
        </button>
        {accountOpen && (
          <section id={panelId} className="global-control-popover header-auth__panel" aria-labelledby={identityId}>
            <header className="header-auth__identity">
              <h2 id={identityId}>{(isOwner && username) || accountIdentityLabel(profile, username, user)}</h2>
              {isOwner ? (
                <span className="header-auth__role header-auth__role--owner"><ChaukhambaArt compact />Owner</span>
              ) : profile?.role === 'learner' ? <span className="header-auth__role">Learner</span> : null}
            </header>
            <Link to="/account" onClick={close}>My Profile</Link>
            <Link to="/account?edit=1" onClick={close}>Edit Profile</Link>
            <Link to="/community" onClick={close}>Find Learners</Link>
            <Link to="/messages" onClick={close}>Messages</Link>
            <Link to="/notifications" onClick={close}>Notifications</Link>
            <Link to={COMMUNITY_PRIVACY_PATH} onClick={close}>Privacy</Link>
            <button className="header-auth__logout" type="button" onClick={logOut}
              disabled={busy}>{busy ? 'Logging out…' : 'Log out'}</button>
            {failed && <p role="alert">Couldn’t log out. Try again.</p>}
          </section>
        )}
      </div>
    </div>
  );
}

export default function HeaderAuth() {
  const { status, user, profile, profileStatus, signOut } = useAuth();
  if (status === 'loading') return <div className="header-auth header-auth--loading" aria-label="Checking account" aria-busy="true" />;
  if (!user) return (
    <div className="header-auth header-auth--guest" aria-label="Account actions">
      <Link to="/login">Log in</Link>
      <Link to="/signup" className="header-auth__signup">Sign up</Link>
    </div>
  );
  return <AccountControls key={user.id} user={user} profile={profile} profileStatus={profileStatus} signOut={signOut} />;
}
