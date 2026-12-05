import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { getAuthPagePaths, getIndexablePaths, getMetadata, siteOrigin } from '../src/utils/pageMetadata.js';

import { COMMUNITY_PRIVACY_PATH, LEGAL_PAGES, PUBLIC_PROJECT_CONTACT } from '../src/data/legalPages.js';

const escape = (text) => String(text).replace(/[&<>"']/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const METADATA_BLOCK = /<!-- basecamp-metadata -->[\s\S]*?<!-- \/basecamp-metadata -->/;
const toTags = ({ title, tags }) => [
  `<title>${escape(title)}</title>`,
  ...tags.map((attrs) => `<${attrs.rel ? 'link' : 'meta'} data-basecamp-meta ${Object.entries(attrs)
    .map(([name, val]) => `${name}="${escape(val)}"`).join(' ')}>`),
].join('\n    ');

function legalHtml(page) {
  return `<main><article class="basecamp-legal" aria-labelledby="basecamp-legal-title">
    <p class="basecamp-legal__eyebrow">C Basecamp · Site information</p>
    <h1 id="basecamp-legal-title">${escape(page.title)}</h1>
    <p class="basecamp-legal__intro">${escape(page.intro)}</p>
    ${page.sections.map(([heading, paragraphs]) => `<section><h2>${escape(heading)}</h2>${paragraphs.map((p) => `<p>${escape(p)}</p>`).join('')}</section>`).join('')}
    <section><h2>Contact</h2><p>${escape(page.contact)} <a href="${escape(PUBLIC_PROJECT_CONTACT)}">HYUN_DYO on Instagram</a>.</p></section>
    <nav aria-label="Related site information"><a href="/">C Basecamp home</a>${page.related.map(({ href, label }) => `<a href="${escape(href)}">${escape(label)}</a>`).join('')}</nav>
  </article></main>`;
}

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
    ...indexable, '/search', '/neel-run', COMMUNITY_PRIVACY_PATH, ...getAuthPagePaths(),
    ...index.map((item) => item.route),
    ...Object.keys(idAliases).map((id) => '/topic/' + id),
  ]);
  function page(path) {
    const html = template.replace(METADATA_BLOCK, () => toTags(getMetadata(path, index, origin, idAliases)));
    if (!Object.hasOwn(LEGAL_PAGES, path)) return html;
    // Give deployment crawlers and browsers without JavaScript the same policy text.
    const root = '<div id="root"></div>';
    if (!html.includes(root)) throw new Error('C Basecamp app root marker is missing for legal HTML.');
    return html.replace(root, () => '<div id="root">' + legalHtml(LEGAL_PAGES[path]) + '</div>');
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
