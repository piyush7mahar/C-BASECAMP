import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CommunityIdentity from './CommunityIdentity.jsx';
import { communityRpc, formatUsername, normalizeUsername, profilePath } from '../utils/community.js';
import '../styles/community-follow.css';

const PAGE_SIZE = 12;
const MAX_OFFSET = 1000;
const unavailable = 'Follow information is unavailable right now.';
const parseCount = (value) => typeof value === 'number'
  || (typeof value === 'string' && /^(0|[1-9][0-9]*)$/.test(value)) ? Number(value) : NaN;

function readState(payload, requireCounts) {
  const row = Array.isArray(payload) ? payload[0] : payload;
  if (!row || typeof row.viewer_follows !== 'boolean' || typeof row.viewer_requested !== 'boolean'
      || typeof row.follows_you !== 'boolean' || typeof row.approval_required !== 'boolean'
      || typeof row.blocked !== 'boolean' || (row.viewer_follows && row.viewer_requested)) throw new Error(unavailable);
  const followers = parseCount(row.followers);
  const following = parseCount(row.following);
  if (requireCounts && (!Number.isSafeInteger(followers) || followers < 0
      || !Number.isSafeInteger(following) || following < 0)) throw new Error(unavailable);
  return {
    followers, following, viewerFollows: row.viewer_follows, viewerRequested: row.viewer_requested,
    followsYou: row.follows_you, approvalRequired: row.approval_required, blocked: row.blocked,
  };
}

function Counter({ count, name, active, controls, onClick }) {
  const label = name === 'followers' ? (count === 1 ? 'Follower' : 'Followers') : 'Following';
  return (
    <button type="button" className="community-follow__counter"
      aria-expanded={active} aria-controls={controls} onClick={onClick}>
      <strong>{count.toLocaleString()}</strong> {label}
    </button>
  );
}

function FollowList({ username, direction, viewer, identity, id, onFollowChange }) {
  const [request, setRequest] = useState({ offset: 0, attempt: 0 });
  const [state, setState] = useState({ rows: [], more: false, error: '', request: null });
  const busy = state.request !== request;
  const heading = direction === 'followers' ? 'Followers' : 'Following';

  useEffect(() => {
    let active = true;
    communityRpc('community_follow_list', {
      p_username: username, p_direction: direction, p_limit: PAGE_SIZE, p_offset: request.offset,
    }).then((data) => {
      if (!active) return;
      if (!Array.isArray(data)) throw new Error(unavailable);
      const raw = data.slice(0, PAGE_SIZE);
      const newRows = raw.filter((row) => normalizeUsername(row?.username));
      setState((previous) => {
        const merged = new Map((request.offset ? previous.rows : []).map((row) => [row.username, row]));
        for (const row of newRows) merged.set(row.username, row);
        return { rows: [...merged.values()], more: raw.length === PAGE_SIZE && request.offset + PAGE_SIZE <= MAX_OFFSET,
          error: '', request };
      });
    }).catch(() => {
      if (active) setState((previous) => ({ ...previous, error: 'Could not load this list.', request }));
    });
    return () => { active = false; };
  }, [username, direction, request]);

  return (
    <div id={id} className="community-follow__list-panel" role="region" aria-labelledby={id + '-heading'}>
      <h2 id={id + '-heading'}>{heading}</h2>
      {state.rows.length > 0 && (
        <ul className="community-follow__list">
          {state.rows.map((profile) => (
            <li key={profile.username} className="community-follow__list-entry">
              <div>
                <CommunityIdentity profile={profile} compact />
                <Link to={profilePath(profile.username)} className="community-follow__profile-link"
                  aria-label={`Visit ${formatUsername(profile.username)}’s profile`}>Visit profile</Link>
              </div>
              {viewer && identity.username && identity.username !== profile.username && (
                <CommunityFollow compact username={profile.username} viewer={viewer} identity={identity} ready
                  initialState={profile} onChange={onFollowChange} />
              )}
            </li>
          ))}
        </ul>
      )}
      {busy && <p className="community-help" role="status">Loading {direction}…</p>}
      {!busy && !state.error && !state.rows.length && (
        <p className="community-help">
          {direction === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
        </p>
      )}
      {!busy && state.error && (
        <div className="community-follow__error">
          <p className="community-help" role="alert">{state.error}</p>
          <button type="button" className="community-button community-button--secondary"
            onClick={() => setRequest((value) => ({ ...value, attempt: value.attempt + 1 }))}>Try again</button>
        </div>
      )}
      {!busy && !state.error && state.more && (
        <button type="button" className="community-button community-button--secondary"
          onClick={() => setRequest((value) => ({ offset: value.offset + PAGE_SIZE, attempt: 0 }))}>Load more</button>
      )}
    </div>
  );
}

/** Mount keyed to the target and viewer when either changes. Compact mode uses a batched projection. */
export default function CommunityFollow({
  username, viewer, identity, ready, compact = false, initialState, actions, onChange,
}) {
  const listId = useId();
  const [snapshot, setSnapshot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [revision, setRevision] = useState(0);
  const [direction, setDirection] = useState('');
  const [listVersion, setListVersion] = useState(0);
  const operation = useRef(false);
  const mounted = useRef(false);
  const mine = Boolean(viewer && identity.username === username);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    if (compact) {
      if (!initialState) {
        setSnapshot(null);
        setError(unavailable);
      } else {
        try { setSnapshot(readState(initialState, false)); setError(''); }
        catch { setSnapshot(null); setError(unavailable); }
      }
      return undefined;
    }
    let active = true;
    communityRpc('community_follow_state', { p_username: username }).then((data) => readState(data, true)).then(
      (state) => { if (active) { setSnapshot(state); setError(''); } },
      () => { if (active) setError(unavailable); }
    );
    return () => { active = false; };
  }, [ready, compact, initialState, revision, username]);

  async function toggle() {
    if (operation.current || !viewer || !identity.username || mine || !snapshot || snapshot.blocked) return;
    operation.current = true;
    setBusy(true);
    setError('');
    setAnnouncement('');
    try {
      const updated = readState(await communityRpc('community_set_follow', {
        p_username: username, p_follow: !snapshot.viewerFollows && !snapshot.viewerRequested,
      }), !compact);
      if (!mounted.current) return;
      setSnapshot(updated);
      if (!compact && updated.viewerFollows !== snapshot.viewerFollows) setListVersion((value) => value + 1);
      setAnnouncement(updated.viewerFollows ? `Following ${formatUsername(username)}.`
        : updated.viewerRequested ? `Follow request sent to ${formatUsername(username)}.`
        : snapshot.viewerRequested ? 'Follow request canceled.' : `Unfollowed ${formatUsername(username)}.`);
      onChange?.(updated);
    } catch (failure) {
      if (mounted.current) setError(failure instanceof Error ? failure.message : 'Could not update your follow.');
    } finally {
      operation.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  if (!ready || (compact && mine)) return actions || null;
  const label = snapshot?.viewerFollows ? 'Unfollow' : snapshot?.viewerRequested ? 'Cancel request'
    : snapshot?.approvalRequired ? 'Request follow' : 'Follow';
  const canAct = snapshot && !snapshot.blocked && viewer && !identity.loading && !identity.error && !mine;

  return (
    <section className={`community-follow${compact ? ' community-follow--compact' : ''}`}
      aria-label={compact ? `Follow actions for ${formatUsername(username)}` : 'Follow profile'}>
      {snapshot && !compact && (
        <div className="community-follow__counts">
          {['followers', 'following'].map((name) => (
            <Counter key={name} count={snapshot[name]} name={name} active={direction === name}
              controls={direction === name ? listId : undefined}
              onClick={() => setDirection((current) => current === name ? '' : name)} />
          ))}
        </div>
      )}
      <div className="community-follow__actions">
        {snapshot?.followsYou && <span className="community-follow__status">Follows you</span>}
        {snapshot?.viewerFollows && <span className="community-follow__status">Following</span>}
        {snapshot?.viewerRequested && <span className="community-follow__status">Requested</span>}
        {snapshot && !viewer && !compact && (
          <Link className="community-button community-button--secondary"
            to={'/login?next=' + encodeURIComponent(profilePath(username))}>Log in to follow</Link>
        )}
        {canAct && (identity.username ? (
          <button className={`community-button${snapshot.viewerFollows || snapshot.viewerRequested ? ' community-button--secondary' : ''}`}
            type="button" disabled={busy} aria-busy={busy || undefined}
            aria-label={compact ? `${label} ${formatUsername(username)}` : undefined}
            onClick={() => { void toggle(); }}>{label}</button>
        ) : !compact ? (
          <Link className="community-button community-button--secondary" to="/community">Choose a username to follow</Link>
        ) : null)}
        {actions}
      </div>
      {!snapshot && !error && !compact && <p className="community-help" role="status">Loading followers…</p>}
      <span className="profile-screen-reader" role="status">{announcement}</span>
      {error && (
        <div className="community-follow__error">
          <p className="community-help" role="alert">{error}</p>
          {!snapshot && !compact && <button className="community-button community-button--secondary" type="button"
            onClick={() => { setError(''); setRevision((value) => value + 1); }}>Retry follows</button>}
        </div>
      )}
      {!compact && direction && (
        <FollowList key={direction + ':' + listVersion} id={listId} username={username}
          direction={direction} viewer={viewer} identity={identity}
          onFollowChange={mine ? () => {
            setRevision((value) => value + 1);
            if (direction === 'following') setListVersion((value) => value + 1);
          } : undefined} />
      )}
    </section>
  );
}
