// Email delivery is enabled only on the verified production origin and on
// loopback for development. Supabase still enforces confirmation and limits.
export const PUBLIC_AUTH_EMAIL_DELIVERY = true;
export const PRODUCTION_AUTH_ORIGIN = 'https://c-basecamp.netlify.app';

export function canRequestAuthEmails(origin, publicDelivery = PUBLIC_AUTH_EMAIL_DELIVERY) {
  if (typeof origin !== 'string' || !origin) return false;
  try {
    const url = new URL(origin);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) return false;
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    return loopback || (url.origin === PRODUCTION_AUTH_ORIGIN && publicDelivery === true);
  } catch {
    return false;
  }
}

export const EMAIL_RESEND_COOLDOWN_MS = 60000;

export function emailActionOutcome(result) {
  // Deliberately neutral for already registered, unregistered, or verified recipients.
  if (['user_already_exists', 'email_exists', 'user_not_found', 'email_not_found', 'email_not_confirmed', 'email_already_confirmed'].includes(result?.error?.code)) return null;
  return result?.error ?? null;
}
