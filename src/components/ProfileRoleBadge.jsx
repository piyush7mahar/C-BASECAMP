import { ProfileOwnerBadge } from './ProfileOwnerBadge.jsx';
import '../styles/profile-role-badge.css';

/** Render only a role explicitly supplied by the trusted profile projection. */
export default function ProfileRoleBadge({ role, compact = false }) {
  if (role === 'owner') return <ProfileOwnerBadge compact={compact} />;
  if (role !== 'learner') return null;
  return <span className={`profile-role-learner${compact ? ' profile-role-learner--compact' : ''}`}><span className="profile-role-learner__label">Learner</span></span>;
}
