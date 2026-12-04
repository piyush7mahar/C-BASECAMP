import { useEffect, useState } from 'react';
import '../styles/profile-motion.css';

const HOME_MOTION_KEY = 'ckb-home-motion-paused';
const PIPS = [0, 1, 2, 3, 4];

function readMotionPreference() {
  try { return window.localStorage.getItem(HOME_MOTION_KEY) === 'true'; }
  catch { return false; }
}

// Home writes this same preference before navigating away. A storage listener
// also handles live changes made in a second tab without any global timers.
export function useProfileMotionPaused() {
  const [paused, setPaused] = useState(readMotionPreference);
  useEffect(() => {
    const sync = (event) => {
      if (event.key === HOME_MOTION_KEY || event.key === null) setPaused(readMotionPreference());
    };
    const syncLocal = (event) => setPaused(event.detail === true);
    window.addEventListener('storage', sync);
    window.addEventListener('ckb-motion-preference-change', syncLocal);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('ckb-motion-preference-change', syncLocal);
    };
  }, []);
  return paused;
}

function Pips({ active = true }) {
  return <span aria-hidden="true" className="profile-pips" data-active={active ? '' : undefined}>
    {PIPS.map((index) => <i key={index} style={{ '--pip': index }} />)}
  </span>;
}

export function PixelLoader({ label = 'Loading your profile…' }) {
  const paused = useProfileMotionPaused();
  return <div className="profile-loader" role="status" data-profile-motion-paused={paused ? '' : undefined}>
    <Pips />
    <span>{label}</span>
  </div>;
}

export function ProfileSaveButton({ busy, disabled }) {
  const paused = useProfileMotionPaused();
  return <div className="profile-save-control" data-profile-motion-paused={paused ? '' : undefined}>
    <button className="profile-save-button" type="submit" disabled={busy || disabled} aria-busy={busy || undefined}>
      <Pips active={Boolean(busy)} />
      <span>{busy ? 'Saving…' : 'Save changes'}</span>
    </button>
    <span className="profile-screen-reader" role="status">{busy ? 'Saving profile…' : ''}</span>
  </div>;
}

const CHECK_PIXELS = [[2, 8], [4, 10], [6, 12], [8, 10], [10, 8], [12, 6], [14, 4]];

function FeedbackIcon({ kind }) {
  return (
    <svg className="profile-feedback__icon" width="20" height="20" viewBox="0 0 18 18"
      shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {kind === 'success' ? (
        CHECK_PIXELS.map(([x, y], index) => <rect key={x} className="profile-check-pixel"
          x={x} y={y} width="2" height="2" style={{ '--pixel': index }} fill="currentColor" />)
      ) : kind === 'pending' ? (
        <path fill="currentColor" fillRule="evenodd" d="M1 3h16v12H1zm2 3v7h12V6h-2v2h-2v2H7V8H5V6zm2-1v1h2v2h4V6h2V5z" />
      ) : kind === 'error' || kind === 'partial' ? (
        <path fill="currentColor" d="M7 2h4v9H7zm0 11h4v3H7z" />
      ) : (
        <path fill="currentColor" d="M8 2h2v2H8zm0 5h2v6h2v2H6v-2h2z" />
      )}
    </svg>
  );
}

export function ProfileFeedback({ feedback }) {
  const paused = useProfileMotionPaused();
  const isAlert = feedback?.kind === 'error' || feedback?.kind === 'partial';
  const notice = feedback ? (
    <div className={`profile-feedback profile-feedback--${feedback.kind}`}>
      <FeedbackIcon kind={feedback.kind} />
      <div className="profile-feedback__body">
        {feedback.title && <strong>{feedback.title}</strong>}
        {feedback.message && <p>{feedback.message}</p>}
        {feedback.detail && <p className="profile-feedback__detail">{feedback.detail}</p>}
      </div>
    </div>
  ) : null;
  return <div className="profile-feedback-mount" data-profile-motion-paused={paused ? '' : undefined}>
    <div role="status" aria-atomic="true">{isAlert ? null : notice}</div>
    <div role="alert" aria-atomic="true">{isAlert ? notice : null}</div>
  </div>;
}

export function ProfileMonal() {
  const paused = useProfileMotionPaused();
  return (
    <svg className="profile-monal" width="116" height="64" viewBox="0 0 58 32"
      shapeRendering="crispEdges" aria-hidden="true" focusable="false" data-profile-motion-paused={paused ? '' : undefined}>
      <path fill="#100e1e" d="M1 26h55v4H1z" />
      <path fill="#594871" d="M3 25h47v1h5v2H3z" />
      <path fill="#9380b8" d="M7 25h7v1H7zm35 0h8v1h-8zM18 27h10v1H18z" />
      <g transform="translate(7 0)">
        <g className="profile-monal__stride">
          <g className="profile-monal__bird">
            <path fill="#131325" d="M3 18h4v-2h5v-2h5v-2h5v-2h9v3h3v6h-4v3H16v2H7v-2H3z" />
            <path fill="#5965bb" d="M5 18h5v-2h6v4h-4v2H7v-1H5z" />
            <path fill="#9ba8e9" d="M7 19h3v-1h5v1h-5v2H7z" />
            <path fill="#714da0" d="M16 14h7v-2h7v3h2v3h-3v3H17v-1h-4v-3h3z" />
            <path fill="#d19563" d="M16 15h8v-2h4v4h-3v3h-8v-1h-3v-2h2z" />
            <path fill="#eac49a" d="M17 15h7v-1h3v1h-3v2h-7z" />
            <path fill="#5a9b9f" d="M26 11h4v1h2v4h-2v2h-4v-2h-2v-2h2z" />
            <path fill="#a7e0c3" d="M29 11h2v3h-3v2h-2v-2h1v-2h2z" />
            <g className="profile-monal__head">
              <path fill="#131325" d="M24 5h3V2h3v2h3v3h3v2h-2v3h-7v-1h-3z" />
              <path fill="#75cbb6" d="M25 6h3V3h1v3h3v2h1v3h-5v-1h-3z" />
              <path fill="#d3eccb" d="M28 3h1v2h-1zm1 3h3v1h-3z" />
              <path fill="#f0c889" d="M33 8h3v1h-3z" />
              <path fill="#18142c" d="M30 7h1v1h-1z" />
            </g>
            <path className="profile-monal__foot-a" fill="#d9a485" d="M18 21h2v3h3v1h-5z" />
            <path className="profile-monal__foot-b" fill="#edbd96" d="M24 21h2v3h3v1h-5z" />
          </g>
        </g>
      </g>
    </svg>
  );
}
