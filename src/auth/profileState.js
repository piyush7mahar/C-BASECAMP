export const AVATAR_COLORS = Object.freeze(['lavender', 'violet', 'blue', 'teal', 'green', 'amber', 'rose', 'red']);
export const DEFAULT_AVATAR_COLOR = 'lavender';

export const isAvatarColor = (color) => AVATAR_COLORS.includes(color);

export function profileName(value) {
  if (typeof value !== 'string' || /\p{Cc}/u.test(value)) return null;
  const name = value.normalize('NFC').trim();
  return [...name].length <= 80 && /[^\s\p{Cf}\p{M}]/u.test(name) ? name : null;
}

export function profileEmail(value) {
  const email = typeof value === 'string' ? value.trim() : '';
  return email.length <= 254 && /^[^@\s\p{Cc}]+@[^@\s\p{Cc}]+\.[^@\s\p{Cc}]+$/u.test(email) ? email : null;
}

export function sameEmail(a, b) {
  return typeof a === 'string' && typeof b === 'string' && a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function avatarName(profile, user) {
  return [profile?.display_name, user?.user_metadata?.display_name, user?.user_metadata?.full_name, user?.user_metadata?.name]
    .map(profileName).find(Boolean) || profileEmail(user?.email) || '?';
}

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

export function avatarInitial(name) {
  const visible = (name ?? '').replace(/^[\s\p{C}\p{M}]+/u, '').toUpperCase();
  return (graphemes ? graphemes.segment(visible)[Symbol.iterator]().next().value?.segment : Array.from(visible)[0]) || '?';
}

export function editableProfileChanges(profile, name, color) {
  const changes = {};
  if (name !== profile.display_name) changes.display_name = name;
  if (color !== profile.avatar_color) changes.avatar_color = color;
  return changes;
}
