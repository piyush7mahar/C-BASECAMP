import { Link } from 'react-router-dom';
import ProfileAvatar from './ProfileAvatar.jsx';
import ProfileRoleBadge from './ProfileRoleBadge.jsx';
import { formatUsername, profilePath } from '../utils/community.js';
import { profileName } from '../auth/profileState.js';
import '../styles/community-identity.css';

export function PublicUsername({ username, link = false }) {
  const name = formatUsername(username);
  if (!name) return null;
  if (link) return <Link className="community-username" to={profilePath(username)}>{name}</Link>;
  return <span className="community-username">{name}</span>;
}

export default function CommunityIdentity({ profile, compact = false, link = false }) {
  const name = profileName(profile?.display_name);
  const displayName = name && !name.includes('@') ? name : 'Learner';
  return (
    <span className={`community-identity${compact ? ' community-identity--compact' : ''}`}>
      <ProfileAvatar compact={compact} profile={{ ...profile, display_name: displayName }} />
      <span className="community-identity__text">
        <span className="community-identity__name">
          <strong dir="auto">{displayName}</strong>
          <ProfileRoleBadge role={profile?.role} compact={compact} />
        </span>
        <PublicUsername username={profile?.username} link={link} />
      </span>
    </span>
  );
}

export { CommunityIdentity };
