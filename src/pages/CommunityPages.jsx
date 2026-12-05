import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import CommunityIdentity from '../components/CommunityIdentity.jsx';
import CommunityFollow from '../components/CommunityFollow.jsx';
import CommunityReport from '../components/CommunityReport.jsx';
import { communityRpc, formatUsername, normalizeUsername, profilePath, useMyUsername } from '../utils/community.js';
import '../styles/community-directory.css';

const UsernameContext = createContext('');
const MAX_DIRECTORY_QUERY = 80;
const MIN_DIRECTORY_QUERY = 2;
const SEARCH_DELAY = 250;
const rpcError = (error, fallback) => error instanceof Error && error.message ? error.message : fallback;
const loginFor = (destination) => `/login?next=${encodeURIComponent(destination)}`;
const messageFor = (username) => `/messages?to=${encodeURIComponent(username)}`;

function CommunityFrame({ title, description, children, actions, narrow = false }) {
  const headingId = useId();
  return (
    <div className={`community-view${narrow ? ' community-view--narrow' : ''}`}>
      <section className="community-panel" aria-labelledby={headingId}>
        <header className="community-head">
          <div className="community-title-group">
            <p className="community-kicker"><span aria-hidden="true" /> C Basecamp Community</p>
            <h1 className="community-heading" id={headingId}>{title}</h1>
            {description && <p className="community-lead">{description}</p>}
          </div>
          {actions && <div className="community-actions">{actions}</div>}
        </header>
        {children}
      </section>
    </div>
  );
}

function CommunityNotice({ children, kind = 'info' }) {
  return <p className={`community-notice community-notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</p>;
}

function Retry({ onClick }) {
  return <button type="button" className="community-button community-button--secondary" onClick={onClick}>Try again</button>;
}

function ReadOnlyFallback() {
  return (
    <div className="community-feedback">
      <CommunityNotice>Community is unavailable on this copy of C Basecamp. The C lessons are still open.</CommunityNotice>
      <Link className="community-button community-button--secondary" to="/explore">Browse C lessons</Link>
    </div>
  );
}

function ClaimUsername({ refresh }) {
  const usernameId = useId();
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const locked = useRef(false);
  const normalized = normalizeUsername(input);

  async function submit(event) {
    event.preventDefault();
    if (locked.current || claimed) return;

    if (!normalized) {
      setMessage('Use 3–24 letters, digits or underscores. Start and end with a letter or digit.');
      return;
    }

    locked.current = true;
    setPending(true);
    setMessage('');
    try {
      await communityRpc('community_claim_username', { p_username: normalized });
      setClaimed(true);
      await refresh();
    } catch (error) {
      setMessage(rpcError(error, 'Could not claim that username. Please try again.'));
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  return (
    <CommunityFrame
      title="Choose your C Basecamp username"
      description="This is how other learners will find you. Your public username is separate from your display name."
      narrow
    >
      <form className="community-form" onSubmit={submit} noValidate>
        <label htmlFor={usernameId}>Username</label>
        <div className="community-username-control">
          <span aria-hidden="true">@</span>
          <input
            id={usernameId} name="username" type="text" value={input} maxLength={24}
            onChange={(event) => { setInput(event.target.value); setMessage(''); }}
            inputMode="text" autoComplete="off" autoCapitalize="none" spellCheck={false}
            disabled={pending || claimed} aria-invalid={message && !claimed ? true : undefined}
            aria-describedby={`${usernameId}-rules ${usernameId}-preview${message ? ` ${usernameId}-error` : ''}`}
          />
        </div>
        <p className="community-help" id={`${usernameId}-rules`}>
          Use 3–24 letters, digits or underscores, with no spaces. Start and end with a letter or digit.
          You can change your username later in Account settings.
        </p>
        <p className="community-preview" id={`${usernameId}-preview`} aria-live="polite">
          You’ll appear as <strong>{normalized ? formatUsername(normalized) : '…'}</strong>
        </p>
        {message && <p className="community-notice community-notice--error" id={`${usernameId}-error`} role="alert">{message}</p>}
        {claimed ? (
          <div className="community-feedback">
            <CommunityNotice>Your username was saved. If Community does not open, refresh your community identity.</CommunityNotice>
            <Retry onClick={refresh} />
          </div>
        ) : (
          <button type="submit" className="community-button" disabled={pending}>{pending ? 'Claiming…' : 'Continue'}</button>
        )}
      </form>
    </CommunityFrame>
  );
}

export function UsernameGate({ children }) {
  const auth = useAuth();
  const identity = useMyUsername();
  if (!auth.configured || auth.status === 'unavailable' || !auth.user) return children;
  if (identity.loading) {
    return <CommunityFrame title="Community" narrow><CommunityNotice>Checking your username…</CommunityNotice></CommunityFrame>;
  }
  if (identity.error) {
    return (
      <CommunityFrame title="Community" narrow>
        <div className="community-feedback">
          <CommunityNotice kind="error">Could not check your community username.</CommunityNotice>
          <Retry onClick={identity.refresh} />
        </div>
      </CommunityFrame>
    );
  }
  if (!identity.username) return <ClaimUsername refresh={identity.refresh} />;
  return <UsernameContext.Provider value={identity.username}>{children}</UsernameContext.Provider>;
}

function DirectoryCard({ profile, myUsername, followState }) {
  const username = normalizeUsername(profile?.username);
  if (!username) return null;
  return (
    <li className="community-result">
      <div className="community-result-identity">
        <CommunityIdentity profile={profile} compact />
        {profile.role === 'owner' && <p className="community-creator-note">Creator of C Basecamp</p>}
      </div>
      <div className="community-actions">
        <Link className="community-button community-button--secondary" to={profilePath(username)}>View profile</Link>
        {myUsername && username !== myUsername && <Link className="community-button" to={messageFor(username)}>Message</Link>}
        {myUsername && username !== myUsername && followState && (
          <CommunityFollow username={username} viewer identity={{ username: myUsername }} ready compact
            initialState={followState} />
        )}
      </div>
    </li>
  );
}

function DirectorySearch() {
  const location = useLocation();
  const navigate = useNavigate();
  const myUsername = useContext(UsernameContext);
  const fromUrl = (new URLSearchParams(location.search).get('q') || '').slice(0, MAX_DIRECTORY_QUERY);
  const [input, setInput] = useState(fromUrl);
  const [retry, setRetry] = useState(0);
  const [results, setResults] = useState({ query: '', rows: [], error: '', ready: false });
  const [follow, setFollow] = useState(null);
  const [retryFollow, setRetryFollow] = useState(0);
  const activeInput = input.trim();
  const query = fromUrl.trim();
  const queryLength = [...query.replace(/^@/, '')].length;
  const searchable = queryLength >= MIN_DIRECTORY_QUERY;
  const ready = searchable && results.query === query && results.ready;
  const searchId = useId();

  useEffect(() => setInput(fromUrl), [fromUrl]);

  useEffect(() => {
    if (activeInput === query) return undefined;
    const timer = window.setTimeout(() => {
      navigate({ pathname: '/community', search: activeInput ? `?q=${encodeURIComponent(activeInput)}` : '' }, { replace: true });
    }, SEARCH_DELAY);
    return () => window.clearTimeout(timer);
  }, [activeInput, query, navigate]);

  useEffect(() => {
    if (!searchable) return undefined;
    let stale = false;
    setResults({ query, rows: [], error: '', ready: false });
    communityRpc('community_search', { p_query: query }).then((data) => {
      if (stale) return;
      const rows = Array.isArray(data)
        ? data.filter((profile) => Boolean(normalizeUsername(profile?.username))).slice(0, 20)
        : [];
      setResults({ query, rows, error: '', ready: true });
    }).catch((error) => {
      if (!stale) {
        setResults({ query, rows: [], error: rpcError(error, 'Learner search is unavailable right now.'), ready: true });
      }
    });
    return () => { stale = true; };
  }, [query, retry, searchable]);

  useEffect(() => {
    if (!ready || results.error || !myUsername) return undefined;
    const usernames = [...new Set(results.rows.map((row) => normalizeUsername(row.username)))].filter((name) => name && name !== myUsername);
    if (!usernames.length) return undefined;
    const asked = new Set(usernames);
    let stale = false;
    communityRpc('community_follow_states', { p_usernames: usernames }).then((rows) => {
      if (stale) return;
      if (!Array.isArray(rows)) throw new Error('Invalid follow status.');
      const byUsername = new Map(rows
        .map((row) => [normalizeUsername(row?.username), row])
        .filter(([name]) => asked.has(name)));
      setFollow({ results, byUsername, error: false, attempt: retryFollow });
    }).catch(() => {
      if (!stale) setFollow({ results, byUsername: null, error: true, attempt: retryFollow });
    });
    return () => { stale = true; };
  }, [results, ready, myUsername, retryFollow]);

  const currentFollow = follow?.results === results && follow.attempt === retryFollow ? follow : null;

  function submit(event) {
    event.preventDefault();
    if (activeInput === query) {
      if (searchable) setRetry((value) => value + 1);
      return;
    }
    navigate({ pathname: '/community', search: activeInput ? `?q=${encodeURIComponent(activeInput)}` : '' }, { replace: true });
  }

  return (
    <>
      <form className="community-form community-search" role="search" aria-label="Find learners" onSubmit={submit}>
        <label htmlFor={searchId}>Username or display name</label>
        <div className="community-search-row">
          <input id={searchId} name="q" type="search" value={input} maxLength={MAX_DIRECTORY_QUERY}
            onChange={(event) => setInput(event.target.value)}
            autoComplete="off" autoCapitalize="none" spellCheck={false}
            placeholder="Search username or display name…" aria-describedby={`${searchId}-help`} />
          <button type="submit" className="community-button">Search</button>
        </div>
        <p className="community-help" id={`${searchId}-help`}>Enter at least two characters. You can search with or without the @.</p>
      </form>
      {searchable && !ready && <CommunityNotice>Looking for learners…</CommunityNotice>}
      {ready && results.error && (
        <div className="community-feedback">
          <CommunityNotice kind="error">{results.error}</CommunityNotice>
          <Retry onClick={() => setRetry((value) => value + 1)} />
        </div>
      )}
      {ready && !results.error && (
        results.rows.length ? (
          <>
            <p className="community-result-count" role="status">
              {results.rows.length === 20 ? 'Showing the first 20 results' : `${results.rows.length} ${results.rows.length === 1 ? 'learner' : 'learners'} found`}
            </p>
            {!currentFollow && myUsername && results.rows.some((profile) => normalizeUsername(profile.username) !== myUsername)
              && <CommunityNotice>Checking follow status…</CommunityNotice>}
            {currentFollow?.error && (
              <div className="community-feedback">
                <CommunityNotice kind="error">Could not check follow status for these learners.</CommunityNotice>
                <Retry onClick={() => setRetryFollow((value) => value + 1)} />
              </div>
            )}
            <ul className="community-results" aria-label="Learner search results">
              {results.rows.map((profile) => <DirectoryCard key={profile.username} profile={profile} myUsername={myUsername}
                followState={currentFollow?.byUsername?.get(normalizeUsername(profile.username))} />)}
            </ul>
          </>
        ) : <CommunityNotice>No learners matched. Try another username or display name.</CommunityNotice>
      )}
    </>
  );
}

function Directory() {
  const auth = useAuth();
  const location = useLocation();
  const canSearch = auth.configured && auth.status === 'ready' && Boolean(auth.user);
  return (
    <CommunityFrame
      title="Find Learners"
      description="Look up a C Basecamp learner by their public username or display name."
      actions={<Link to="/messages" className="community-button community-button--secondary">Messages</Link>}
    >
      {!auth.configured || auth.status === 'unavailable' ? <ReadOnlyFallback /> : auth.status === 'loading' ? (
        <CommunityNotice>Loading Community…</CommunityNotice>
      ) : !canSearch ? (
        <div className="community-feedback">
          <CommunityNotice>Log in to search the learner directory. You can still open a public profile from a shared link.</CommunityNotice>
          <Link to={loginFor(location.pathname + location.search)} className="community-button">Log in</Link>
        </div>
      ) : <DirectorySearch />}
    </CommunityFrame>
  );
}

export function CommunityPage() {
  return <UsernameGate><Directory /></UsernameGate>;
}

function usePublicProfile(username, enabled, retry) {
  const [result, setResult] = useState({ username: '', status: 'loading', profile: null });
  useEffect(() => {
    if (!enabled) return undefined;
    let stale = false;
    setResult({ username, status: 'loading', profile: null });
    communityRpc('community_profile', { p_username: username }).then((data) => {
      if (stale) return;
      const record = Array.isArray(data) ? data[0] : data;
      const profile = normalizeUsername(record?.username) ? record : null;
      setResult({ username, profile, status: profile ? 'ready' : 'missing' });
    }).catch((error) => {
      if (!stale) {
        setResult({ username, status: 'error', profile: null, error: rpcError(error, 'Could not open this public profile.') });
      }
    });
    return () => { stale = true; };
  }, [username, enabled, retry]);
  return result.username === username ? result : { username, status: 'loading', profile: null };
}

function PublicProfileReport({ username }) {
  const panelId = useId();
  const trigger = useRef(null);
  const panel = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) panel.current?.querySelector('select')?.focus();
  }, [isOpen]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div className="community-follow-report">
      <button ref={trigger} className="community-button community-button--secondary" type="button"
        aria-expanded={isOpen} aria-controls={isOpen ? panelId : undefined}
        onClick={() => {
          if (isOpen) close();
          else { setSubmitted(false); setOpen(true); }
        }}>Report user</button>
      {submitted && <p className="community-help" role="status">Report submitted privately.</p>}
      {isOpen && <div id={panelId} ref={panel}>
        <CommunityReport username={username} onClose={close} onReported={() => { setSubmitted(true); close(); }} />
      </div>}
    </div>
  );
}

function PublicProfile({ username }) {
  const auth = useAuth();
  const identity = useMyUsername();
  const [retry, setRetry] = useState(0);
  const available = auth.configured && auth.status !== 'unavailable';
  const response = usePublicProfile(username, available, retry);
  const showMessage = auth.status === 'ready' && (!auth.user || (!identity.loading && !identity.error && identity.username !== username));
  const showReport = auth.status === 'ready' && auth.user && !identity.loading && !identity.error
    && identity.username && identity.username !== username;
  const target = messageFor(username);
  const location = useLocation();
  if (response.status === 'ready' && normalizeUsername(response.profile.username) !== username) {
    return <Navigate replace to={{ pathname: profilePath(response.profile.username), search: location.search, hash: location.hash }} />;
  }
  return (
    <CommunityFrame
      title="Learner profile"
      actions={<Link to="/community" className="community-button community-button--secondary">Find learners</Link>}
      narrow
    >
      {!available ? <ReadOnlyFallback /> : response.status === 'loading' ? (
        <CommunityNotice>Loading profile…</CommunityNotice>
      ) : response.status === 'error' ? (
        <div className="community-feedback">
          <CommunityNotice kind="error">{response.error}</CommunityNotice>
          <Retry onClick={() => setRetry((value) => value + 1)} />
        </div>
      ) : response.status === 'missing' ? (
        <CommunityNotice>No public profile exists for {formatUsername(username)}.</CommunityNotice>
      ) : (
        <div className="community-profile">
          <CommunityIdentity profile={response.profile} />
          {response.profile.role === 'owner' && <p className="community-creator-note">Creator of C Basecamp</p>}
          <CommunityFollow key={JSON.stringify([username, auth.user?.id ?? null])} username={username}
            viewer={Boolean(auth.user)} identity={identity} ready={auth.status === 'ready'}
            actions={showMessage && <Link to={auth.user ? target : loginFor(target)} className="community-button">Message</Link>} />
          {showReport && <PublicProfileReport key={'report:' + JSON.stringify([username, auth.user.id])} username={username} />}
        </div>
      )}
    </CommunityFrame>
  );
}

export function PublicProfilePage() {
  const params = useParams();
  const location = useLocation();
  const username = normalizeUsername(params.username);
  if (!username) {
    return (
      <CommunityFrame title="Profile not found" narrow>
        <div className="community-feedback">
          <CommunityNotice>This username is not valid.</CommunityNotice>
          <Link to="/community" className="community-button community-button--secondary">Find learners</Link>
        </div>
      </CommunityFrame>
    );
  }
  const canonicalPath = profilePath(username);
  if (location.pathname !== canonicalPath) {
    return <Navigate replace to={{ pathname: canonicalPath, search: location.search, hash: location.hash }} />;
  }
  return <PublicProfile username={username} />;
}
