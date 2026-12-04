export function normalizeUsername(input) {
  if (typeof input !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_]{1,22}[A-Za-z0-9]$/.test(input)) return '';
  return input.toLowerCase();
}

export function formatUsername(input) {
  const username = normalizeUsername(input);
  return username ? '@' + username.toUpperCase() : '';
}

export function profilePath(input) {
  const username = normalizeUsername(input);
  return username ? '/u/' + username : '/community';
}
