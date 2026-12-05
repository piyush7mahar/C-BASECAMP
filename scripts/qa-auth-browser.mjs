// Run against a separately started preview. Never run against production.
//
// Unconfigured preview (default, no provider variables in build):
//   node scripts/qa-auth-browser.mjs
//
// Dedicated staging project only:
//   QA_AUTH_MODE=staging-ui
//   BASE_URL=http://127.0.0.1:4173
//   QA_AUTH_STAGING_ORIGIN=http://127.0.0.1:4173
//   QA_AUTH_PROVIDER_ORIGIN=https://<dedicated-test-project>.supabase.co
// Use a dedicated hosted preview URL for BASE_URL and QA_AUTH_STAGING_ORIGIN
// to test the no-email hosted policy. A configured loopback staging preview
// exercises the local-development email forms without submitting valid data.
//
// staging-login additionally requires QA_AUTH_ALLOW_TEST_LOGIN=1, plus a
// pre-existing, verified, disposable staging fixture in QA_AUTH_TEST_EMAIL
// and QA_AUTH_TEST_PASSWORD. Supply them through the environment, not source.
// Never put a service-role key here. No credentials are accepted via arguments.
// This suite only allows password login, refresh and session logout against
// the exact approved staging provider. It does not change names, create accounts,
// request recovery mail or submit a new password. No browser traces/screenshots.
//
// Manual staging verification with dedicated test identities only:
// 1. On the configured loopback preview, create a disposable test account,
//    open the actual confirmation email link, and verify /auth/confirm displays
//    Email Verified with an Account link. Never send live mail in the automated suite.
// 2. Use the loopback preview to request recovery for that test mailbox;
//    open its provider-verified link and change the test password. Verify that
//    a normal logged-in session cannot use /reset-password without recovery.
// 3. Separately verify that an existing, unexpired provider recovery link for
//    the same app origin can still finish even when new emails are disabled.
// 4. On the hosted staging preview, sign in with a dedicated Google identity,
//    confirm the return to the staging app, and sign out.
// 5. Remove disposable fixtures using the test project's normal process.
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const mode = process.env.QA_AUTH_MODE || 'unconfigured';
assert(['unconfigured', 'staging-ui', 'staging-login'].includes(mode),
  'QA_AUTH_MODE must be unconfigured, staging-ui or staging-login');
const staging = mode.startsWith('staging-');
const testLogin = mode === 'staging-login';
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4173');
assert(['http:', 'https:'].includes(base.protocol) && base.pathname === '/' &&
  !base.search && !base.hash && !base.username && !base.password, 'BASE_URL must be a plain web origin');
const loopback = (host) => ['127.0.0.1', 'localhost', '[::1]'].includes(host);
// Expected policy, independent of the app implementation: hidden without
// configuration or on hosted origins; only configured local preview can show.
const emailFormsExpected = staging && loopback(base.hostname);
const resetHelpLink = emailFormsExpected ? 'Forgot password?' : 'Password reset help';
function approvalOrigin(input, name) {
  assert(input, `Set ${name} to the exact dedicated test origin`);
  const url = new URL(input);
  assert.equal(url.origin, input, `${name} must be an origin with no trailing slash or path`);
  assert(url.protocol === 'https:' || (url.protocol === 'http:' && loopback(url.hostname)),
    `${name} must use HTTPS or local loopback HTTP`);
  return url.origin;
}
let provider;
if (staging) {
  const approvedApp = approvalOrigin(process.env.QA_AUTH_STAGING_ORIGIN, 'QA_AUTH_STAGING_ORIGIN');
  assert.equal(base.origin, approvedApp, 'BASE_URL does not match the approved staging origin');
  provider = approvalOrigin(process.env.QA_AUTH_PROVIDER_ORIGIN, 'QA_AUTH_PROVIDER_ORIGIN');
  assert.notEqual(base.origin, provider, 'The staging app and auth provider must have distinct origins');
} else {
  assert(loopback(base.hostname), 'Unconfigured checks are limited to localhost');
}
const fixtureEmail = testLogin ? process.env.QA_AUTH_TEST_EMAIL : '';
const fixturePassword = testLogin ? process.env.QA_AUTH_TEST_PASSWORD : '';
if (testLogin) {
  assert.equal(process.env.QA_AUTH_ALLOW_TEST_LOGIN, '1',
    'Confirm use of a verified disposable staging fixture with QA_AUTH_ALLOW_TEST_LOGIN=1');
  assert(fixtureEmail && fixturePassword, 'Disposable staging fixture credentials are missing');
}

const launchOpts = process.env.CHROMIUM_EXECUTABLE_PATH
  ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {};
const browser = await chromium.launch(launchOpts);
const failures = [];
let passed = 0;
const noAccountServices = /account services are not configured/i;
const main = (page) => page.getByRole('main');
const heading = (page, name) => main(page).getByRole('heading', { name, exact: true });
const label = (page, name) => main(page).getByLabel(name, { exact: true });
const btn = (page, name) => main(page).getByRole('button', { name, exact: true });
const link = (page, name) => main(page).getByRole('link', { name, exact: true });
const pathname = (page) => new URL(page.url()).pathname;
const waitOn = async (page, path) => expect.poll(() => pathname(page)).toBe(path);
const safeFailure = (error) => {
  let value = String(error?.message || error);
  for (const secret of [fixtureEmail, fixturePassword].filter(Boolean)) {
    for (const form of new Set([secret, encodeURIComponent(secret), JSON.stringify(secret).slice(1, -1)])) {
      value = value.split(form).join('[test fixture redacted]');
    }
  }
  return value;
};

function isApprovedProviderRequest(u, method) {
  if (!staging || u.origin !== provider) return false;
  const path = u.pathname.replace(/\/$/, '');
  if (testLogin && path === '/rest/v1/profiles') {
    // Profile smoke-test uses only the signed-in user's explicit row query.
    // Supabase must separately enforce row-level security.
    return (method === 'GET' || method === 'OPTIONS') &&
      /^eq\.[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(u.searchParams.get('id') || '');
  }
  if (!path.startsWith('/auth/v1/')) return false;
  if (method === 'OPTIONS') return true;
  if (method === 'GET') return /^\/auth\/v1\/(settings|user|health)$/.test(path);
  if (!testLogin || method !== 'POST') return false;
  if (path === '/auth/v1/logout') return true;
  return path === '/auth/v1/token' && ['password', 'refresh_token'].includes(u.searchParams.get('grant_type'));
}

async function group(name, fn, { simulateProviderOutage = false } = {}) {
  const context = await browser.newContext({
    baseURL: base.origin, reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  const page = await context.newPage();
  const errors = [];
  const denied = [];
  let outageRequests = 0;
  page.on('pageerror', (error) => errors.push(safeFailure(error)));
  await context.route('**/*', async (route) => {
    const request = route.request();
    const u = new URL(request.url());
    const method = request.method();
    if (method === 'GET' && u.origin === 'https://fonts.googleapis.com' && u.pathname === '/css2') {
      // Auth flow behavior does not depend on external fonts. Keep this request local.
      await route.fulfill({ status: 200, contentType: 'text/css', body: '' });
      return;
    }
    if (u.origin === base.origin && ['GET', 'HEAD', 'OPTIONS'].includes(method) &&
      !u.pathname.startsWith('/auth/v1/')) {
      await route.continue();
      return;
    }
    if (simulateProviderOutage && u.origin === provider &&
      u.pathname === '/auth/v1/token' && u.searchParams.get('grant_type') === 'password' &&
      ['POST', 'OPTIONS'].includes(method)) {
      // This synthetic response never sends the fake fixture to the provider.
      const cors = {
        'access-control-allow-origin': base.origin,
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': request.headers()['access-control-request-headers'] || '*',
      };
      if (method === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: cors });
      } else {
        outageRequests++;
        await route.fulfill({ status: 503, headers: cors, json: { message: 'Synthetic provider outage' } });
      }
      return;
    }
    if (isApprovedProviderRequest(u, method)) {
      if (method === 'POST') {
        // Never forward a credential-bearing POST to a redirect destination.
        try {
          const response = await route.fetch({ maxRedirects: 0 });
          if (response.status() >= 300 && response.status() < 400) {
            denied.push('Auth provider attempted to redirect a staging POST');
            await route.abort('blockedbyclient');
          } else {
            await route.fulfill({ response });
          }
        } catch {
          denied.push('Approved staging provider POST failed');
          await route.abort('failed');
        }
      } else {
        await route.continue();
      }
      return;
    }
    // Don't permit auth requests to any other origin, or allow browser redirects
    // out of the approved application to Google or the production system.
    denied.push(`${method} ${u.origin}${u.pathname}`);
    await route.abort('blockedbyclient');
  });
  try {
    await fn(page);
    if (simulateProviderOutage) assert(outageRequests > 0, 'The outage fixture was never exercised');
    assert.deepEqual(errors, [], 'Unhandled browser errors');
    assert.deepEqual(denied, [], 'Unexpected or disallowed network calls');
    passed++;
    console.log(`PASS ${name}`);
  } catch (error) {
    failures.push(name);
    console.error(`FAIL ${name}: ${safeFailure(error)}`);
    if (denied.length) console.error('Network blocked:', safeFailure([...new Set(denied)].join('; ')));
  } finally {
    await context.close();
  }
}

async function visit(page, path) {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200, `App did not return an SPA document for ${path}`);
}

async function expectGoogleFirst(page, emailButtonName) {
  const google = btn(page, 'Continue with Google');
  await expect(google).toBeVisible();
  if (emailButtonName) {
    const email = btn(page, emailButtonName);
    await expect(email).toBeVisible();
    const emailElement = await email.elementHandle();
    assert(await google.evaluate((button, later) =>
      Boolean(button.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING), emailElement),
    'Google must precede the alternate email action in DOM/keyboard order');
    await emailElement?.dispose();
  }
}

async function logInForm(page) {
  await visit(page, '/login');
  await expect(heading(page, 'Log in')).toBeVisible();
  await expect(label(page, 'Email')).toBeVisible();
  await expect(label(page, 'Password')).toHaveAttribute('type', 'password');
  await expect(label(page, 'Email')).toHaveAttribute('autocomplete', /email|username/);
  await expect(label(page, 'Password')).toHaveAttribute('autocomplete', 'current-password');
  await expectGoogleFirst(page, 'Log in');
  await expect(link(page, resetHelpLink)).toBeVisible();
  if (staging) {
    await expect(main(page).getByText(noAccountServices)).toHaveCount(0);
    await expect(btn(page, 'Log in')).toBeEnabled();
  } else {
    await expect(main(page).getByText(noAccountServices)).toBeVisible();
    await expect(btn(page, 'Continue with Google')).toBeDisabled();
    await expect(btn(page, 'Log in')).toBeDisabled();
  }
}

try {
  await group('public navigation and log-in form', async (page) => {
    await visit(page, '/');
    const header = page.getByRole('banner');
    const login = header.getByRole('link', { name: /^log in$/i }).first();
    await expect(login).toBeVisible();
    await expect(header.getByRole('link', { name: /^your account$|^account$/i })).toHaveCount(0);
    await login.focus();
    await login.press('Enter');
    await waitOn(page, '/login');
    await expect(heading(page, 'Log in')).toBeVisible();
    await logInForm(page);
    await expect(page.getByRole('banner').getByRole('combobox')).toBeVisible();

    const brand = page.getByRole('banner').getByRole('link', { name: /c basecamp home/i });
    await expect(brand).toBeVisible();
    await brand.click();
    await waitOn(page, '/');
    await visit(page, '/topic/ptr-pointer');
    await expect(main(page).getByRole('heading', { name: 'pointer', exact: true })).toBeVisible();
  });

  await group('password visibility, sign-up and reset-request forms', async (page) => {
    await logInForm(page);
    const password = label(page, 'Password');
    // Local non-secret smoke-test text. Never submit it to a provider.
    if (staging) await password.fill('visibility-smoke-test-only');
    const toggle = btn(page, 'Show password');
    await expect(toggle).toBeEnabled();
    await expect(toggle).toHaveAttribute('aria-controls', await password.getAttribute('id'));
    await toggle.focus();
    await toggle.press('Space');
    await expect(password).toHaveAttribute('type', 'text');
    const hide = btn(page, 'Hide password');
    await expect(hide).toBeFocused();
    await hide.press('Enter');
    await expect(password).toHaveAttribute('type', 'password');
    if (staging) await expect(password).toHaveValue('visibility-smoke-test-only');

    await link(page, 'Sign up').click();
    await waitOn(page, '/signup');
    await expect(heading(page, 'Create your account')).toBeVisible();
    await expectGoogleFirst(page, emailFormsExpected ? 'Create account' : null);
    if (emailFormsExpected) {
      for (const field of ['Display name', 'Email', 'Password', 'Confirm password']) {
        await expect(label(page, field)).toBeVisible();
      }
      await expect(label(page, 'Password')).toHaveAttribute('autocomplete', 'new-password');
      await expect(label(page, 'Confirm password')).toHaveAttribute('type', 'password');
      // The invalid local fixture must fail before any account creation request.
      await label(page, 'Display name').fill('Local validation test');
      await label(page, 'Email').fill('invalid-email');
      await label(page, 'Password').fill('test-only-passphrase');
      await label(page, 'Confirm password').fill('not-the-same');
      await btn(page, 'Create account').press('Enter');
      await expect(label(page, 'Email')).toHaveAttribute('aria-invalid', 'true');
      await expect(label(page, 'Email')).toBeFocused();
      await expect(label(page, 'Confirm password')).toHaveAttribute('aria-invalid', 'true');
    } else {
      await expect(main(page).getByText(/open the production site to sign up with email/i)).toBeVisible();
      for (const field of ['Display name', 'Email', 'Password', 'Confirm password']) {
        await expect(label(page, field)).toHaveCount(0);
      }
      await expect(btn(page, 'Create account')).toHaveCount(0);
      if (!staging) {
        await expect(main(page).getByText(noAccountServices)).toBeVisible();
        await expect(btn(page, 'Continue with Google')).toBeDisabled();
      } else {
        await expect(btn(page, 'Continue with Google')).toBeEnabled();
      }
    }

    await logInForm(page);
    await link(page, resetHelpLink).click();
    await waitOn(page, '/forgot-password');
    await expect(heading(page, 'Reset password')).toBeVisible();
    if (emailFormsExpected) {
      await expect(label(page, 'Email')).toBeVisible();
      await expect(btn(page, 'Send reset link')).toBeVisible();
      // This invalid local fixture must not generate a recovery email.
      await label(page, 'Email').fill('invalid-email');
      await btn(page, 'Send reset link').press('Enter');
      await expect(label(page, 'Email')).toHaveAttribute('aria-invalid', 'true');
      await expect(label(page, 'Email')).toBeFocused();
    } else {
      await expect(main(page).getByText(/If you signed up with Google/i)).toBeVisible();
      await expect(label(page, 'Email')).toHaveCount(0);
      await expect(btn(page, 'Send reset link')).toHaveCount(0);
      await expect(link(page, 'Back to log in')).toBeVisible();
      if (!staging) await expect(main(page).getByText(noAccountServices)).toBeVisible();
    }
  });

  await group('protected account and password-reset gate', async (page) => {
    await visit(page, '/account');
    if (staging) {
      await waitOn(page, '/login');
      assert.equal(new URL(page.url()).searchParams.get('next'), '/account',
        'Signed-out account access should preserve the safe return destination');
    } else {
      await waitOn(page, '/account');
      await expect(heading(page, 'Your account')).toBeVisible();
      await expect(main(page).getByText(noAccountServices)).toBeVisible();
    }
    await expect(label(page, 'Display name')).toHaveCount(0);
    await expect(btn(page, 'Log out')).toHaveCount(0);

    await visit(page, '/reset-password');
    await expect(heading(page, 'Create new password')).toBeVisible();
    await expect(label(page, 'New password')).toHaveCount(0);
    await expect(btn(page, 'Update password')).toHaveCount(0);
    if (staging) {
      await expect(main(page).getByText(/invalid|expired|not valid/i).first()).toBeVisible();
      await link(page, emailFormsExpected ? 'Request a new reset link' : 'Password reset help').click();
      await waitOn(page, '/forgot-password');
    } else {
      await expect(main(page).getByText(noAccountServices)).toBeVisible();
    }
  });

  await group('authentication callback without a valid provider response', async (page) => {
    await visit(page, '/auth/callback'); // No OAuth code, token, or credentials supplied.
    await expect(heading(page, staging ? 'Sign-in link not accepted' : 'Confirm your account')).toBeVisible();
    await expect(btn(page, 'Log out')).toHaveCount(0);
    if (!staging) {
      await expect(main(page).getByText(noAccountServices)).toBeVisible();
    } else {
      await expect(main(page).getByText(/invalid|expired|unable|failed|did not|could not|no confirmation|missing|not valid|open the link/i).first())
        .toBeVisible();
    }
  });

  if (staging) {
    await group('synthetic provider outage preserves public browsing', async (page) => {
      await logInForm(page);
      await label(page, 'Email').fill('local-fixture@example.invalid');
      await label(page, 'Password').fill('not-a-real-password');
      await btn(page, 'Log in').press('Enter');
      await expect(main(page).getByRole('alert')).toBeVisible({ timeout: 15_000 });
      await waitOn(page, '/login');
      await expect(main(page).getByText(/synthetic provider outage/i)).toHaveCount(0);
      await page.getByRole('banner').getByRole('link', { name: /c basecamp home/i }).click();
      await waitOn(page, '/');
      await visit(page, '/topic/ptr-pointer');
      await expect(main(page).getByRole('heading', { name: 'pointer', exact: true })).toBeVisible();
    }, { simulateProviderOutage: true });
  }

  if (testLogin) {
    await group('disposable staging fixture: profile, session persistence and logout', async (page) => {
      // An external return URL must not become the post-login destination.
      await visit(page, '/login?next=https%3A%2F%2Fexample.invalid%2F');
      await waitOn(page, '/login');
      await label(page, 'Email').fill(fixtureEmail);
      await label(page, 'Password').fill(fixturePassword);
      await btn(page, 'Log in').press('Enter');
      await waitOn(page, '/account');
      await expect(heading(page, 'Your account')).toBeVisible();
      await expect(label(page, 'Display name')).toBeVisible();
      await expect(btn(page, 'Save name')).toBeVisible();
      await expect(main(page).getByText(fixtureEmail, { exact: true })).toBeVisible();
      const accountButton = page.getByRole('banner').getByRole('button', { name: 'Account', exact: true });
      await accountButton.press('Enter');
      await expect(accountButton).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('banner').getByRole('link', { name: 'Profile', exact: true })).toHaveAttribute('href', '/account');
      await accountButton.press('Escape');
      await expect(accountButton).toHaveAttribute('aria-expanded', 'false');
      await expect(accountButton).toBeFocused();
      await page.reload();
      await waitOn(page, '/account');
      await expect(main(page).getByText(fixtureEmail, { exact: true })).toBeVisible();
      // A regular sign-in session is not an authorized password-recovery session.
      await visit(page, '/reset-password');
      await expect(main(page).getByText(/invalid|expired/i).first()).toBeVisible();
      await expect(label(page, 'New password')).toHaveCount(0);
      await visit(page, '/account');
      await waitOn(page, '/account');
      await btn(page, 'Log out').press('Enter');
      await expect(btn(page, 'Log out')).toHaveCount(0);
      await visit(page, '/account');
      await waitOn(page, '/login');
    });
  }
  assert.deepEqual(failures, [], `${passed} auth browser groups passed in ${mode}`);
  console.log(`Auth browser QA passed: ${passed} groups (${mode}).`);
} finally {
  await browser.close();
}
