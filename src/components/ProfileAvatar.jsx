import { avatarInitial, avatarName, DEFAULT_AVATAR_COLOR, isAvatarColor } from '../auth/profileState.js';
import '../styles/profile-avatar.css';

export default function ProfileAvatar({ profile, user, compact = false }) {
  const color = isAvatarColor(profile?.avatar_color) ? profile.avatar_color : DEFAULT_AVATAR_COLOR;
  return (
    <span className={`profile-avatar${compact ? ' profile-avatar--compact' : ''}`} data-avatar-color={color} aria-hidden="true">
      {avatarInitial(avatarName(profile, user))}
    </span>
  );
}
