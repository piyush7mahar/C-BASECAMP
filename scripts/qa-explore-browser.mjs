// Run against a running Vite preview (or another local SPA host), not file://:
// npm run preview -- --host 127.0.0.1
// node scripts/qa-explore-browser.mjs
// Optional: BASE_URL, CHROMIUM_EXECUTABLE_PATH, QA_ONLY (comma-separated groups).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, expect } from '@playwright/test';
import { getCategoryUrl, getExploreCategories } from '../src/data/exploreCategories.js';
import { buildSearchEngine } from '../src/utils/search.js';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const { index } = JSON.parse(fs.readFileSync(new URL('../src/data/search-index.json', import.meta.url)));
const byId = new Map(index.map((topic) => [topic.id, topic]));
const search = buildSearchEngine(index);
const catalog = getExploreCategories(index);
const selection = (process.env.QA_ONLY || '').split(',').map((name) => name.trim()).filter(Boolean);
const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH
  ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {});
const failed = [];
let passed = 0;
const normalize = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase();
const closeToTop = async (page) => expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
const visit = async (page, path) => {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200, `SPA entry failed for ${path}`);
};
const pageTopic = (page) => page.locator('.lesson-header h1');
const resultCards = (page) => page.locator('a.result-card');
const searchInput = (page) => page.getByRole('combobox');
const searchPanel = (page) => page.getByRole('listbox');
const filterGroup = (page, index) => page.locator('.filters .filter-group').nth(index);
const brand = (page) => page.getByRole('link', { name: /c basecamp home/i });

async function section(name, callback, contextOptions = {}) {
  if (selection.length && !selection.includes(name)) return;
  const context = await browser.newContext({
    baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...contextOptions,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    const isSameOrigin = (message.location().url || '').startsWith(new URL(baseURL).origin);
    if (isSameOrigin && message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.url().startsWith(new URL(baseURL).origin) && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  try {
    await callback(page, context);
    assert.deepEqual(errors, [], 'Browser errors');
    passed++;
    console.log(`PASS ${name}`);
  } catch (error) {
    failed.push(name);
    console.error(`FAIL ${name}: ${error.stack || error}`);
  } finally {
    await context.close();
  }
}

const verifyTopic = async (page, topic) => {
  assert(topic, 'Topic is missing from the index');
  if (new URL(page.url()).pathname !== `/topic/${topic.id}`) {
    await expect.poll(() => new URL(page.url()).pathname).toBe(`/topic/${topic.id}`);
  }
  await expect(pageTopic(page)).toHaveText(topic.title);
};

const selectedOption = async (page) => {
  const option = searchPanel(page).getByRole('option', { selected: true });
  await expect(option).toHaveCount(1);
  await expect(option).toBeVisible();
  const id = await option.getAttribute('id');
  assert(id, 'Highlighted option lacks its ARIA target ID');
  await expect(searchInput(page)).toHaveAttribute('aria-activedescendant', id);
  return option;
};

try {
  await section('header', async (page) => {
    await visit(page, '/explore');
    const input = searchInput(page);
    const panel = searchPanel(page);
    await input.focus();
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveAttribute('aria-controls', (await panel.getAttribute('id')) || '');
    await expect(panel.getByRole('option')).toHaveCount(8); // five popular + three quick paths; no recent in new context
    assert(!/recent/i.test(await panel.innerText()), 'Shown an empty Recent group');
    await input.fill('poin');
    const suggestions = search.getSuggestions('poin', 8);
    assert(suggestions.length >= 3, 'Fixture query needs three suggestions');
    await expect(panel.getByRole('option')).toHaveCount(suggestions.length);
    await expect(panel.getByRole('option').first()).toContainText(suggestions[0].title);
    await input.click();
    await expect(panel).toBeVisible();
    await page.getByRole('main').locator('h1').click();
    await expect(panel).toBeHidden();
    await expect(input).toHaveValue('poin');

    await input.click();
    await expect(panel).toBeVisible();
    await input.press('Escape');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
    await expect(input).toHaveValue('poin');

    await input.click();
    const optionCount = await panel.getByRole('option').count();
    let tabs = 0;
    while (await panel.isVisible() && tabs <= optionCount + 3) {
      await page.keyboard.press('Tab');
      tabs++;
    }
    await expect(panel).toBeHidden();
    assert(await page.evaluate(() => !document.querySelector('.search-wrapper')?.contains(document.activeElement)),
      'Tab dismissed the panel without leaving the search component');
    await expect(input).toHaveValue('poin');

    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k');
    await expect(input).toBeFocused();
    await expect(panel).toBeVisible();
    await input.press('ArrowDown');
    const first = await selectedOption(page);
    await expect(first).toContainText(suggestions[0].title);
    await input.press('ArrowDown');
    await expect(await selectedOption(page)).toContainText(suggestions[1].title);
    await input.press('ArrowUp');
    await expect(await selectedOption(page)).toContainText(suggestions[0].title);
    await expect(input).toBeFocused();
    await input.press('Enter');
    await expect(panel).toBeHidden();
    await verifyTopic(page, byId.get(suggestions[0].id));

    await input.focus();
    await input.fill('printf');
    const top = search.getSuggestions('printf', 8)[0];
    await panel.getByRole('option').first().click();
    await expect(panel).toBeHidden();
    await verifyTopic(page, byId.get(top.id));

    // With no highlighted option, Enter is a valid form submission.
    await input.click();
    await input.fill('pointer');
    await input.press('Enter');
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('pointer');
    await expect(resultCards(page).first()).toBeVisible();
    await expect(panel).toBeHidden();

    // The actual Search submit control must be available to keyboard users.
    const submit = page.locator('.search-wrapper').getByRole('button', { name: /^submit site search$/i }).first();
    await expect(submit).toBeVisible();
    assert.notEqual(await submit.getAttribute('tabindex'), '-1', 'Search submit button removed from tab order');

    await input.click();
    await input.fill('');
    await expect(panel.getByRole('group', { name: /recent/i })).toBeVisible();
    await expect(panel.getByRole('group', { name: /recent/i }).getByRole('option', { name: /pointer/i })).toBeVisible();
    const browse = panel.getByRole('option', { name: /browse all topics/i });
    await browse.click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/explore');
    await expect(panel).toBeHidden();
  });

  await section('compact-header', async (page) => {
    for (const [width, height] of [[320, 568], [390, 844], [600, 360], [768, 1024], [820, 550]]) {
      await page.setViewportSize({ width, height });
      await visit(page, '/explore');
      const menu = page.getByRole('button', { name: /^menu$/i });
      const nav = page.getByRole('navigation', { name: /main navigation/i });
      const search = searchInput(page);
      await expect(menu).toBeVisible();
      await expect(nav).toBeHidden();
      await expect(search).toBeVisible();
      assert((await search.boundingBox()).height >= 44);
      assert((await menu.boundingBox()).height >= 44);
      await menu.click();
      await expect(nav).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      for (const name of [/^learn$/i, /^reference$/i, /^programs$/i, /^a–z$/i]) {
        await expect(nav.getByRole('link', { name })).toBeVisible();
      }
      await page.keyboard.press('Escape');
      await expect(nav).toBeHidden();
      await expect(menu).toBeFocused();
      await search.fill('pointer');
      await expect(searchPanel(page)).toBeVisible();
      await search.press('Enter');
      await expect.poll(() => new URL(page.url()).search).toBe('?q=pointer');
      await expect(search).toHaveCount(1);
      await expect(page.locator('main form[role="search"]')).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    }
  });

  await section('search', async (page) => {
    const input = searchInput(page);
    const cards = resultCards(page);
    const typeGroup = filterGroup(page, 0);
    const catGroup = filterGroup(page, 1);
    const levelGroup = filterGroup(page, 2);
    const chip = (group, name) => group.getByRole('button', { name, exact: true });
    const main = page.getByRole('main');
    const activeUrl = async (path) => expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search).toBe(path);
    const submit = async (query) => { await input.fill(query); await input.press('Enter'); };
    const verifyCategory = async (name, type = '', difficulty = '') => {
      const entry = catalog.find((cat) => cat.name === name);
      assert(entry, name);
      const expected = entry.topics.filter((item) => (!type || item.type === type)
        && (!difficulty || item.difficulty === difficulty));
      await expect(chip(catGroup, name)).toHaveAttribute('aria-pressed', 'true');
      await expect(main.getByRole('heading', { name, exact: true, level: 1 })).toBeVisible();
      await expect(input).toHaveValue('');
      await expect(cards).toHaveCount(expected.length);
      const hrefs = await cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')).sort());
      assert.deepEqual(hrefs, expected.map((item) => item.route || `/topic/${item.id}`).sort());
    };

    await visit(page, '/');
    await submit('  else  ');
    await activeUrl('/search?q=else');
    await expect(input).toHaveValue('else');
    const originalHistory = await page.evaluate(() => history.length);
    await submit('else');
    assert.equal(await page.evaluate(() => history.length), originalHistory, 'Repeated submit added history');
    await brand(page).click();
    await activeUrl('/');
    await expect(input).toHaveValue('');
    await page.goBack();
    await expect(input).toHaveValue('else');

    await submit('malloc');
    await expect(cards.first()).toBeVisible();
    await cards.first().click();
    await expect(pageTopic(page)).toBeVisible();
    await expect(input).toHaveValue('');
    await page.goBack();
    await expect(input).toHaveValue('malloc');
    await submit('Pointers');
    await expect(cards.first()).toBeVisible();
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Reference' }).click();
    await activeUrl('/explore');
    await expect(input).toHaveValue('');

    await submit('Fundamentals');
    await expect(cards.filter({ has: page.locator('.result-category', { hasText: /^Fundamentals$/ }) })).toHaveCount(5);
    await chip(catGroup, 'Control Flow').click();
    await activeUrl('/search?category=Control%20Flow');
    await verifyCategory('Control Flow');
    await page.goBack();
    await expect(input).toHaveValue('Fundamentals');
    await page.goForward();
    await verifyCategory('Control Flow');
    await chip(catGroup, 'All').click();
    await activeUrl('/search');
    await expect(main.getByRole('heading', { name: 'Browse all topics', level: 1 })).toBeVisible();
    await expect(cards).toHaveCount(index.length);
    for (const name of ['Fundamentals', 'Control Flow', 'Arrays', 'Pointers', 'Functions', 'File Handling',
      'Recursion', 'Standard Library', 'Algorithms', 'Errors']) {
      await chip(catGroup, name).click();
      await activeUrl(getCategoryUrl(name));
      await verifyCategory(name);
    }
    await chip(catGroup, 'Pointers').click();
    await chip(typeGroup, 'Concept').click();
    await activeUrl('/search?category=Pointers&type=concept');
    await verifyCategory('Pointers', 'concept');
    await chip(levelGroup, 'advanced').click();
    await activeUrl('/search?category=Pointers&type=concept&difficulty=advanced');
    await verifyCategory('Pointers', 'concept', 'advanced');
    await expect(chip(levelGroup, 'advanced')).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await verifyCategory('Pointers', 'concept', 'advanced');
    await page.goBack();
    await verifyCategory('Pointers', 'concept');
    await page.goForward();
    await verifyCategory('Pointers', 'concept', 'advanced');
    await chip(typeGroup, 'All').click();
    await verifyCategory('Pointers', '', 'advanced');
    await main.getByRole('button', { name: 'Clear filters', exact: true }).click();
    await activeUrl('/search?category=Pointers');
    await verifyCategory('Pointers');

    await visit(page, '/search?category=Fundamentals&type=algorithm');
    await expect(main.locator('.category-total')).toHaveText('5 topics');
    await expect(main.getByRole('group', { name: 'Active filters' }).getByRole('status')).toHaveText('0 matching topics');
    await expect(main.locator('.filter-empty')).toBeVisible();
    const clearType = main.getByRole('button', { name: 'Clear type filter' });
    await expect(clearType).toContainText('Type: Algorithm');
    await clearType.click();
    await activeUrl('/search?category=Fundamentals');
    await verifyCategory('Fundamentals');
    await expect(main.getByRole('group', { name: 'Active filters' })).toHaveCount(0);
    await chip(typeGroup, 'Lesson').click();
    await verifyCategory('Fundamentals', 'lesson');
    await chip(levelGroup, 'beginner').click();
    await chip(typeGroup, 'All').click();
    await activeUrl('/search?category=Fundamentals&difficulty=beginner');
    await chip(typeGroup, 'Algorithm').click();
    await chip(levelGroup, 'All').click();
    await activeUrl('/search?category=Fundamentals&type=algorithm');
    await chip(catGroup, 'Control Flow').click();
    await activeUrl('/search?category=Control%20Flow');
    await verifyCategory('Control Flow');
    await chip(typeGroup, 'Keyword').click();
    await verifyCategory('Control Flow', 'keyword');
    await submit('malloc');
    await activeUrl('/search?q=malloc');

    await visit(page, '/search?q=malloc&type=function&difficulty=intermediate');
    await expect(chip(typeGroup, 'Function')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(levelGroup, 'intermediate')).toHaveAttribute('aria-pressed', 'true');
    const refined = search.search('malloc', { limit: index.length, typeFilter: 'function', difficultyFilter: 'intermediate' }).results;
    await expect(cards).toHaveCount(refined.length);
    await main.getByRole('button', { name: 'Clear filters', exact: true }).click();
    await activeUrl('/search?q=malloc');
    await expect(input).toHaveValue('malloc');
    await main.getByRole('link', { name: 'Clear search', exact: true }).click();
    await activeUrl('/search');
    await expect(input).toHaveValue('');

    await visit(page, '/search?category=file-handling');
    await verifyCategory('File Handling');
    await visit(page, '/search?category=Pointers&type=operator');
    await expect(main.getByText('No results match these filters.')).toBeVisible();
    await expect(cards).toHaveCount(0);
    await visit(page, '/search?category=not-a-category');
    await expect(main.getByRole('heading', { name: 'Category not found' })).toBeVisible();
    await expect(cards).toHaveCount(0);
    await submit('##invalid_squashzzq_777==');
    await expect(main.locator('.no-results')).toBeVisible();
    await expect(cards).toHaveCount(0);

    await visit(page, '/search');
    for (const value of ['keyword', 'function', 'operator', 'header', 'lesson', 'concept', 'example', 'program',
      'error', 'data-structure', 'algorithm', 'question', 'comparison', 'practice', 'project', 'glossary']) {
      const name = value.charAt(0).toUpperCase() + value.slice(1);
      await chip(typeGroup, name).click();
      await activeUrl(`/search?type=${value}`);
      await expect(chip(typeGroup, name)).toHaveAttribute('aria-pressed', 'true');
      const matches = index.filter((item) => item.type === value);
      await expect(cards).toHaveCount(matches.length);
      await expect(main.locator('.category-total')).toHaveText(`${index.length} topics`);
      await expect(main.getByRole('group', { name: 'Active filters' }).getByRole('status'))
        .toHaveText(`${matches.length} matching ${matches.length === 1 ? 'topic' : 'topics'}`);
    }
    await chip(typeGroup, 'All').click();
    await activeUrl('/search');
    await expect(cards).toHaveCount(index.length);
  });

  await section('explore', async (page) => {
    await visit(page, '/explore');
    await expect(page.locator('.category-card')).toHaveCount(catalog.length);
    assert(catalog.length > 0, 'No categories found in catalog');
    for (const { name, topics } of catalog) {
      assert(topics.length, `Empty category ${name}`);
      const href = getCategoryUrl(name);
      const card = page.locator('.category-card').filter({ has: page.getByRole('heading', { name, exact: true }) });
      await expect(card).toHaveAttribute('href', href);
      await expect(card.locator('.category-count')).toContainText(new RegExp(`^\\s*${topics.length}\\s+topics?\\b`, 'i'));
      await card.click();
      await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search)
        .toBe(new URL(href, baseURL).pathname + new URL(href, baseURL).search);
      await expect(resultCards(page)).toHaveCount(topics.length);
      const links = await resultCards(page).evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
      const expectedRoutes = links.map((link) => topics.find((topic) =>
        link === topic.route || link === `/topic/${topic.id}`)?.id);
      assert(expectedRoutes.every(Boolean), `${name}: found an out-of-category result`);
      assert.deepEqual(expectedRoutes.sort(), topics.map(({ id }) => id).sort(), `${name}: wrong topics`);
      const firstId = topics.find((topic) => links[0] === topic.route || links[0] === `/topic/${topic.id}`)?.id;
      await resultCards(page).first().click();
      await verifyTopic(page, byId.get(firstId));
      await page.goBack();
      await expect(resultCards(page)).toHaveCount(topics.length);
      await page.goBack();
      await expect(page.locator('.category-card')).toHaveCount(catalog.length);
    }
  });

  await section('lessons', async (page, context) => {
    const sampleIds = [
      'kw-int', 'kw-float', 'ptr-pointer', 'arr-array', 'arr-2d-array', 'arr-string', 'struct-struct',
      'func-malloc', 'fh-file-handling', 'algo-recursion', 'pp-include', 'error-segfault',
    ];
    for (const id of sampleIds) {
      await visit(page, `/topic/${id}`);
      await verifyTopic(page, byId.get(id));
      await expect(page.locator('.lesson-body').locator('section').first()).toBeVisible();
    }
    await visit(page, '/topic/pp-function-macros');
    await verifyTopic(page, byId.get('pp-function-macros'));
    await expect(page.locator('#worked-example')).toBeVisible();
    await expect(page.locator('#practice-viva')).toBeVisible();
    await expect(page.locator('.token-preprocessor').first()).toBeVisible();

    await visit(page, '/topic/ptr-pointer');
    const example = page.locator('.code-example').filter({ has: page.locator('.output-panel') }).first();
    await expect(example.locator('code [class*=token-]').first()).toBeVisible();
    await expect(example.locator('.line-number').first()).toBeVisible();
    await expect(example.locator('.output-panel')).toContainText('OUTPUT');
    assert((await example.locator('.output-content').innerText()).trim().length, 'No terminal output rendered');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const copy = example.getByRole('button', { name: /copy code/i });
    await copy.click();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    const sourceLine = (await example.locator('.line-content').first().textContent())?.trim();
    assert(sourceLine && clipboard.includes(sourceLine), `Clipboard missing source line ${sourceLine}`);

    const token = example.locator('[data-interactive="true"]').first();
    await token.hover();
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.locator('main h1').hover();
    await expect(page.getByRole('tooltip')).toBeHidden();
    await copy.focus();
    await page.keyboard.press('Tab');
    await expect(token).toBeFocused();
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip')).toBeHidden();

    const sidebar = page.getByRole('navigation', { name: /on this page/i });
    const tocLink = sidebar.getByRole('link').first();
    await expect(tocLink).toBeVisible();
    const hash = await tocLink.getAttribute('href');
    await tocLink.click();
    await expect.poll(() => new URL(page.url()).hash).toBe(hash);
    const related = page.locator('.lesson-related-links a').first();
    await expect(related).toBeVisible();
    const prevNext = page.getByRole('navigation', { name: /previous and next lessons/i });
    await expect(prevNext.getByRole('link', { name: /previous/i })).toBeVisible();
    const next = prevNext.getByRole('link', { name: /next/i });
    await expect(next).toBeVisible();
    await expect(page.getByRole('heading', { name: /continue learning/i })).toBeVisible();
    const nextHref = await next.getAttribute('href');
    await next.click();
    await expect(pageTopic(page)).toBeVisible();
    const nextTopic = index.find((item) => item.route === nextHref || `/topic/${item.id}` === nextHref);
    await verifyTopic(page, nextTopic);
  });

  await section('navigation', async (page) => {
    await visit(page, '/');
    await expect(page.locator('.hero-svg')).toBeVisible();
    await expect(page.locator('#learning-path')).toBeVisible();
    await expect(page.locator('.adventure-section--concepts .feature-card')).toHaveCount(7);
    await expect(page.locator('.basecamp-snow')).toBeHidden();
    await page.getByRole('button', { name: /start learning/i }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await brand(page).click();
    await closeToTop(page);
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await brand(page).click();
    await closeToTop(page);

    await visit(page, '/topic/ptr-pointer');
    await verifyTopic(page, byId.get('ptr-pointer'));
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await searchInput(page).click();
    await expect(searchPanel(page)).toBeVisible();
    await brand(page).click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/');
    await closeToTop(page);
    await expect(searchPanel(page)).toBeHidden();

    await visit(page, '/topic/ptr-pointer');
    await page.locator('header .header-nav').getByRole('link', { name: /^learn$/i }).click();
    await expect.poll(() => new URL(page.url()).hash).toBe('#learning-path');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await brand(page).click();
    await expect.poll(() => new URL(page.url()).hash).toBe('');
    await closeToTop(page);

    const pageTitles = [];
    for (const [route, heading] of [
      ['/', /code beyond/i], ['/search', /browse all topics/i], ['/explore', /explore/i],
      ['/index', /a.z index/i], ['/programs', /c programs & examples/i], ['/topic/ptr-pointer', /pointer/i],
      ['/concepts/pointer', /pointer/i], ['/qa-route-does-not-exist', /404/i],
    ]) {
      await visit(page, route);
      await expect(page.getByRole('main').getByRole('heading', { name: heading }).first()).toBeVisible();
      await expect.poll(() => page.title()).toMatch(/c basecamp/i);
      if (route !== '/concepts/pointer') pageTitles.push(normalize(await page.title()));
      await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /\S/);
    }
    assert.equal(new Set(pageTitles).size, pageTitles.length, 'Pages use repeated default titles');
    const pointerLegacy = await page.request.get('/concepts/pointer');
    assert.equal(pointerLegacy.status(), 200, 'Legacy route must rewrite to the SPA entry');
    await visit(page, '/concepts/pointer');
    await verifyTopic(page, byId.get('ptr-pointer'));
    for (const route of ['/operators/sizeof', '/topic/op-sizeof']) {
      await visit(page, route);
      await verifyTopic(page, byId.get('kw-sizeof'));
    }
    const favicon = await page.request.get('/favicon.svg');
    assert.equal(favicon.status(), 200);
    assert.match(favicon.headers()['content-type'] || '', /image\/svg/);
  });

  for (const width of [1440, 1280, 768, 430, 390]) {
    await section(`responsive-${width}`, async (page) => {
      for (const path of ['/', '/explore', '/search?q=pointer', '/programs', '/index', '/topic/ptr-pointer']) {
        await visit(page, path);
        await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
        const size = await page.evaluate(() => ({
          body: document.body.scrollWidth, view: document.documentElement.clientWidth,
          doc: document.documentElement.scrollWidth,
        }));
        assert(Math.max(size.body, size.doc) <= size.view + 2, `${width}px ${path} overflows: ${JSON.stringify(size)}`);
      }
      const input = searchInput(page);
      await expect(input).toBeVisible();
      await input.fill('pointer');
      await expect(searchPanel(page).getByRole('option').first()).toBeVisible();
      const rect = await searchPanel(page).boundingBox();
      assert(rect && rect.x >= -1 && rect.x + rect.width <= width + 1, 'Search panel falls outside viewport');
      await input.press('Escape');
      await expect(searchPanel(page)).toBeHidden();
      await expect(page.locator('.lesson-body .code-block').first()).toBeVisible();
    }, { viewport: { width, height: width < 768 ? 820 : 900 } });
  }

  for (const width of [320, 360, 375, 390, 412, 430, 480, 600, 768, 820, 1024, 1366, 1440, 1920]) {
    await section(`search-state-${width}`, async (page) => {
      await visit(page, '/search?q=Fundamentals');
      const catGroup = filterGroup(page, 1);
      const pointerChip = catGroup.getByRole('button', { name: 'Pointers', exact: true });
      await pointerChip.focus();
      await expect(pointerChip).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(pointerChip).toHaveAttribute('aria-pressed', 'true');
      await expect(resultCards(page)).toHaveCount(catalog.find(({ name }) => name === 'Pointers').topics.length);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
      const rects = await page.locator('.filter-btn, .result-card').evaluateAll((items) =>
        items.map((item) => ({ left: item.getBoundingClientRect().left, right: item.getBoundingClientRect().right })));
      assert(rects.every(({ left, right }) => left >= -1 && right <= width + 1), 'Clipped filter or result');
      await expect(page.getByRole('combobox')).toHaveValue('');
      await visit(page, '/search?category=Fundamentals&type=algorithm&difficulty=advanced');
      await expect(page.locator('.category-total')).toHaveText('5 topics');
      const activeFilters = page.getByRole('group', { name: 'Active filters' });
      await expect(activeFilters.getByRole('status')).toHaveText('0 matching topics');
      await expect(activeFilters.getByRole('button', { name: 'Clear filters', exact: true })).toBeVisible();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
      if (width <= 900) {
        await expect(page.locator('.site-header')).toHaveCSS('backdrop-filter', 'none');
        await expect(page.locator('.basecamp-skip')).toHaveCSS('clip-path', 'inset(50%)');
      }
    }, { viewport: { width, height: width < 768 ? 820 : 900 } });
  }

  await section('motion', async (page) => {
    await visit(page, '/');
    const toggle = page.getByRole('button', { name: /homepage motion/i });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    const snowfall = page.locator('.basecamp-snow');
    await expect(snowfall).toBeVisible();
    const home = page.locator('.adventure-home');
    assert(await home.evaluate((element) => element.getAnimations({ subtree: true }).length > 0),
      'Homepage contains no running effects in motion-enabled mode');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(snowfall).toBeHidden();
    await page.reload();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(snowfall).toBeVisible();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(snowfall).toBeHidden();
  }, { reducedMotion: 'no-preference' });

  assert(passed + failed.length > 0, 'No browser test groups selected');
  assert.deepEqual(failed, [], `${passed} browser groups passed; ${failed.length} failed`);
  console.log(`Browser QA passed: ${passed} groups.`);
} finally {
  await browser.close();
}
