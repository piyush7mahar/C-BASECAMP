// Run against local Vite dev (npm run dev -- --host 127.0.0.1), not production.
// Replaces only the browser's development SDK module. No real Auth calls.
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:5173/');
assert(base.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)
  && base.pathname === '/' && !base.username && !base.password, 'Use a local dev origin');
const sdk = `
export const isAuthConfigured = true;
let role = null;
const observers = new Set();
const session = () => role ? {user:{id:role+'-fixture',email:'fixture@example.test',
  user_metadata:{display_name:'HYUN_DYO'},app_metadata:{provider:'email'}}} : null;
window.setHeaderFixtureRole = (next) => {
  role = next;
  for (const report of observers) report(next ? 'SIGNED_IN' : 'SIGNED_OUT', session());
};
const auth = { onAuthStateChange(report) {
  observers.add(report);
  queueMicrotask(() => report('INITIAL_SESSION', session()));
  return {data:{subscription:{unsubscribe:()=>observers.delete(report)}}};
}};
export const loadSupabaseClient = async () => ({
  auth,
  from:()=>({select:()=>({eq:(_,id)=>({maybeSingle:async()=>({
    data:{id,display_name:'HYUN_DYO',username:id.split('-')[0],avatar_color:'lavender',role},
    error:null
  })})})}),
  rpc:async()=>({data:0,error:null})
});`;

const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH
  ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {});
const context = await browser.newContext({ baseURL: base.origin, reducedMotion: 'reduce', serviceWorkers: 'block' });
await context.route('**/*', async (route) => {
  const url = new URL(route.request().url());
  if (url.origin !== base.origin) return route.abort();
  if (url.pathname === '/src/auth/supabaseClient.js') {
    return route.fulfill({ contentType: 'application/javascript', body: sdk });
  }
  return route.continue();
});
const page = await context.newPage();
const header = page.locator('.site-header');
const credit = header.locator('.creator-signature');
const badge = header.locator('.header-auth__owner-badge');
const account = header.getByRole('button', { name: 'Account', exact: true });
const menu = header.getByRole('button', { name: 'Menu', exact: true });
const search = header.getByRole('combobox', { name: 'Search C Basecamp', exact: true });

async function assertHeader(role, width) {
  await expect(credit).toHaveCount(1);
  await expect(credit).toHaveAttribute('href', 'https://www.instagram.com/unidentate7');
  if (role === 'owner' || width > 900) {
    await expect(credit).toBeVisible();
    await expect(credit).toHaveText('HYUN_DYO');
  } else await expect(credit).toBeHidden();
  if (role === 'owner') await expect(badge).toBeVisible();
  else await expect(badge).toHaveCount(0);
  if (role === 'guest') {
    await expect(header.getByRole('link', { name: 'Log in', exact: true })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Sign up', exact: true })).toBeVisible();
    await expect(account).toHaveCount(0);
  } else await expect(account).toBeVisible();
  if (width <= 900) await expect(menu).toBeVisible();
  else await expect(header.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(search).toBeVisible();
  const geometry = await header.evaluate((node) => {
    const selectors = ['.basecamp-logo', '.creator-signature', '.header-auth__owner-badge',
      '.header-compact-toggle', '.header-nav', '.global-control-trigger', '.header-auth--guest > a', '#search-input'];
    const controls = Array.from(node.querySelectorAll(selectors.join(',')))
      .filter((item) => item.getClientRects().length)
      .map((item) => [item.className || item.id, item.getBoundingClientRect().toJSON()]);
    return { controls, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      height: node.querySelector('.header-container').getBoundingClientRect().height,
      vw: document.documentElement.clientWidth };
  });
  assert(geometry.overflow <= 1, `${role} ${width}: document overflow`);
  const {controls: boxes, vw} = geometry;
  for (const [i, [name, rect]] of boxes.entries()) {
    assert(rect.left >= -1 && rect.right <= vw + 1, `${role} ${width}: clipped ${name}`);
    for (const [other, adjacent] of boxes.slice(i + 1)) {
      assert(rect.right <= adjacent.left + 1 || adjacent.right <= rect.left + 1 ||
        rect.bottom <= adjacent.top + 1 || adjacent.bottom <= rect.top + 1,
        `${role} ${width}: ${name} intersects ${other}`);
    }
  }
  if (role === 'owner' && width <= 900) {
    await expect(search).toHaveCSS('font-size', '16px');
    assert((await credit.boundingBox()).height >= 44 && (await search.boundingBox()).height >= 44);
    assert(geometry.height <= 104, 'Owner controls must fit two compact rows plus the safe area');
  }
}

try {
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => typeof window.setHeaderFixtureRole)).toBe('function');
  for (const role of ['guest', 'learner', 'owner']) {
    await page.evaluate((value) => window.setHeaderFixtureRole(value === 'guest' ? null : value), role);
    if (role === 'owner') await expect(header).toHaveAttribute('data-authenticated-owner', '');
    for (const width of [320, 359, 360, 361, 374, 375, 389, 390, 393, 412, 430, 479, 480, 599,
      600, 619, 620, 621, 767, 768, 819, 820, 899, 900, 901, 902, 956, 1023, 1024, 1150, 1151, 1440, 1920]) {
      await page.setViewportSize({ width, height: 820 });
      await assertHeader(role, width);
    }
    await page.setViewportSize({ width: 393, height: 852 });
    await menu.click();
    await expect(header.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
    await menu.click();
    if (role !== 'guest') {
      await account.click();
      const profile = header.getByRole('link', { name: 'My Profile', exact: true });
      await expect(profile).toBeVisible();
      if (role === 'owner') {
        const panel = await header.locator('.header-auth__panel').boundingBox();
        assert(panel.y >= (await credit.boundingBox()).y + 44, 'Account panel covers the owner handle');
      }
      await account.click();
    }
    await search.fill('malloc');
    await expect(header.getByRole('listbox')).toBeVisible();
    for (const [width, height] of [[852, 393], [956, 440], [393, 852]]) {
      await page.setViewportSize({ width, height });
      await assertHeader(role, width);
      await expect(search).toHaveValue('malloc');
    }
    await search.press('Enter');
    await expect(page).toHaveURL('/search?q=malloc');
    await header.getByRole('link', { name: 'C Basecamp home' }).click();
    await expect(search).toHaveValue('');
    console.log(`PASS ${role}: 33 widths and live rotation`);
  }
} finally {
  await browser.close();
}
