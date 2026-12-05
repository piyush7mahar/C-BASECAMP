import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CommunityIdentity from './CommunityIdentity.jsx';
import { communityRpc, formatUsername, normalizeUsername, profilePath } from '../utils/community.js';
import '../styles/notifications.css';

const CHANGE_EVENT = 'basecamp-notifications-changed';
const POLL_MS = 30_000;
const PAGE_SIZE = 30;
const COMPACT_SIZE = 5;
const DECIMAL = /^[1-9][0-9]{0,18}$/;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const visible = () => document.visibilityState === 'visible';
const labels = Object.freeze({
  new_message: 'sent you a message.',
  follow_request: 'requested to follow you.',
  follow_accepted: 'accepted your follow request.',
  new_follower: 'started following you.',
});

export const notifyInboxChanged = () => window.dispatchEvent(new Event(CHANGE_EVENT));
export const unreadDescription = (count) => `${count} unread notification${count === 1 ? '' : 's'}`;
export const compactUnread = (count) => count > 9 ? '9+' : String(count);

function normalizeRow(row) {
  const id = String(row?.id ?? '');
  const eventId = String(row?.event_id ?? '');
  const username = normalizeUsername(row?.username);
  if (!DECIMAL.test(id) || !DECIMAL.test(eventId) || !username || !Object.prototype.hasOwnProperty.call(labels, row?.kind)) return null;
  return {
    id, eventId, username, kind: row.kind,
    display_name: typeof row.display_name === 'string' ? row.display_name : '',
    avatar_color: row.avatar_color,
    role: row.role === 'owner' ? 'owner' : 'learner',
    conversationId: UUID.test(row.conversation_id || '') ? row.conversation_id.toLowerCase() : '',
    createdAt: row.created_at,
    read: Boolean(row.read_at),
  };
}

function subscribeToRefresh(run) {
  const trigger = () => { if (visible()) void run(); };
  const timer = window.setInterval(trigger, POLL_MS);
  document.addEventListener('visibilitychange', trigger);
  window.addEventListener(CHANGE_EVENT, trigger);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', trigger);
    window.removeEventListener(CHANGE_EVENT, trigger);
  };
}

// The signed-in caller is keyed by Auth UID. This never reads while logged out
// or during a hidden-tab interval, and has at most one count request in flight.
export function useUnreadNotificationCount() {
  // Null means no successful snapshot yet. The icon renders it like zero,
  // but must not animate on the first loading of existing unread items.
  const [count, setCount] = useState(null);
  useEffect(() => {
    let mounted = true;
    let active = false;
    let queued = false;
    async function load() {
      if (!mounted || !visible()) return;
      if (active) { queued = true; return; }
      active = true;
      try {
        const n = Number(await communityRpc('community_notification_count'));
        if (mounted && !queued && Number.isSafeInteger(n) && n >= 0) setCount(n);
      } catch { /* An optional Community outage must not affect the Account header. */ }
      finally {
        active = false;
        if (queued) { queued = false; void load(); }
      }
    }
    // Let StrictMode's setup/cleanup replay settle before the first private read.
    queueMicrotask(() => { void load(); });
    const unsubscribe = subscribeToRefresh(load);
    return () => { mounted = false; unsubscribe(); };
  }, []);
  return count;
}

function when(timestamp) {
  const date = new Date(timestamp);
  if (!timestamp || !Number.isFinite(date.getTime())) return null;
  const now = new Date();
  const label = date.toDateString() === now.toDateString()
    ? date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString(undefined, {
      month: 'short', day: 'numeric',
      ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
    });
  return <time dateTime={date.toISOString()}>{label}</time>;
}

function destination(row) {
  if (row.kind !== 'new_message') return profilePath(row.username);
  return row.conversationId ? '/messages?chat=' + encodeURIComponent(row.conversationId) : '/messages';
}

const compactLabels = Object.freeze({
  follow_request: 'Follow request',
  follow_accepted: 'Follow accepted',
  new_follower: 'New follower',
  new_message: 'New message',
});

function NotificationEntry({ row, locked, compact, onOpen, onMarkRead, onRespond }) {
  const actor = formatUsername(row.username);
  return <li className="notice-inbox__entry" data-unread={!row.read ? '' : undefined}>
    {compact ? (
      <div className="notice-inbox__preview">
        <p className="notice-inbox__preview-event">{compactLabels[row.kind]}{!row.read && <span className="notice-inbox__sr-only">, unread</span>}</p>
        <p className="notice-inbox__preview-actor" dir="auto">{actor}</p>
      </div>
    ) : (
      <>
        <div className="notice-inbox__identity">
          <CommunityIdentity profile={row} compact link />
          <div className="notice-inbox__meta">
            {!row.read && <span className="notice-inbox__unread">Unread</span>}
            {when(row.createdAt)}
          </div>
        </div>
        <p className="notice-inbox__description"><strong>{actor}</strong> {labels[row.kind]}</p>
      </>
    )}
    <div className="notice-inbox__actions">
      {row.kind === 'follow_request' && <>
        <button type="button" className="notice-inbox__button notice-inbox__button--primary" disabled={locked}
          aria-label={`Accept follow request from ${actor}`} onClick={(event) => onRespond(row, true, event.currentTarget)}>Accept</button>
        <button type="button" className="notice-inbox__button" disabled={locked}
          aria-label={`Reject follow request from ${actor}`} onClick={(event) => onRespond(row, false, event.currentTarget)}>Reject</button>
      </>}
      <Link className="notice-inbox__link" to={destination(row)} onClick={onOpen}
        aria-label={(row.kind === 'new_message' ? 'Open conversation with ' : 'View profile of ') + actor}>
        {row.kind === 'new_message' ? (compact ? 'Open' : 'Open chat') : (compact ? 'Profile' : 'View profile')}
      </Link>
      {!compact && row.kind === 'new_message' && <Link className="notice-inbox__link" to={profilePath(row.username)} onClick={onOpen}
        aria-label={'View profile of ' + actor}>View profile</Link>}
      {!compact && !row.read && <button type="button" className="notice-inbox__button" disabled={locked}
        aria-label={`Mark notification from ${actor} as read`} onClick={() => onMarkRead(row)}>Mark read</button>}
    </div>
  </li>;
}

function NoticeRows({ compact, unreadOnly, onNavigate }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState('');
  const [more, setMore] = useState(false);
  const mounted = useRef(false);
  const loading = useRef(false);
  const version = useRef(0);
  const lock = useRef('');
  const cursor = useRef(null);
  const paged = useRef(false);
  const paging = useRef(false);
  const statusRef = useRef(null);
  const focusAfterResponse = useRef(false);
  useEffect(() => {
    if (!compact || !status || !focusAfterResponse.current) return;
    focusAfterResponse.current = false;
    if (document.activeElement === document.body) statusRef.current?.focus({ preventScroll: true });
  }, [compact, status, rows]);

  const load = useCallback(async ({ append = false, manual = false } = {}) => {
    if (lock.current || paging.current || (loading.current && (!manual || append))) return;
    if (append && !cursor.current) return;
    if (manual || append) setError('');
    if (append) { paging.current = true; setBusy('older'); }
    const run = ++version.current;
    loading.current = true;
    try {
      const received = await communityRpc('community_notifications', {
        p_before_event_id: append ? cursor.current : null,
        p_unread_only: unreadOnly,
      });
      if (!mounted.current || run !== version.current) return;
      const data = Array.isArray(received) ? received : [];
      let next = data.map(normalizeRow).filter(Boolean);
      const endpointCursor = String(data[data.length - 1]?.event_id ?? '');
      cursor.current = DECIMAL.test(endpointCursor) ? endpointCursor : null;
      setMore(!compact && data.length === PAGE_SIZE && Boolean(cursor.current));
      if (compact) next = next.slice(0, COMPACT_SIZE);
      if (append) {
        paged.current = true;
        setRows((old) => {
          const already = new Set((old ?? []).map((row) => row.id));
          return [...(old ?? []), ...next.filter((row) => !already.has(row.id))];
        });
      } else {
        paged.current = false;
        setRows(next);
      }
      setError('');
    } catch (failure) {
      if (mounted.current && run === version.current) setError(failure?.message || 'Could not load notifications.');
    } finally {
      if (run === version.current) {
        loading.current = false;
        if (append) { paging.current = false; if (mounted.current) setBusy(''); }
      }
    }
  }, [compact, unreadOnly]);

  useEffect(() => {
    mounted.current = true;
    void load();
    // Preserve the reading position of manually paged history. Refresh is
    // explicit after paging, or automatically when showing the newest page.
    const unsubscribe = subscribeToRefresh(() => { if (!paged.current) return load(); });
    return () => {
      mounted.current = false;
      loading.current = false;
      paging.current = false;
      version.current++;
      unsubscribe();
    };
  }, [load]);

  async function mutate(action, row, accept, control) {
    if (lock.current || paging.current) return;
    if (action === 'respond') focusAfterResponse.current = control === document.activeElement;
    lock.current = action;
    setBusy(action);
    setError('');
    setStatus('');
    version.current++;
    loading.current = false;
    let changedSuccessfully = false;
    try {
      if (action === 'respond') {
        const changed = await communityRpc('community_respond_follow', { p_username: row.username, p_accept: accept });
        if (mounted.current) {
          setRows((old) => (old ?? []).filter((item) => item.id !== row.id));
          setStatus(changed === false ? 'That follow request is no longer pending.' : accept ? 'Follow request accepted.' : 'Follow request rejected.');
        }
      } else {
        if (row) await communityRpc('community_mark_notification_read', { p_notification_id: row.id, p_event_id: row.eventId });
        else await communityRpc('community_mark_all_notifications_read');
        if (mounted.current) {
          setRows((old) => {
            const same = (item) => !row || (item.id === row.id && item.eventId === row.eventId);
            if (unreadOnly) return (old ?? []).filter((item) => !same(item));
            return (old ?? []).map((item) => same(item) ? { ...item, read: true } : item);
          });
          if (!row) setStatus('All notifications marked as read.');
        }
      }
      changedSuccessfully = true;
      notifyInboxChanged();
    } catch (failure) {
      if (mounted.current) setError(failure?.message || 'Could not update the notification.');
    } finally {
      lock.current = '';
      if (mounted.current) {
        setBusy('');
        if (changedSuccessfully && !paged.current) void load();
      }
    }
  }

  return <>
    {!compact && <div className="notice-inbox__tools">
      <button type="button" className="notice-inbox__button" onClick={() => { void load({ manual: true }); }}
        disabled={Boolean(busy)}>Refresh</button>
      <button type="button" className="notice-inbox__button" onClick={() => { void mutate('all'); }}
        disabled={Boolean(busy) || rows === null}>Mark all as read</button>
    </div>}
    <p className="notice-inbox__status" role="status" ref={statusRef} tabIndex={compact ? -1 : undefined}>{status}</p>
    {error && <p className="notice-inbox__error" role="alert">{error}</p>}
    {compact && error && <button type="button" className="notice-inbox__button notice-inbox__retry"
      disabled={Boolean(busy)} onClick={() => { void load({ manual: true }); }}>Retry</button>}
    {rows === null && !error && <p className="notice-inbox__help" role="status">Loading notifications…</p>}
    {rows?.length === 0 && <p className="notice-inbox__help">{unreadOnly ? 'No unread notifications.' : 'No notifications yet.'}</p>}
    {!!rows?.length && <ul className="notice-inbox__list" aria-label={unreadOnly ? 'Unread notifications' : 'Notifications'}>
      {rows.map((row) => <NotificationEntry key={row.id} row={row} locked={Boolean(busy)} compact={compact}
        onOpen={(event) => {
          if (!event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
            if (!row.read) void mutate('read', row);
            onNavigate?.();
          }
        }}
        onMarkRead={() => { void mutate('read', row); }}
        onRespond={(entry, accept, control) => { void mutate('respond', entry, accept, control); }} />)}
    </ul>}
    {more && <button type="button" className="notice-inbox__button notice-inbox__more"
      disabled={Boolean(busy)} onClick={() => { void load({ append: true }); }}>
      {busy === 'older' ? 'Loading older notifications…' : 'Load older notifications'}
    </button>}
  </>;
}

export function NotificationInbox({ compact = false, onNavigate }) {
  const [unreadOnly, setUnreadOnly] = useState(false);
  return <div className={`notice-inbox${compact ? ' notice-inbox--compact' : ''}`}>
    {!compact && <div className="notice-inbox__filters" role="group" aria-label="Filter notifications">
      <button type="button" className="notice-inbox__button" aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)}>All</button>
      <button type="button" className="notice-inbox__button" aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}>Unread</button>
    </div>}
    <NoticeRows key={String(unreadOnly)} compact={compact} unreadOnly={unreadOnly} onNavigate={onNavigate} />
  </div>;
}
