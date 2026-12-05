import { COMMUNITY_PRIVACY_PATH } from '../data/legalPages.js';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { UsernameGate } from './CommunityPages.jsx';
import CommunityIdentity from '../components/CommunityIdentity.jsx';
import CommunityReport from '../components/CommunityReport.jsx';
import { communityRpc, formatUsername, normalizeUsername } from '../utils/community.js';
import '../styles/message-pages.css';

const POLL_MS = 18000;
const PAGE_SIZE = 50;
const MAX_MESSAGE = 2000;
const SEND_COOLDOWN_MS = 900;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const visible = () => document.visibilityState === 'visible';
const list = (data) => Array.isArray(data) ? data : [];
const showError = (error, fallback) => typeof error?.message === 'string' && error.message ? error.message : fallback;
const unread = (row) => Number(row?.unread) > 0;
const targetName = formatUsername;
const chatPath = (id) => '/messages?chat=' + encodeURIComponent(id);

function dateLabel(timestamp, full = false) {
  const date = new Date(timestamp);
  if (!timestamp || Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (date.toDateString() === now.toDateString()) return time;
  if (date.toDateString() === yesterday.toDateString()) return full ? 'Yesterday, ' + time : 'Yesterday';
  const label = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' }) });
  return full ? label + ', ' + time : label;
}

function Moment({ timestamp, full = false }) {
  const label = dateLabel(timestamp, full);
  return label ? <time dateTime={timestamp}>{label}</time> : null;
}

// One outstanding scheduled request per operation. Intervals never initiate a
// request while the tab is hidden, and a visibility return refreshes the view.
function useVisiblePoll(callback) {
  const fn = useRef(callback);
  useEffect(() => { fn.current = callback; }, [callback]);
  useEffect(() => {
    let outstanding = false;
    async function run() {
      if (!visible() || outstanding) return;
      outstanding = true;
      try { await fn.current(); } finally { outstanding = false; }
    }
    const trigger = () => { void run().catch(() => {}); };
    const timer = setInterval(trigger, POLL_MS);
    document.addEventListener('visibilitychange', trigger);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', trigger);
    };
  }, []);
}

// Version reads so a slower poll cannot replace a more recent explicit refresh.
function useRemote(fetch, fallback) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const version = useRef(0);
  const refresh = useCallback(async ({ quiet = false } = {}) => {
    const request = ++version.current;
    if (!quiet) setError('');
    try {
      const result = await fetch();
      if (version.current === request) { setData(result); setError(''); }
      return result;
    } catch (failure) {
      if (version.current === request) setError(showError(failure, fallback));
      return null;
    }
  }, [fetch, fallback]);
  useEffect(() => {
    void refresh();
    return () => { version.current++; };
  }, [refresh]);
  const update = useCallback((value) => {
    version.current++;
    setData(value);
    setError('');
  }, []);
  return { data, error, refresh, update };
}

const readConversations = async () => list(await communityRpc('community_conversations'));
const readBlocked = async () => list(await communityRpc('community_blocked'));
const readPolicy = () => communityRpc('community_privacy');

function MessageLayout({ title, intro, children }) {
  const titleId = useId();
  return <section className="cm-page page" aria-labelledby={titleId}>
    <div className="cm-heading">
      <div>
        <p className="cm-kicker">C Basecamp community</p>
        <h1 id={titleId}>{title}</h1>
        {intro && <p className="cm-intro">{intro}</p>}
      </div>
      <nav aria-label="Community tools" className="cm-nav">
        <Link to="/community">Find learners</Link>
        <Link to="/messages" aria-current={title === 'Messages' ? 'page' : undefined}>Messages</Link>
        <Link to={COMMUNITY_PRIVACY_PATH} aria-current={title === 'Privacy' ? 'page' : undefined}>Privacy</Link>
      </nav>
    </div>
    {children}
  </section>;
}

function ConversationList({ rows, error, onRefresh, activeId }) {
  return <aside className="cm-inbox" aria-label="Conversations">
    <div className="cm-inbox-heading"><h2>Conversations</h2>
      <button className="cm-button cm-button--compact" type="button" onClick={onRefresh}>Refresh</button>
    </div>
    {error && <p className="cm-error" role="status">{error}</p>}
    {rows === null && !error && <p className="cm-muted" role="status">Loading conversations…</p>}
    {rows?.length === 0 && <p className="cm-muted">No conversations yet. <Link to="/community">Find a learner</Link> to start one.</p>}
    <ul className="cm-conversations">
      {rows?.map((row) => <li key={row.conversation_id}
        data-active={row.conversation_id === activeId ? '' : undefined}>
        <CommunityIdentity profile={row} compact link />
        <div className="cm-row-meta">
          <Moment timestamp={row.last_at} />
          <Link to={chatPath(row.conversation_id)}
            aria-current={row.conversation_id === activeId ? 'page' : undefined}
            aria-label={`Open conversation with ${targetName(row.username)}${unread(row) ? ', unread messages' : ''}`}>
            Open chat{unread(row) && <span className="cm-unread" aria-hidden="true" />}
          </Link>
        </div>
        <p className="cm-preview">{row.last_body || 'No messages yet'}</p>
      </li>)}
    </ul>
  </aside>;
}

function idString(id) { return id == null ? '' : String(id); }
function compareId(one, two) {
  return one.length - two.length || (one < two ? -1 : one > two ? 1 : 0);
}
function chronological(rows) { return [...rows].reverse(); }
function joinMessages(older, newer) {
  const entries = new Map(older.map((message) => [idString(message.id), message]));
  for (const message of newer) entries.set(idString(message.id), message);
  return [...entries.values()].sort((a, b) => {
    // The API returns decimal TEXT; a 64-bit ID must not round as a JS Number.
    const one = idString(a.id);
    const two = idString(b.id);
    return compareId(one, two);
  });
}

function ChatPanel({ id, contact, blocked, onBlockChange, onConversationChange }) {
  const bodyId = useId();
  const [data, setData] = useState(null);
  const [hasOlder, setHasOlder] = useState(false);
  const [paging, setPaging] = useState(false);
  const [state, setState] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [draft, setDraft] = useState('');
  const [loadError, setLoadError] = useState('');
  const [openReport, setOpenReport] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const mounted = useRef(false);
  const activeRead = useRef(false);
  const operation = useRef('');
  const lastRead = useRef('');
  const scroll = useRef(null);
  const stickToBottom = useRef(true);
  const composer = useRef(null);
  const olderCursor = useRef('');
  const reportButton = useRef(null);
  const blockButton = useRef(null);
  const cooldownTimer = useRef();
  const dataRef = useRef(null);
  const newestVersion = useRef(0);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; newestVersion.current++; clearTimeout(cooldownTimer.current); };
  }, []);

  const refreshMessages = useCallback(async ({ quiet = false } = {}) => {
    if (!contact || (quiet && activeRead.current)) return;
    const version = ++newestVersion.current;
    activeRead.current = true;
    try {
      const rows = list(await communityRpc('community_messages', { p_conversation_id: id, p_before_id: null }));
      if (!mounted.current || newestVersion.current !== version) return;
      let existing = dataRef.current;
      const latestKnown = idString(existing?.[existing.length - 1]?.id);
      const firstIncoming = idString(rows[rows.length - 1]?.id);
      // If the tab missed an entire 50-message window, restart from the
      // latest page rather than present two disconnected windows as one.
      if (latestKnown && rows.length === PAGE_SIZE && compareId(firstIncoming, latestKnown) > 0) {
        existing = null;
        stickToBottom.current = true;
      }
      if (existing === null) setHasOlder(rows.length >= PAGE_SIZE);
      dataRef.current = joinMessages(existing ?? [], chronological(rows));
      setData(dataRef.current);
      setLoadError('');
      const newest = idString(rows[0]?.id);
      if (newest && newest !== lastRead.current && visible()) {
        try {
          await communityRpc('community_mark_read', { p_conversation_id: id, p_message_id: newest });
          if (!mounted.current || newestVersion.current !== version) return;
          lastRead.current = newest;
          window.dispatchEvent(new Event('basecamp-notifications-changed'));
          await onConversationChange?.({ quiet: true });
        } catch { /* Reading still works when unread status cannot be updated. */ }
      }
    } catch (failure) {
      if (mounted.current && newestVersion.current === version) setLoadError(showError(failure, 'Could not load the conversation. Try refreshing.'));
    } finally {
      if (newestVersion.current === version) activeRead.current = false;
    }
  }, [id, Boolean(contact), onConversationChange]);

  useEffect(() => { void refreshMessages(); }, [refreshMessages]);
  useVisiblePoll(() => refreshMessages({ quiet: true }));
  useEffect(() => {
    if (scroll.current && stickToBottom.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [data]);

  async function loadOlder() {
    const before = idString(dataRef.current?.[0]?.id);
    if (!before || olderCursor.current || !hasOlder) return;
    olderCursor.current = before;
    setPaging(true);
    setError('');
    const oldHeight = scroll.current?.scrollHeight;
    const oldTop = scroll.current?.scrollTop;
    try {
      const rows = list(await communityRpc('community_messages', { p_conversation_id: id, p_before_id: before }));
      if (!mounted.current) return;
      setHasOlder(rows.length >= PAGE_SIZE);
      stickToBottom.current = false;
      dataRef.current = joinMessages(chronological(rows), dataRef.current ?? []);
      setData(dataRef.current);
      requestAnimationFrame(() => {
        if (scroll.current && oldHeight != null && oldTop != null) scroll.current.scrollTop = oldTop + scroll.current.scrollHeight - oldHeight;
      });
    } catch (failure) {
      if (mounted.current) setError(showError(failure, 'Could not load earlier messages.'));
    } finally {
      olderCursor.current = '';
      if (mounted.current) setPaging(false);
    }
  }

  async function send(event) {
    event.preventDefault();
    const body = draft.trim();
    if (operation.current || cooldown || blocked || !contact || !body || [...body].length > MAX_MESSAGE) return;
    operation.current = 'send';
    setState('send');
    setError('');
    setFeedback('');
    try {
      const newId = await communityRpc('community_send', { p_conversation_id: id, p_body: body });
      if (!mounted.current) return;
      setDraft('');
      stickToBottom.current = true;
      if (newId) {
        dataRef.current = joinMessages(dataRef.current ?? [], [{ id: idString(newId), body, own: true, created_at: new Date().toISOString() }]);
        setData(dataRef.current);
      }
      setCooldown(true);
      cooldownTimer.current = setTimeout(() => { if (mounted.current) setCooldown(false); }, SEND_COOLDOWN_MS);
      void refreshMessages({ quiet: false });
      void onConversationChange?.({ quiet: true });
      requestAnimationFrame(() => composer.current?.focus());
    } catch (failure) {
      if (mounted.current) setError(showError(failure, 'Could not send your message. Your draft is still here.'));
    } finally {
      operation.current = '';
      if (mounted.current) setState('');
    }
  }

  async function changeBlock(next) {
    if (operation.current || !contact) return;
    operation.current = 'block';
    setState('block');
    setError('');
    setFeedback('');
    try {
      await communityRpc('community_set_block', { p_username: contact.username, p_blocked: next });
      if (!mounted.current) return;
      setConfirmBlock(false);
      setFeedback(next ? 'User blocked. Neither of you can send messages in this conversation.' : 'User unblocked.');
      await onBlockChange(contact, next);
      requestAnimationFrame(() => blockButton.current?.focus());
    } catch (failure) {
      if (mounted.current) setError(showError(failure, 'Could not change this block. Try again.'));
    } finally {
      operation.current = '';
      if (mounted.current) setState('');
    }
  }

  if (!contact) return <div className="cm-chat cm-empty">
    <Link to="/messages" className="cm-back">← Conversations</Link>
    <h2>Conversation not available</h2><p>Refresh the inbox or open a conversation from the list.</p>
  </div>;
  const count = [...draft.trim()].length;
  return <article className="cm-chat" aria-label="Active conversation">
    <Link to="/messages" className="cm-back">← Conversations</Link>
    <header className="cm-chat-heading">
      <h2 className="cm-sr">Chat with {targetName(contact.username)}</h2>
      <CommunityIdentity profile={contact} link />
      <div className="cm-actions cm-chat-actions">
        {(contact.role !== 'owner' || blocked) && <button ref={blockButton} className="cm-button cm-button--compact" type="button" disabled={Boolean(state)}
          aria-expanded={!blocked ? confirmBlock : undefined} onClick={() => {
            if (blocked) void changeBlock(false);
            else setConfirmBlock(!confirmBlock);
          }}>{blocked ? 'Unblock user' : 'Block user'}</button>}
        <button ref={reportButton} className="cm-button cm-button--compact" type="button"
          aria-expanded={openReport} disabled={Boolean(state)} onClick={() => setOpenReport(!openReport)}>Report user</button>
      </div>
    </header>
    {confirmBlock && !blocked && contact.role !== 'owner' && <div className="cm-report">
      <p>Block {targetName(contact.username)}? Existing chat history stays, but neither of you can send new messages. Follows and pending follow requests between you will be removed.</p>
      <div className="cm-actions">
        <button className="cm-button cm-primary" type="button" disabled={Boolean(state)} onClick={() => { void changeBlock(true); }}>Confirm block</button>
        <button className="cm-button" type="button" disabled={Boolean(state)} onClick={() => { setConfirmBlock(false); blockButton.current?.focus(); }}>Cancel</button>
      </div>
    </div>}
    {openReport && <CommunityReport key={contact.username} username={contact.username}
      onClose={() => { setOpenReport(false); reportButton.current?.focus(); }}
      onReported={() => { setOpenReport(false); setFeedback('Report submitted.'); reportButton.current?.focus(); }} />}
    {feedback && <p className="cm-feedback" role="status">{feedback}</p>}
    {error && <p className="cm-error" role="alert">{error}</p>}
    {loadError && <p className="cm-error" role="status">{loadError}</p>}
    <div className="cm-history" ref={scroll} onScroll={(event) => {
      const node = event.currentTarget;
      stickToBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48;
    }} tabIndex={0} aria-label="Message history">
      {hasOlder && <button className="cm-button cm-button--compact" type="button" disabled={paging} onClick={loadOlder}>{paging ? 'Loading…' : 'Load earlier messages'}</button>}
      {data === null && !loadError && <p className="cm-muted" role="status">Loading messages…</p>}
      {data === null && loadError && <button className="cm-button" type="button" onClick={() => { void refreshMessages(); }}>Retry messages</button>}
      {data?.length === 0 && <p className="cm-muted">No messages yet. Send a text message to begin.</p>}
      {data?.length > 0 && <ol className="cm-message-list">
        {data.map((entry) => <li className="cm-message" key={idString(entry.id)} data-own={entry.own ? '' : undefined}>
          <p>{entry.body}</p>
          <div className="cm-message-meta"><span>{entry.own ? 'You' : targetName(contact.username)}</span><Moment timestamp={entry.created_at} full /></div>
        </li>)}
      </ol>}
    </div>
    {blocked ? <p className="cm-muted">You blocked this contact. Unblock them to resume sending messages.</p> :
      <form className="cm-composer" onSubmit={send} aria-busy={state === 'send'}>
        <div className="cm-composer-label">
          <label htmlFor={bodyId}>Message</label>
          <span className={count > MAX_MESSAGE ? 'cm-error' : 'cm-muted'} id={bodyId + '-limit'}>{count} / {MAX_MESSAGE}</span>
        </div>
        <textarea id={bodyId} ref={composer} value={draft} rows={3} maxLength={MAX_MESSAGE * 2} aria-describedby={bodyId + '-limit'}
          disabled={Boolean(state)} aria-invalid={count > MAX_MESSAGE || undefined}
          onChange={(event) => setDraft(event.target.value)} />
        <div className="cm-actions"><button className="cm-button cm-primary" type="submit"
          disabled={Boolean(state) || cooldown || !count || count > MAX_MESSAGE}>{state === 'send' ? 'Sending…' : 'Send message'}</button></div>
      </form>}
  </article>;
}

function MessageWorkspace() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const recipient = params.get('to')?.trim().toLowerCase() || '';
  const requestedId = params.get('chat') || '';
  const id = !recipient && UUID.test(requestedId) ? requestedId.toLowerCase() : '';
  const inbox = useRemote(readConversations, 'Conversations are unavailable right now.');
  const blocks = useRemote(readBlocked, 'Block settings are unavailable.');
  const [open, setOpen] = useState(null);
  const changeBlocks = useCallback(async (profile, next) => {
    blocks.update((rows) => {
      const rest = (rows ?? []).filter((row) => row.username !== profile.username);
      return next ? [profile, ...rest] : rest;
    });
    await blocks.refresh({ quiet: true });
  }, [blocks.update, blocks.refresh]);
  const openRequests = useRef(new Map());
  const openVersion = useRef(0);

  useVisiblePoll(() => inbox.refresh({ quiet: true }));
  useEffect(() => {
    if (!recipient) return undefined;
    const version = ++openVersion.current;
    setOpen({ recipient, pending: true });
    if (!normalizeUsername(recipient)) {
      setOpen({ recipient, error: 'That username is not valid.' });
      return undefined;
    }
    const ongoing = openRequests.current;
    if (!ongoing.has(recipient)) {
      ongoing.set(recipient, Promise.resolve().then(() =>
        communityRpc('community_open_conversation', { p_username: recipient })
      ).finally(() => ongoing.delete(recipient)));
    }
    ongoing.get(recipient).then(async (chatId) => {
      if (version !== openVersion.current) return;
      if (typeof chatId !== 'string' || !UUID.test(chatId)) throw new Error('Conversation not available.');
      await inbox.refresh();
      if (version === openVersion.current) navigate(chatPath(chatId), { replace: true });
    }).catch((error) => {
      if (version === openVersion.current) setOpen({ recipient, error: showError(error, 'Conversation not available.') });
    });
    return () => { openVersion.current++; };
  }, [recipient, inbox.refresh, navigate]);

  const mobileChat = Boolean(id || requestedId || recipient);
  const contact = inbox.data?.find((row) => row.conversation_id === id);
  const blocked = Boolean(contact && blocks.data?.some((row) => row.username === contact.username));

  return <MessageLayout title="Messages" intro="Private, text-only conversations between learners.">
    <div className="cm-message-layout" data-chat={mobileChat ? '' : undefined}>
      <ConversationList rows={inbox.data} error={inbox.error} activeId={id} onRefresh={() => { void inbox.refresh(); }} />
      {recipient ? <div className="cm-chat cm-empty">
        <Link to="/messages" className="cm-back">← Conversations</Link>
        {open?.recipient === recipient && open.error
          ? <p role="alert" className="cm-error">{open.error}</p> : <p className="cm-muted" role="status">Opening conversation…</p>}
      </div> : id && inbox.data === null && !inbox.error ? <div className="cm-chat cm-empty">
        <Link to="/messages" className="cm-back">← Conversations</Link><p className="cm-muted" role="status">Loading conversation…</p>
      </div> : id ? <ChatPanel key={id} id={id} contact={contact} blocked={blocked}
        onBlockChange={changeBlocks} onConversationChange={inbox.refresh} /> : <div className="cm-chat cm-empty">
        {requestedId ? <>
          <Link to="/messages" className="cm-back">← Conversations</Link><p role="alert" className="cm-error">Conversation not available.</p>
        </> : <><h2>Open a conversation</h2><p>Choose one in the inbox, or find a learner to send a message.</p></>}
      </div>}
    </div>
  </MessageLayout>;
}

const readFollowPrivacy = () => communityRpc('community_follow_privacy');

function FollowPrivacyCard() {
  const rule = useRemote(readFollowPrivacy, 'Your follow privacy settings are unavailable.');
  const [choice, setChoice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const lock = useRef(false);
  const current = useRef(false);
  useEffect(() => { current.current = true; return () => { current.current = false; }; }, []);

  async function save(event) {
    event.preventDefault();
    if (lock.current || typeof choice !== 'boolean' || choice === rule.data) return;
    lock.current = true;
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const saved = await communityRpc('community_set_follow_privacy', { p_requires_approval: choice });
      if (!current.current) return;
      if (typeof saved !== 'boolean') throw new Error('Could not save follow privacy.');
      rule.update(saved);
      setChoice(null);
      setFeedback(saved !== choice ? 'The official account always accepts follows.' : 'Follow privacy saved.');
    } catch (failure) {
      if (current.current) setError(showError(failure, 'Could not save follow privacy.'));
    } finally {
      lock.current = false;
      if (current.current) setSaving(false);
    }
  }

  return <section className="cm-privacy-card">
    <h2>Who can follow me?</h2>
    <p>Everyone can follow immediately, or you can approve follow requests in Notifications. This does not change who can message you.</p>
    {rule.error && <div><p className="cm-error" role="alert">{rule.error}</p>
      <button className="cm-button" type="button" onClick={() => { void rule.refresh(); }}>Retry follow settings</button></div>}
    {rule.data === null && !rule.error && <p className="cm-muted" role="status">Loading follow settings…</p>}
    {typeof rule.data === 'boolean' && <form onSubmit={save}>
      <fieldset disabled={saving}>
        <legend className="cm-sr">Who can follow me?</legend>
        <label><input type="radio" name="community-follow-privacy" value="everyone" checked={(choice ?? rule.data) === false}
          onChange={() => setChoice(false)} /><span><strong>Everyone</strong>New follows are accepted immediately.</span></label>
        <label><input type="radio" name="community-follow-privacy" value="approval" checked={(choice ?? rule.data) === true}
          onChange={() => setChoice(true)} /><span><strong>Approval required</strong>Approve requests in Notifications. The official account follows directly.</span></label>
      </fieldset>
      <button className="cm-button cm-primary" type="submit" disabled={saving || choice === null || choice === rule.data}>
          {saving ? 'Saving…' : 'Save follow privacy'}
      </button>
    </form>}
    {error && <p className="cm-error" role="alert">{error}</p>}
    {feedback && <p className="cm-feedback" role="status">{feedback}</p>}
  </section>;
}

function PrivacyWorkspace() {
  const policy = useRemote(readPolicy, 'Your messaging privacy settings are unavailable.');
  const blocks = useRemote(readBlocked, 'Your blocked users could not be loaded.');
  const [selection, setSelection] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const action = useRef('');
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function savePrivacy(event) {
    event.preventDefault();
    if (action.current || !['everyone', 'nobody'].includes(selection) || selection === policy.data) return;
    action.current = 'privacy';
    setBusy('privacy');
    setError('');
    setStatus('');
    try {
      await communityRpc('community_set_privacy', { p_policy: selection });
      if (!mounted.current) return;
      policy.update(selection);
      setSelection(null);
      setStatus('Messaging privacy saved.');
      await policy.refresh({ quiet: true });
    } catch (failure) {
      if (mounted.current) setError(showError(failure, 'Could not save your privacy preference.'));
    } finally {
      action.current = '';
      if (mounted.current) setBusy('');
    }
  }

  async function unblock(username) {
    if (action.current) return;
    action.current = 'unblock';
    setBusy('unblock');
    setError('');
    setStatus('');
    try {
      await communityRpc('community_set_block', { p_username: username, p_blocked: false });
      if (!mounted.current) return;
      blocks.update((rows) => rows?.filter((row) => row.username !== username) ?? []);
      setStatus(`${targetName(username)} was unblocked.`);
      await blocks.refresh({ quiet: true });
    } catch (failure) {
      if (mounted.current) setError(showError(failure, 'Could not unblock this user.'));
    } finally {
      action.current = '';
      if (mounted.current) setBusy('');
    }
  }

  return <MessageLayout title="Privacy" intro="Choose who can message or follow you, and manage blocked learners.">
    <div className="cm-privacy-grid">
      <section className="cm-privacy-card">
        <h2>Who can message me?</h2>
        <p>Nobody stops new conversations. It also stops new messages from the official owner account, even in an existing chat. Other existing chats can continue unless either person blocks the other.</p>
        {policy.error && <div>
          <p role="alert" className="cm-error">{policy.error}</p><button className="cm-button" type="button" onClick={() => { void policy.refresh(); }}>Retry privacy</button>
        </div>}
        {policy.data === null && !policy.error && <p className="cm-muted" role="status">Loading privacy settings…</p>}
        {['everyone', 'nobody'].includes(policy.data) && <form onSubmit={savePrivacy}>
          <fieldset disabled={Boolean(busy)}>
            <legend className="cm-sr">Who can start a new conversation?</legend>
            <label><input type="radio" name="community-privacy" value="everyone" checked={(selection ?? policy.data) === 'everyone'}
              onChange={(event) => setSelection(event.target.value)} /><span><strong>Everyone</strong>Signed-in learners can start a chat with you.</span></label>
            <label><input type="radio" name="community-privacy" value="nobody" checked={(selection ?? policy.data) === 'nobody'}
              onChange={(event) => setSelection(event.target.value)} /><span><strong>Nobody</strong>Other learners cannot start a new chat with you.</span></label>
          </fieldset>
          <button className="cm-button cm-primary" type="submit" disabled={Boolean(busy) || !selection || selection === policy.data}>{busy === 'privacy' ? 'Saving…' : 'Save privacy'}</button>
        </form>}
      </section>
      <FollowPrivacyCard />
      <section className="cm-privacy-card">
        <h2>Blocked learners</h2><p>You can see existing messages, but a block prevents new messages in both directions.</p>
        {blocks.error && <div>
          <p role="alert" className="cm-error">{blocks.error}</p><button className="cm-button" type="button" onClick={() => { void blocks.refresh(); }}>Retry blocked learners</button>
        </div>}
        {blocks.data === null && !blocks.error && <p className="cm-muted" role="status">Loading blocked learners…</p>}
        {blocks.data?.length === 0 && <p className="cm-muted">You haven’t blocked anyone.</p>}
        {blocks.data?.length > 0 && <ul className="cm-blocked">
          {blocks.data.map((row) => <li key={row.username}>
            <CommunityIdentity profile={row} compact link />
            <button className="cm-button cm-button--compact" type="button" disabled={Boolean(busy)}
              aria-label={'Unblock ' + targetName(row.username)} onClick={() => { void unblock(row.username); }}>Unblock</button>
          </li>)}
        </ul>}
      </section>
    </div>
    {error && <p role="alert" className="cm-error">{error}</p>}
    <div role="status">{status && <p className="cm-feedback">{status}</p>}</div>
  </MessageLayout>;
}

function PrivateCommunity({ title, children, page }) {
  const auth = useAuth();
  const { pathname, search } = useLocation();
  if (auth.status === 'loading') return <MessageLayout title={title}><p role="status">Checking your account…</p></MessageLayout>;
  if (!auth.configured || auth.status !== 'ready') return <MessageLayout title={title}>
    <p>Community services are unavailable. You can still <Link to="/explore">browse the lessons</Link>.</p>
  </MessageLayout>;
  if (auth.recoveryReady) return <Navigate to="/reset-password" replace />;
  if (!auth.user) return <Navigate to={'/login?next=' + encodeURIComponent(pathname + search)} replace />;
  // A changed session remounts the whole inbox/privacy page before rendering. Old
  // drafts, inbox rows, histories and callbacks do not cross between accounts.
  return <UsernameGate key={auth.user.id + ':' + page}>{children}</UsernameGate>;
}

export function MessagesPage() {
  return <PrivateCommunity title="Messages" page="messages"><MessageWorkspace /></PrivateCommunity>;
}
export function PrivacyPage() {
  return <PrivateCommunity title="Privacy" page="privacy"><PrivacyWorkspace /></PrivateCommunity>;
}
