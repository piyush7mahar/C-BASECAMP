import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const get = (name) => readFileSync(new URL('../' + name, import.meta.url));
const manifest = JSON.parse(get('public/manifest.webmanifest'));
const index = get('index.html').toString('utf8');
assert.deepEqual([manifest.name, manifest.short_name, manifest.id, manifest.start_url, manifest.scope, manifest.display],
  ['C Basecamp', 'C Basecamp', '/', '/', '/', 'standalone']);
assert.equal(manifest.theme_color, '#151323');
assert.equal(manifest.background_color, '#151323');
assert.ok(manifest.description);
assert.match(index, /rel="manifest" href="\/manifest\.webmanifest"/);
assert.match(index, /apple-mobile-web-app-capable" content="yes"/);
assert.match(index, /viewport-fit=cover/);
assert.match(index, /rel="icon" type="image\/svg\+xml" href="\/favicon\.svg"/);
const icon = (file, size) => {
  assert.match(file, /^\/pwa-icons\/[a-z0-9-]+\.png$/);
  const png = get('public' + file);
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), size);
  assert.equal(png.readUInt32BE(20), size);
  assert.equal(png[25], 2); // original icon is an opaque truecolor PNG
  return png.length;
};
let total = 0;
assert.match(get('public/favicon.svg').toString('utf8'), /<title>C Basecamp Panchachuli<\/title>/);
for (const size of [16, 32]) {
  const tabIcon = `/pwa-icons/panchachuli-tab-${size}.png`;
  assert.ok(index.includes(`rel="icon" type="image/png" sizes="${size}x${size}" href="${tabIcon}"`));
  total += icon(tabIcon, size);
}
for (const [purpose, size] of [['any',192],['any',512],['maskable',512]]) {
  const match = manifest.icons.find((candidate) => candidate.purpose === purpose && candidate.sizes === size + 'x' + size);
  assert.ok(match, 'Missing ' + purpose + ' ' + size);
  assert.equal(match.type, 'image/png');
  total += icon(match.src, size);
}
const apple = index.match(/rel="apple-touch-icon" sizes="180x180" href="([^"]+)"/);
assert.ok(apple);
total += icon(apple[1], 180);
assert.ok(total < 32 * 1024);
assert.equal(get('public/_redirects').toString('utf8').trim(), '/* /index.html 200');
console.log('PWA manifest/meta/PNG checks passed: ' + total + ' bytes total; existing Netlify SPA rewrite unchanged.');
