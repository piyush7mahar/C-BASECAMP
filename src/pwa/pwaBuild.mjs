import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';

const TEMPLATE_MARKER = '/* BASECAMP_PWA_CONFIG */ null';
const MIME = {
  '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2',
};
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const OFFLINE = '/offline.html';
const STATIC_PUBLIC = new Set(['/favicon.svg', '/pwa-icons/apple-touch-icon.png']);
const PUBLIC_ICON = /^\/pwa-icons\/[a-z0-9-]+\.png$/;
const HASHED_FILENAME = /^[a-zA-Z0-9_.-]+-[a-zA-Z0-9_-]{8,}\.(?:js|css|svg|png|webp|avif|woff2)$/;

const digest = (bytes, encoding = 'base64') => createHash('sha256').update(bytes).digest(encoding);

export function basecampPwa() {
  let config;
  return {
    name: 'basecamp-pwa',
    apply: 'build',
    enforce: 'post',
    configResolved(resolved) { config = resolved; },
    writeBundle(options, bundle) {
      const outDir = resolve(config.root, options.dir || config.build.outDir);
      const template = readFileSync(new URL('./service-worker.js', import.meta.url), 'utf8');
      if (template.split(TEMPLATE_MARKER).length !== 2) throw new Error('Missing unique C Basecamp service worker injection marker.');

      const offline = readFileSync(resolve(outDir, '.' + OFFLINE));
      const manifest = readFileSync(resolve(outDir, 'manifest.webmanifest'));
      const icons = JSON.parse(manifest.toString()).icons || [];
      const staticPaths = new Set(STATIC_PUBLIC);
      for (const icon of icons) {
        if (!PUBLIC_ICON.test(icon.src || '')) throw new Error('C Basecamp manifest icons must be local PNG files in /pwa-icons/.');
        staticPaths.add(icon.src);
      }
      const generated = Object.keys(bundle).filter((name) => {
        const prefix = config.build.assetsDir + '/';
        return name.startsWith(prefix) && HASHED_FILENAME.test(name.slice(prefix.length));
      }).map((name) => '/' + name);
      const selected = new Map([...generated.map((url) => [url, true]), ...[...staticPaths].map((url) => [url, false])]);
      const assets = {};
      for (const url of [...selected.keys()].sort()) {
        const file = readFileSync(resolve(outDir, '.' + url));
        if (file.length > MAX_FILE_BYTES) continue;
        assets[url] = {
          mime: MIME[extname(url)], size: file.length, hashed: selected.get(url), sha256: digest(file, 'hex'),
        };
      }
      const offlineIntegrity = 'sha256-' + digest(offline);
      const release = createHash('sha256');
      release.update(template);
      release.update(offlineIntegrity);
      release.update(manifest);
      release.update(readFileSync(resolve(config.root, 'index.html')));
      release.update(JSON.stringify(assets));
      const version = release.digest('hex').slice(0, 20);
      const payload = { version, offline: OFFLINE, offlineIntegrity, offlineHtml: offline.toString('utf8'), assets };
      writeFileSync(resolve(outDir, 'service-worker.js'), template.replace(TEMPLATE_MARKER, () => JSON.stringify(payload)));
      config.logger.info(`C Basecamp PWA: worker ${version}, one offline page precached, ${Object.keys(assets).length} static files eligible for lazy caching.`);
    },
  };
}
