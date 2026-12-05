// Run after starting npm run preview (BASE_URL may override its local URL).
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const destination = 'https://www.instagram.com/unidentate7';
const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH
  ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {});
const context = await browser.newContext({ baseURL });
const page = await context.newPage();
const signature = page.locator('.site-header .creator-signature');
const sprite = signature.locator('svg');
try {
  for (const width of [1440, 1280, 768, 430, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(signature).toHaveText('HYUN_DYO');
    const footerCredit = page.getByRole('contentinfo').getByRole('link', { name: 'HYUN_DYO', exact: true });
    await expect(footerCredit).toHaveAttribute('href', destination);
    if (width <= 900) {
      await expect(signature).toBeHidden();
      await expect(footerCredit).toBeVisible();
      continue;
    }
    await expect(signature).toBeVisible();
    await expect(page.locator('.header-nav').getByText('HYUN_DYO')).toHaveCount(0);
    const boxes = await page.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect().toJSON();
      return { pageWidth: document.documentElement.clientWidth, header: box('.site-header'),
        mark: box('.creator-signature'), search: box('.search-input-wrapper') };
    });
    assert(boxes.header.right <= boxes.pageWidth + 1 && boxes.mark.right <= boxes.pageWidth + 1, 'Header overflow: ' + width);
    assert(boxes.mark.right >= boxes.header.right - 10, 'Signature not on right: ' + width);
    if (width > 900) assert(boxes.mark.top <= boxes.header.top + 2);
    assert(boxes.mark.right <= boxes.search.left || boxes.mark.left >= boxes.search.right
      || boxes.mark.bottom <= boxes.search.top || boxes.mark.top >= boxes.search.bottom, 'Search overlap: ' + width);
    await expect(sprite).toHaveCSS('animation-name', width > 900 ? 'creator-signature-crawl' : 'none');
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  // Wait for a real complete animation iteration, not merely an animation name.
  const iteration = await sprite.evaluate((svg) => {
    const start = performance.now();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('No animation iteration event')), 11000);
      svg.addEventListener('animationiteration', (event) => {
        if (event.animationName !== 'creator-signature-crawl') return;
        clearTimeout(timer); resolve({ elapsed: performance.now() - start, duration: event.elapsedTime });
      });
    });
  });
  assert(iteration.duration >= 8.35);
  await signature.hover();
  await expect(sprite).toHaveCSS('animation-play-state', 'paused');
  await page.mouse.move(5, 110);
  // Desktop header Tab order is routing, Account controls, then the creator link.
  await page.locator('.site-header .header-auth > a, .site-header .header-auth > button').last().focus();
  await page.keyboard.press('Tab');
  await expect(signature).toBeFocused();
  await expect(signature).toHaveCSS('outline-style', 'solid');
  // Intercept only the network response; the genuine browser popup still navigates to the exact link.
  await context.route(destination, (route) => route.fulfill({ contentType: 'text/html', body: '<title>Instagram link test</title>' }));
  const popupPromise = page.waitForEvent('popup');
  await signature.click();
  const popup = await popupPromise;
  await popup.waitForURL(destination);
  assert(!page.isClosed());
  assert.equal(new URL(page.url()).pathname, '/');
  await popup.close();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(sprite).toHaveCSS('animation-name', 'none');
  await expect(sprite).toHaveCSS('opacity', '0.74');
  await expect(signature).toHaveAttribute('target', '_blank');
  await expect(signature).toHaveAttribute('rel', 'noopener noreferrer');
  console.log('Creator signature browser checks passed (link popup intercepted; Instagram profile itself not fetched).');
} finally {
  await browser.close();
}
