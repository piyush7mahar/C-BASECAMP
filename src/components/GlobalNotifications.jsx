import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { NotificationInbox, compactUnread, unreadDescription, useUnreadNotificationCount } from './NotificationCenter.jsx';
import { useProfileMotionPaused } from './ProfileMotion.jsx';
import '../styles/global-notifications.css';

function PixelHeart() {
  return (
    <svg className="global-notifications__heart" aria-hidden="true" focusable="false"
      width="20" height="20" viewBox="0 0 20 20" shapeRendering="crispEdges">
      <path fill="currentColor" d="M3 3h5v2h4V3h5v2h2v6h-2v2h-2v2h-2v2h-2v2H9v-2H7v-2H5v-2H3v-2H1V5h2z" />
      <path fill="#a991d2" d="M3 9h2v2h2v2h2v2h2v2H9v-2H7v-2H5v-2H3z" />
    </svg>
  );
}

// Parent mounts this single instance only inside the UID-keyed authenticated
// Header. Count polling survives route changes but cannot leak between users.
export default function GlobalNotifications({ open, onToggle, onClose }) {
  const id = useId();
  const headingId = id + '-title';
  const count = useUnreadNotificationCount();
  const previous = useRef(null);
  const [arrival, setArrival] = useState(false);
  const motionPaused = useProfileMotionPaused();

  useEffect(() => {
    const before = previous.current;
    previous.current = count;
    // A pre-existing count on login or refresh is not a new arrival.
    if (motionPaused || count === null || before === null || count <= before) {
      setArrival(false);
      return undefined;
    }
    setArrival(true);
    const timer = window.setTimeout(() => setArrival(false), 360);
    return () => window.clearTimeout(timer);
  }, [count, motionPaused]);

  const closeForNavigation = (event) => {
    if (!event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) onClose?.();
  };

  return (
    <div className="global-control-anchor global-notifications" data-active={open ? '' : undefined}>
      <button className="global-control-trigger global-notifications__trigger" type="button"
        data-global-control="notifications" data-unread-arrival={arrival && !motionPaused ? '' : undefined}
        aria-label={count > 0 ? 'Notifications, ' + unreadDescription(count) : 'Notifications'}
        aria-expanded={Boolean(open)} aria-controls={open ? id : undefined} onClick={onToggle}>
        <PixelHeart />
        {count > 0 && <span className="global-notifications__count" aria-hidden="true">{compactUnread(count)}</span>}
      </button>
      {open && (
        <section id={id} className="global-control-popover global-notifications__panel"
          data-panel-size="wide" aria-labelledby={headingId}>
          <div className="global-notifications__heading">
            <h2 id={headingId}>Notifications</h2>
            {count > 0 && <>
              <span className="global-notifications__summary" aria-hidden="true">{compactUnread(count)}</span>
              <span className="notice-inbox__sr-only">{unreadDescription(count)}</span>
            </>}
          </div>
          <NotificationInbox compact onNavigate={onClose} />
          <Link className="global-notifications__all" to="/notifications" onClick={closeForNavigation}>View all <span aria-hidden="true">→</span></Link>
        </section>
      )}
    </div>
  );
}
