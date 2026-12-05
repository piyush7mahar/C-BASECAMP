import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { writeProductionMetadata } from './generate-site.mjs';
import { getMetadata, getIndexablePaths } from '../src/utils/pageMetadata.js';
import { COMMUNITY_PRIVACY_PATH, LEGAL_PAGES, PUBLIC_PROJECT_CONTACT } from '../src/data/legalPages.js';
import { needsNetwork } from '../src/pwa/networkState.js';
import { canRequestAuthEmails, PUBLIC_AUTH_EMAIL_DELIVERY } from '../src/auth/emailPolicy.js';

const origin = 'https://c-basecamp.netlify.app';
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const tmp = mkdtempSync(join(tmpdir(), 'basecamp-legal-'));
try {
  for (const configured of ['', origin]) {
    writeFileSync(join(tmp, 'index.html'), read('index.html'));
    writeProductionMetadata(tmp, [], configured);
    for (const [path, copy] of Object.entries(LEGAL_PAGES)) {
      const html = readFileSync(join(tmp, path.slice(1), 'index.html'), 'utf8');
      assert.match(html, new RegExp(`<title>${copy.title} \\| C Basecamp</title>`));
      assert(html.includes(`href="${origin}${path}"`));
      assert.match(html, new RegExp(`<h1[^>]+>${copy.title}</h1>`));
      assert(!html.includes('noindex'));
      assert(html.includes(PUBLIC_PROJECT_CONTACT));
      for (const [heading] of copy.sections) assert(html.includes(`<h2>${heading}</h2>`));
      assert(!needsNetwork(path));
      const client = getMetadata(path, [], configured);
      assert.equal(client.title, `${copy.title} | C Basecamp`);
      assert(client.tags.some((tag) => tag.rel === 'canonical' && tag.href === origin + path));
      assert(getIndexablePaths([]).includes(path));
      if (configured) assert(readFileSync(join(tmp, 'sitemap.xml'), 'utf8').includes(`<loc>${origin}${path}</loc>`));
    }
    const privateHtml = readFileSync(join(tmp, 'community/privacy/index.html'), 'utf8');
    assert(privateHtml.includes('noindex,follow'));
    assert(!privateHtml.includes('basecamp-legal-title'));
  }
  assert(needsNetwork(COMMUNITY_PRIVACY_PATH));
  assert(!getIndexablePaths([]).includes(COMMUNITY_PRIVACY_PATH));
  assert(read('src/components/Footer.jsx').includes('aria-label="Legal"'));
  assert(read('src/components/CreatorSignature.jsx').includes(PUBLIC_PROJECT_CONTACT));
  assert(read('public/_redirects').includes('/* /index.html 200'));
  assert(PUBLIC_AUTH_EMAIL_DELIVERY);
  assert(canRequestAuthEmails(origin));
  assert(canRequestAuthEmails('http://localhost:3000'));
  assert.match(read('src/pages/AuthPages.jsx'), /const showEmailForm = !signup \|\| canSendAuthEmail;/);
  assert.match(read('src/auth/AuthProvider.jsx'), /provider: 'google'[\s\S]*redirectTo: buildCallbackUrl/);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log('Legal QA passed: public HTML and titles, canonical URLs, indexing, footer, moved and private settings, production email policy, preserved OAuth route.');
