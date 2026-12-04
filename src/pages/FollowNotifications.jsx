import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { UsernameGate } from './CommunityPages.jsx';
import { NotificationInbox } from '../components/NotificationCenter.jsx';
import '../styles/community-directory.css';

function NoticeFrame({ children }) {
  return <div className="community-view community-view--narrow">
    <section className="community-panel" aria-labelledby="follow-notifications-heading">
      <header className="community-head">
        <div className="community-title-group">
          <p className="community-kicker"><span aria-hidden="true" /> C Basecamp Community</p>
          <h1 className="community-heading" id="follow-notifications-heading">Notifications</h1>
          <p className="community-lead">Follow requests, new followers, and private conversation alerts.</p>
        </div>
        <Link to="/community" className="community-button community-button--secondary">Find learners</Link>
      </header>
      {children}
    </section>
  </div>;
}

export default function FollowNotifications() {
  const auth = useAuth();
  if (auth.configured && auth.status === 'loading') return <NoticeFrame><p role="status">Checking your account…</p></NoticeFrame>;
  if (!auth.configured || auth.status !== 'ready') return <NoticeFrame><p>Notifications are unavailable right now.</p></NoticeFrame>;
  if (auth.recoveryReady) return <Navigate to="/reset-password" replace />;
  if (!auth.user) return <Navigate to="/login?next=%2Fnotifications" replace />;
  return <UsernameGate key={auth.user.id}><NoticeFrame><NotificationInbox /></NoticeFrame></UsernameGate>;
}
