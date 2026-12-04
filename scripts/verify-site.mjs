import { chromium } from 'playwright';
import http from 'http';

const PORT = 3002;
const BASE_URL = `http://localhost:${PORT}`;

function waitForServer(url, maxAttempts = 30) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const check = () => {
      http.get(url, (res) => {
        if (res.statusCode === 200) resolve();
        else { attempts++; if (attempts < maxAttempts) setTimeout(check, 500); else reject(new Error('Server not ready')); }
      }).on('error', () => {
        attempts++;
        if (attempts < maxAttempts) setTimeout(check, 500);
        else reject(new Error('Server connection failed'));
      });
    };
    check();
  });
}

async function runTests() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    errors.push(err.message);
  });

  try {
    // Wait for preview server
    console.log('Waiting for preview server...');
    await waitForServer(BASE_URL);
    console.log('Server ready!');

    // Test 1: Homepage loads
    console.log('\n=== Test 1: Homepage ===');
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForLoadState('domcontentloaded');
    await page.waitForFunction(() => document.querySelector('h1') !== null, { timeout: 30000 });
    const title = await page.title();
    console.log(`Title: ${title}`);
    const h1 = await page.locator('h1').first().textContent();
    console.log(`H1: ${h1}`);
    if (!title || !h1) throw new Error('Homepage did not render');

    // Test 2: Search bar present
    console.log('\n=== Test 2: Search Bar ===');
    const searchInput = page.locator('#search-input');
    await searchInput.waitFor({ state: 'visible', timeout: 5000 });
    const placeholder = await searchInput.getAttribute('placeholder');
    console.log(`Search placeholder: ${placeholder}`);

    // Test 3: Search functionality - type and get suggestions
    console.log('\n=== Test 3: Search Suggestions ===');
    await searchInput.fill('pointer');
    await page.waitForTimeout(300);
    const suggestions = page.locator('.suggestion-item');
    const count = await suggestions.count();
    console.log(`Suggestions found: ${count}`);
    if (count === 0) throw new Error('No suggestions for "pointer"');

    // Test 4: Navigate to search results
    console.log('\n=== Test 4: Search Results Page ===');
    await searchInput.fill('malloc');
    await page.waitForTimeout(300);
    await page.keyboard.press('Enter');
    await page.waitForURL('**/search**', { timeout: 5000 });
    await page.waitForLoadState('networkidle');
    const searchTitle = await page.title();
    console.log(`Search page title: ${searchTitle}`);
    const results = page.locator('.result-card');
    const resultCount = await results.count();
    console.log(`Result cards: ${resultCount}`);
    if (resultCount === 0) throw new Error('No search results for malloc');

    // Test 5: Click a result to go to topic page
    console.log('\n=== Test 5: Topic Page ===');
    await results.first().click();
    await page.waitForURL('**/topic/**', { timeout: 5000 });
    await page.waitForLoadState('networkidle');
    const topicTitle = await page.locator('h1').first().textContent();
    console.log(`Topic page title: ${topicTitle}`);
    if (!topicTitle) throw new Error('Topic page did not render');

    // Test 6: Explore page
    console.log('\n=== Test 6: Explore Page ===');
    await page.goto(`${BASE_URL}/explore`, { waitUntil: 'networkidle', timeout: 10000 });
    const exploreTitle = await page.locator('h1').first().textContent();
    console.log(`Explore page: ${exploreTitle}`);
    const categoryCards = await page.locator('.category-card').count();
    console.log(`Category cards: ${categoryCards}`);

    // Test 7: Index page
    console.log('\n=== Test 7: A-Z Index ===');
    await page.goto(`${BASE_URL}/index`, { waitUntil: 'networkidle', timeout: 10000 });
    const indexTitle = await page.locator('h1').first().textContent();
    console.log(`Index page: ${indexTitle}`);
    const indexGroups = await page.locator('.index-group').count();
    console.log(`Index groups: ${indexGroups}`);

    // Test 8: Ctrl+K shortcut
    console.log('\n=== Test 8: Cmd/Ctrl+K ===');
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+K' : 'Control+K');
    await page.waitForTimeout(200);
    const isOpen = await page.locator('.suggestions-dropdown').isVisible();
    console.log(`Search dropdown opened: ${isOpen}`);
    if (!isOpen) throw new Error('Cmd/Ctrl+K did not open search');

    // Test 9: Keyboard navigation in search
    console.log('\n=== Test 9: Keyboard Navigation ===');
    await page.keyboard.type('array');
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/search**', { timeout: 5000 });
    console.log('Keyboard nav + Enter works');

    // Test 10: Check console errors
    console.log('\n=== Test 10: Console Errors ===');
    console.log(`Errors captured: ${errors.length}`);
    for (const e of errors) console.log(`  - ${e}`);
    if (errors.length > 0) {
      // Filter out benign errors
      const realErrors = errors.filter(e => !e.includes('favicon') && !e.includes('manifest'));
      if (realErrors.length > 0) throw new Error(`Console errors: ${realErrors.join('; ')}`);
    }

    console.log('\n' + '='.repeat(50));
    console.log('ALL VERIFICATION TESTS PASSED!');
    console.log('='.repeat(50));
    return true;

  } catch (err) {
    console.error('\n❌ VERIFICATION FAILED:', err.message);
    throw err;
  } finally {
    await browser.close();
  }
}

runTests().then(() => process.exit(0)).catch(() => process.exit(1));