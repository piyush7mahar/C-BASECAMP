import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { basecampPwa } from '../src/pwa/pwaBuild.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const digest = (bytes, encoding) => createHash('sha256').update(bytes).digest(encoding);
function audit(dir) {
  const source = readFileSync(join(dir, 'service-worker.js'), 'utf8');
  const raw = source.match(/^const BUILD = (\{[^\n]+\});$/m);
  assert.ok(raw, 'No injected build manifest');
  const payload = JSON.parse(raw[1]);
  assert.match(payload.version, /^[0-9a-f]{20}$/);
  const offline = readFileSync(join(dir, 'offline.html'));
  assert.equal(payload.offlineIntegrity, 'sha256-' + digest(offline, 'base64'));
  assert.equal(payload.offlineHtml, offline.toString('utf8'));
  for (const [path, config] of Object.entries(payload.assets)) {
    assert.ok(path.startsWith('/assets/') || path.startsWith('/pwa-icons/') || path === '/favicon.svg');
    assert.doesNotMatch(path, /\.html|\.map|[?#]|\.\./);
    const actual = readFileSync(join(dir, path.slice(1)));
    assert.equal(config.size, actual.length);
    assert.equal(config.sha256, digest(actual, 'hex'));
  }
  assert.ok(payload.assets['/pwa-icons/apple-touch-icon.png']);
  return payload;
}

if (process.argv[2]) {
  const dist = resolve(process.argv[2]);
  assert.ok(readFileSync(join(dist, 'index.html'), 'utf8').includes('href="/manifest.webmanifest"'));
  assert.ok(readFileSync(join(dist, '_redirects'), 'utf8').includes('/* /index.html 200'));
  audit(dist);
  console.log('Actual output audit passed: generated worker, asset hashes, manifest link and SPA fallback.');
} else {
  const fixture = mkdtempSync(join(tmpdir(), 'basecamp-pwa-'));
  try {
    cpSync(join(root, 'public'), fixture, { recursive: true });
    const map = {};
    for (const [name, contents] of [
      ['assets/app-A1b2C3d4.js', 'const sample = 1;'],
      ['assets/app-A1b2C3d4.css', 'html{color:#fff}'],
      ['assets/app-A1b2C3d4.js.map', 'source map'],
      ['assets/plain.js', 'not fingerprinted'],
      ['account/index.html', '<p>synthetic private-path HTML</p>'],
    ]) {
      mkdirSync(dirname(join(fixture, name)), { recursive: true });
      writeFileSync(join(fixture, name), contents);
      map[name] = {};
    }
    const plugin = basecampPwa();
    plugin.configResolved({ root, build: { outDir: fixture, assetsDir: 'assets' }, logger: { info() {} } });
    plugin.writeBundle({ dir: fixture }, map);
    const first = audit(fixture);
    assert.ok(first.assets['/assets/app-A1b2C3d4.js']);
    assert.ok(!first.assets['/assets/plain.js']);
    assert.ok(!first.assets['/account/index.html']);
    plugin.writeBundle({ dir: fixture }, map);
    assert.equal(first.version, audit(fixture).version);
    writeFileSync(join(fixture, 'assets/app-A1b2C3d4.js'), 'const sample = 2;');
    plugin.writeBundle({ dir: fixture }, map);
    assert.notEqual(first.version, audit(fixture).version);
    console.log('Fixture-only build-hook QA passed: emitted worker, exact assets, stable and changing version. Not a Vite build.');
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}
