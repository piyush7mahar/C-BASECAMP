import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { getAuthPagePaths, getIndexablePaths, getMetadata, siteOrigin } from '../src/utils/pageMetadata.js';

const escape = (text) => String(text).replace(/[&<>"']/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const METADATA_BLOCK = /<!-- basecamp-metadata -->[\s\S]*?<!-- \/basecamp-metadata -->/;
const toTags = ({ title, tags }) => [
  `<title>${escape(title)}</title>`,
  ...tags.map((attrs) => `<${attrs.rel ? 'link' : 'meta'} data-basecamp-meta ${Object.entries(attrs)
    .map(([name, val]) => `${name}="${escape(val)}"`).join(' ')}>`),
].join('\n    ');

function writeFile(file, contents) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents);
}

export function writeProductionMetadata(outDir, index, siteUrl, idAliases = {}) {
  const origin = siteOrigin(siteUrl);
  if (siteUrl && !origin) throw new Error('VITE_SITE_URL must be a public HTTP(S) origin with no path, query or fragment.');
  const template = readFileSync(join(outDir, 'index.html'), 'utf8');
  if (!METADATA_BLOCK.test(template)) throw new Error('C Basecamp metadata markers are missing from built index.html.');
  const indexable = getIndexablePaths(index);
  const paths = new Set([
    ...indexable, '/search', ...getAuthPagePaths(),
    ...index.map((item) => item.route),
    ...Object.keys(idAliases).map((id) => '/topic/' + id),
  ]);
  function page(path) {
    return template.replace(METADATA_BLOCK, () => toTags(getMetadata(path, index, origin, idAliases)));
  }
  for (const path of paths) {
    if (!/^\/(?:[a-z0-9][a-z0-9_-]*(?:\/[a-z0-9][a-z0-9_-]*)*)?$/.test(path)) {
      throw new Error('Unexpected static route: ' + path);
    }
    writeFile(join(outDir, path.slice(1), 'index.html'), page(path));
  }
  writeFile(join(outDir, '404.html'), page('/__not_found__'));
  const sitemap = join(outDir, 'sitemap.xml');
  if (origin) {
    writeFile(sitemap, '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      indexable.map((path) => `  <url><loc>${escape(origin + path)}</loc></url>`).join('\n') +
      '\n</urlset>\n');
  } else if (existsSync(sitemap)) {
    rmSync(sitemap);
  }
  writeFile(join(outDir, 'robots.txt'), 'User-agent: *\nAllow: /\n' +
    (origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''));
  return { htmlPages: paths.size + 1, canonicalPages: indexable.length, hasSitemap: Boolean(origin) };
}
