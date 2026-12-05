import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeProductionMetadata } from './generate-site.mjs';
import { getMetadata, getIndexablePaths } from '../src/utils/pageMetadata.js';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const origin = 'https://c-basecamp.netlify.app';
const playground = getMetadata('/playground', [], origin);
const neel = getMetadata('/neel-run', [], origin);
assert.equal(playground.title, 'C Playground | C Basecamp');
assert(playground.tags.some((t) => t.rel === 'canonical' && t.href === origin + '/playground'));
assert.equal(neel.title, 'Neel’s Himalayan Run | C Basecamp');
assert(neel.tags.some((t) => t.name === 'robots' && t.content === 'noindex,follow'));
assert(getIndexablePaths([]).includes('/playground'));
assert(!getIndexablePaths([]).includes('/neel-run'));
assert(read('public/_redirects').includes('/* /index.html 200'));

const temp = mkdtempSync(join(tmpdir(), 'c-basecamp-play-routes-'));
try {
  writeFileSync(join(temp, 'index.html'), read('index.html'));
  writeProductionMetadata(temp, [], origin);
  for (const [path, title] of [['playground', playground.title], ['neel-run', neel.title]]) {
    assert(readFileSync(join(temp, path, 'index.html'), 'utf8').includes(`<title>${title}</title>`));
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}

const home = read('src/pages/Home.jsx');
assert.match(home, /import monalSprite from '\.\.\/assets\/neel-monal\.svg'/);
assert(home.includes('to="/playground"') && home.includes('to="/neel-run"'));
assert(home.includes('ground-computer__body') && home.includes('adventure-camp__monal'));
const app = read('src/App.jsx');
assert.match(app, /lazy\(\(\) => import\('\.\/pages\/Playground\.jsx'\)\)/);
assert.match(app, /lazy\(\(\) => import\('\.\/pages\/NeelRun\.jsx'\)\)/);
assert(app.includes('path="/playground"') && app.includes('path="/neel-run"'));

const editor = read('src/pages/Playground.jsx');
assert.match(editor, /No C compiler is bundled in this build\. No code was executed\./);
assert.doesNotMatch(editor, /\b(fetch|WebSocket|WebAssembly|localStorage|sessionStorage|XMLHttpRequest|supabase)\b/);
assert.match(editor, /id="c-play-source"/);
assert.match(editor, /name|aria-labelledby/);
console.log('Playground and Neel route checks passed: live links, lazy routing, static metadata, and editor-only privacy contract.');
