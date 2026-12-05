// Run only against a local C Basecamp Vite dev server. This replaces the SDK
// module with in-memory data and blocks requests to all external origins.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

export const notificationFixture = `
export const isAuthConfigured = true;
const now = new Date().toISOString();
const rows = [];
const calls = [];
const observers = new Set();
const chat = 'de133212-008e-4d5e-b493-b7861f46de2b';
let role = null;
let sequence = 0;
const session = () => role ? { user: {
  id: role + '-fixture', email: 'qa@example.invalid', app_metadata: { provider: 'email' },
  user_metadata: { display_name: 'Safe fallback' }
} } : null;
const signIn = (next) => {
  role = next;
  for (const callback of observers) callback(role ? 'SIGNED_IN' : 'SIGNED_OUT', session());
};
const pulse = () => window.dispatchEvent(new Event('basecamp-notifications-changed'));
const fixture = window.notificationQa = {
  calls, chat, signIn, pulse,
  add(kind, username, recipient = 'learner') {
    const id = String(++sequence);
    rows.unshift({
      id, event_id: id, kind, username, recipient, role: 'learner', display_name: username,
      conversation_id: kind === 'new_message' ? chat : null, created_at: now, read_at: null
    });
    pulse();
  },
};
const ok = (data = null) => ({ data, error: null });
const ownRows = () => rows.filter((row) => row.recipient === role);
const auth = {
  onAuthStateChange(callback) {
    observers.add(callback);
    queueMicrotask(() => callback('INITIAL_SESSION', session()));
    return { data: { subscription: { unsubscribe: () => observers.delete(callback) } } };
  },
  async signOut() { signIn(null); return ok(); }
};
export const loadSupabaseClient = async () => ({
  auth,
  from: () => ({ select: () => ({ eq: (_, id) => ({ maybeSingle: async () => ok({
    id, display_name: role === 'owner' ? 'HYUN_DYO' : 'Piyush',
    username: role === 'owner' ? 'hyun_dyo' : 'piyush_c', avatar_color: 'lavender', role
  }) }) }) }),
  async rpc(name, params = {}) {
    calls.push([name, params, role]);
    if (name === 'community_notification_count') return ok(ownRows().filter((row) => !row.read_at).length);
    if (name === 'community_notifications') return ok(ownRows()
      .filter((row) => !params.p_unread_only || !row.read_at)
      .map(({ recipient, ...row }) => row));
    if (name === 'community_respond_follow') {
      const i = rows.findIndex((row) => row.recipient === role && row.kind === 'follow_request' && row.username === params.p_username);
      if (i < 0) return ok(false);
      rows.splice(i, 1);
      return ok(true);
    }
    if (name === 'community_mark_notification_read') {
      const item = ownRows().find((row) => row.id === params.p_notification_id && row.event_id === params.p_event_id);
      if (item) item.read_at = now;
      return ok();
    }
    if (name === 'community_mark_all_notifications_read') {
      for (const row of ownRows()) row.read_at = now;
      return ok();
    }
    if (name === 'community_my_username') return ok(role === 'owner' ? 'hyun_dyo' : 'piyush_c');
    if (name === 'community_profile') return ok([{ username: params.p_username, display_name: params.p_username,
      role: 'learner', avatar_color: 'lavender' }]);
    return ok([]);
  }
});`;

export async function runNotificationScenario() {
  const $ = (s) => document.querySelector(s);
  const expired = (label) => new Error(label + ' at ' + location.pathname + location.search);
  const must = (value, label) => { if (!value) throw expired(label); };
  const until = async (condition, label) => {
    for (let i = 0; i < 120; i++) {
      if (condition()) return;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    throw expired(label);
  };
  const Q = window.notificationQa;
  const heart = () => $('[data-global-control="notifications"]');
  const panel = () => $('.global-notifications__panel');
  const unread = () => $('.global-notifications__count')?.textContent || '';
  const called = (name) => Q.calls.filter(([rpc]) => rpc === name);
  const row = (handle) => [...document.querySelectorAll('.global-notifications__panel .notice-inbox__entry')]
    .find((item) => item.textContent.includes('@' + handle.toUpperCase()));
  const button = (item, title) => [...item.querySelectorAll('button,a')].find((control) => control.textContent.trim().startsWith(title));
  const clickHeart = () => heart().click();

  await until(() => !!$('.header-auth--guest'), 'Guest header did not render');
  must(!heart() && !called('community_notification_count').length, 'Guest can see private notification control or count');
  Q.signIn('learner');
  await until(() => !!heart() && called('community_notification_count').length === 1, 'Single canonical count did not load');
  must(Boolean(heart().querySelector('svg.global-notifications__heart')), 'Expected the pixel heart icon');
  must(unread() === '' && heart().getAttribute('aria-label') === 'Notifications'
    && !heart().hasAttribute('data-unread-arrival'), 'Zero badge, inaccurate label or spurious arrival cue');

  clickHeart();
  await until(() => panel()?.textContent.includes('No notifications yet.'), 'Empty popover did not render');
  must(!called('community_mark_all_notifications_read').length, 'Opening the popover changed read state');
  clickHeart();
  await until(() => !panel(), 'Popover did not toggle closed');

  Q.add('follow_request', 'first_hiker');
  await until(() => unread() === '1', 'Single unread did not appear');
  must(heart().getAttribute('aria-label') === 'Notifications, 1 unread notification', 'Singular unread label is wrong');
  await until(() => heart().hasAttribute('data-unread-arrival'), 'First post-baseline arrival did not cue');
  await until(() => !heart().hasAttribute('data-unread-arrival'), 'Arrival cue did not end');
  window.dispatchEvent(new CustomEvent('ckb-motion-preference-change', { detail: true }));
  Q.add('follow_request', 'other_hiker');
  Q.add('follow_accepted', 'mountain_ace');
  Q.add('new_message', 'chat_peer');
  Q.add('new_follower', 'new_hiker');
  await until(() => unread() === '5', 'Multiple unread did not synchronize');
  must(!heart().hasAttribute('data-unread-arrival'), 'Pause Motion allowed an arrival cue');
  window.dispatchEvent(new CustomEvent('ckb-motion-preference-change', { detail: false }));
  clickHeart();
  await until(() => row('first_hiker') && row('other_hiker') && row('mountain_ace') && row('chat_peer') && row('new_hiker'),
    'All four existing event kinds should be usable');
  must(unread() === '5' && !called('community_mark_all_notifications_read').length, 'Opening marked notifications read');

  button(row('first_hiker'), 'Accept').click();
  await until(() => !row('first_hiker') && unread() === '4', 'Accept did not refresh shared count and rows');
  button(row('other_hiker'), 'Reject').click();
  await until(() => !row('other_hiker') && unread() === '3', 'Reject did not refresh shared count and rows');
  must(called('community_respond_follow').map(([, p]) => p.p_accept).join(',') === 'true,false', 'Incorrect follow RPCs');

  button(row('chat_peer'), 'Open').click();
  await until(() => location.pathname === '/messages' && new URLSearchParams(location.search).get('chat') === Q.chat
    && !panel() && unread() === '2', 'Open failed to navigate, close, and mark the existing chat notice read');
  clickHeart();
  await until(() => row('mountain_ace'), 'Global heart unavailable on Messages');
  button(row('mountain_ace'), 'Profile').click();
  await until(() => location.pathname === '/u/mountain_ace' && !panel() && unread() === '1',
    'Profile failed to navigate, close, and mark existing follow notice read');

  clickHeart();
  await until(() => !!$('.global-notifications__all'), 'Global heart unavailable on public profile');
  $('.global-notifications__all').click();
  await until(() => location.pathname === '/notifications' && !panel()
    && $('main .notice-inbox__tools button:nth-child(2):not(:disabled)'), 'View all did not open the existing full inbox');
  $('main .notice-inbox__tools button:nth-child(2)').click();
  await until(() => unread() === '', 'Full Notifications page read action did not refresh the global unread badge');

  history.back();
  await until(() => location.pathname === '/u/mountain_ace', 'Back did not return to the public profile');
  must(!panel(), 'Back restored a stale popover');
  history.forward();
  await until(() => location.pathname === '/notifications', 'Forward did not return to Notifications');
  must(!panel() && !!heart(), 'Forward restored a stale popover or dropped the heart');

  Q.add('new_message', 'private_peer');
  await until(() => unread() === '1', 'New learner alert did not arrive');
  Q.signIn('owner');
  await until(() => !unread() && Boolean($('.header-auth__owner-badge')), 'Unread count leaked across authenticated users');
  clickHeart();
  await until(() => panel()?.textContent.includes('No notifications yet.'), 'Owner empty popover reused learner rows');
  Q.signIn(null);
  await until(() => !heart() && !panel(), 'Logout left private controls behind');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import('@playwright/test');
  const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:5173/');
  assert(base.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)
    && base.pathname === '/' && !base.username && !base.password && !base.search && !base.hash,
    'Use a local Vite dev origin only');
  const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {});
  try {
    const context = await browser.newContext({ baseURL: base.origin, viewport: { width: 390, height: 852 }, serviceWorkers: 'block' });
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== base.origin) return route.abort();
      if (url.pathname === '/src/auth/supabaseClient.js') {
        return route.fulfill({ contentType: 'application/javascript', body: notificationFixture });
      }
      return route.continue();
    });
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForFunction(() => Boolean(window.notificationQa));
    await page.evaluate(runNotificationScenario);
    console.log('PASS global notification UI, existing routes/mutations, shared unread and account isolation (mock SDK; no backend).');
  } finally {
    await browser.close();
  }
}
