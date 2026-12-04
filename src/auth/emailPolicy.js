// Hosted email registration and reset are opt-in. Keep false unless the
// project's mail delivery is verified to reach users with no card, no billing,
// and a hard stop at quota. This client-side policy is not an Auth/RLS boundary.
export const PUBLIC_AUTH_EMAIL_DELIVERY = false;

export function canRequestAuthEmails(origin, publicDelivery = PUBLIC_AUTH_EMAIL_DELIVERY) {
  if (typeof origin !== 'string' || !origin) return false;
  try {
    const url = new URL(origin);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) return false;
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    return loopback || (url.protocol === 'https:' && publicDelivery === true);
  } catch {
    return false;
  }
}
