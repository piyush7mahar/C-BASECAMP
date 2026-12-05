import { avatarInitial, avatarName, profileName } from '../auth/profileState.js';

function firstLetter(value) {
  const match = /\p{L}[\p{M}\u200c\u200d]*/u.exec(typeof value === 'string' ? value : '');
  return match ? avatarInitial(match[0]) : '';
}

/** Prefer the saved name, then actual username, then existing account identity. */
export function accountLetter(profile, username, user) {
  return firstLetter(profile?.display_name) || firstLetter(username)
    || firstLetter(avatarName(undefined, user).split('@')[0]) || 'U';
}

export function needsAccountUsername(profile) {
  return !firstLetter(profile?.display_name);
}

/** Do not expose a fallback email address as a dropdown identity. */
export function accountIdentityLabel(profile, username, user) {
  return [profile?.display_name, username, user?.user_metadata?.display_name,
    user?.user_metadata?.full_name, user?.user_metadata?.name]
    .map(profileName).find((value) => value && /\p{L}/u.test(value) && !value.includes('@')) || 'Your account';
}
