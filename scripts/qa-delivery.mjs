import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeProductionMetadata } from './generate-site.mjs';
import { getMetadata, getIndexablePaths, siteOrigin } from '../src/utils/pageMetadata.js';
import { TOPIC_ID_ALIASES } from '../src/data/catalogRules.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const { index } = JSON.parse(readFileSync(new URL('src/data/search-index.json', root), 'utf8'));
assert(index.length > 150);
for (const file of ['favicon.svg', 'robots.txt', '_redirects']) assert(existsSync(new URL('public/' + file, root)));
assert.match(html, /href="\/favicon.svg"/);
assert.match(readFileSync(new URL('public/_redirects', root), 'utf8'), /\/\*\s+\/index\.html\s+200/);
const home = getMetadata('/', index, null);
const search = getMetadata('/search', index, null);
const missing = getMetadata('/topic/not-a-topic', index, null);
assert.notEqual(home.title, search.title);
assert.match(missing.title, /Page Not Found/);
assert(missing.tags.some((tag) => tag.name === 'robots' && tag.content.includes('noindex')));
const exampleOrigin = 'https://example.test';
assert.equal(siteOrigin(exampleOrigin + '/'), exampleOrigin);
assert.equal(siteOrigin(exampleOrigin + '/private'), null);
const dir = mkdtempSync(join(tmpdir(), 'basecamp-metadata-'));
try {
  writeFileSync(join(dir, 'index.html'), html);
  writeProductionMetadata(dir, index, '', TOPIC_ID_ALIASES);
  assert(!existsSync(join(dir, 'sitemap.xml')));
  assert(!readFileSync(join(dir, 'explore/index.html'), 'utf8').includes('rel="canonical"'));
  assert(readFileSync(join(dir, 'search/index.html'), 'utf8').includes('noindex,follow'));
  writeFileSync(join(dir, 'index.html'), html);
  const { hasSitemap, canonicalPages } = writeProductionMetadata(dir, index, exampleOrigin, TOPIC_ID_ALIASES);
  assert(hasSitemap);
  const sitemap = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
  assert.equal((sitemap.match(/<loc>/g) || []).length, canonicalPages);
  for (const path of getIndexablePaths(index)) assert(sitemap.includes(`<loc>${exampleOrigin}${path}</loc>`), path);
  assert(!sitemap.includes(exampleOrigin + '/search'));
  const lessonHtml = readFileSync(join(dir, 'topic/ptr-pointer/index.html'), 'utf8');
  assert.match(lessonHtml, /<title>.*pointer.*C Basecamp<\/title>/i);
  assert.match(lessonHtml, /og:type" content="article"/);
  assert(lessonHtml.includes(`href="${exampleOrigin}/topic/ptr-pointer"`));
  const legacyHtml = readFileSync(join(dir, 'operators/sizeof/index.html'), 'utf8');
  assert(legacyHtml.includes(`href="${exampleOrigin}/topic/kw-sizeof"`));
  assert(readFileSync(join(dir, 'topic/op-sizeof/index.html'), 'utf8').includes(`href="${exampleOrigin}/topic/kw-sizeof"`));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log('Metadata and deployment QA passed: per-route HTML, favicon, fallback rules, aliases, robots, and opt-in sitemap.');
