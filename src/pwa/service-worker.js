/* Production template: Vite replaces the following marker with known static paths. */
const BUILD = /* BASECAMP_PWA_CONFIG */ null;
const CACHE_PREFIX = 'c-basecamp-static-';
const CACHE = CACHE_PREFIX + BUILD.version;
const OFFLINE_URL = new URL(BUILD.offline, self.location.origin).href;
const MAX_ASSETS = 36;
const MAX_BYTES = 16 * 1024 * 1024;
const SENSITIVE_PARAMS = new Set(['access_token', 'refresh_token', 'token', 'token_hash', 'code',
  'id_token', 'provider_token', 'provider_refresh_token', 'error', 'error_code', 'error_description']);
const API_PATH = /^\/(?:api(?:\/|$)|auth(?:\/|$)|(?:rest|storage|realtime|functions|graphql)\/v1(?:\/|$)|\.netlify(?:\/|$))/i;
const JS_MIME = new Set(['text/javascript', 'application/javascript', 'text/ecmascript', 'application/ecmascript',
  'application/x-javascript']);
let cacheWrites = Promise.resolve();
const ownsAsset = (pathname) => Object.prototype.hasOwnProperty.call(BUILD.assets, pathname);

function sensitive(url) {
  let pathname;
  try { pathname = decodeURIComponent(url.pathname).replace(/\\/g, '/').replace(/\/{2,}/g, '/'); }
  catch { return true; }
  return API_PATH.test(pathname)
    || [...url.searchParams.keys()].some((key) => SENSITIVE_PARAMS.has(key.toLowerCase()));
}

function approvedResponse(response, url, mime) {
  const contentType = response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  return response.status === 200 && !response.redirected &&
    (response.type === 'basic' || response.type === 'default') && response.url === url &&
    (mime === 'text/javascript' ? JS_MIME.has(contentType) : contentType === mime) &&
    !/(?:^|[,\s])(?:private|no-store)(?:$|[,=\s])/i.test(response.headers.get('cache-control') || '') &&
    !/(?:^|,)\s*(?:\*|authorization|cookie)\s*(?:,|$)/i.test(response.headers.get('vary') || '');
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    // Use the exact built offline page, not a navigation fetch that could
    // encounter Netlify Pretty URLs or accidentally return the SPA shell.
    try {
      const cache = await caches.open(CACHE);
      await cache.put(OFFLINE_URL, new Response(BUILD.offlineHtml, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      }));
    } catch { /* The bundled fallback also works if CacheStorage is disabled. */ }
    // No skipWaiting here. Existing tabs may contain unsaved work.
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE).map((key) => caches.delete(key)));
    // Deliberately do not claim an already loaded first-install page.
  })());
});

self.addEventListener('message', (event) => {
  if (event.source?.type !== 'window') return;
  let url;
  try { url = new URL(event.source.url); } catch { return; }
  if (url.origin !== self.location.origin || sensitive(url)) return;
  if (event.data?.type === 'PWA_GET_VERSION') {
    event.ports?.[0]?.postMessage({ type: 'PWA_VERSION', version: BUILD.version });
  } else if (event.data?.type === 'PWA_SKIP_WAITING' && event.data.version === BUILD.version) {
    event.waitUntil(self.skipWaiting());
  }
});

async function boundedCopy(response, record) {
  if (!response.body) return null;
  const buffer = new Uint8Array(record.size);
  const reader = response.body.getReader();
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.byteLength > buffer.length) {
        reader.cancel().catch(() => {});
        return null;
      }
      buffer.set(value, size);
      size += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  if (!size) return null;
  const bytes = buffer.subarray(0, size);
  // Runtime cache bytes must match the exact deployed build asset. CDN
  // rewrites or a misrouted response can still go to the network caller,
  // but cannot become offline content.
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const actualHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  if (actualHash !== record.sha256) return null;
  // Fetch already decoded compression. Don't retain headers for an encoded body.
  return new Response(bytes, { headers: {
    'Content-Type': record.mime,
    'X-Content-Type-Options': 'nosniff',
  } });
}

async function addAsset(cache, pathname, url, response, record) {
  const asset = await boundedCopy(response, record);
  if (!asset) return;
  const work = cacheWrites.catch(() => {}).then(async () => {
    await cache.put(url, asset);
    const keys = (await cache.keys()).map((key) => new URL(key.url))
      .filter((key) => key.origin === self.location.origin && !key.search && key.href !== OFFLINE_URL && ownsAsset(key.pathname));
    let size = keys.reduce((sum, key) => sum + BUILD.assets[key.pathname].size, 0);
    while (keys.length > MAX_ASSETS || size > MAX_BYTES) {
      const index = keys.findIndex((key) => key.pathname !== pathname);
      if (index === -1) break;
      const [oldest] = keys.splice(index, 1);
      await cache.delete(oldest.href);
      size -= BUILD.assets[oldest.pathname].size;
    }
  });
  cacheWrites = work;
  return work;
}

async function assetResponse(request, url, record) {
  const cache = await caches.open(CACHE).catch(() => null);
  const cached = cache ? await cache.match(url.href).catch(() => null) : null;
  // Hashed files are immutable. Unversioned icons follow the network first.
  if (record.hashed && cached && request.cache !== 'reload' && request.cache !== 'no-cache') return { response: cached };
  try {
    const network = await fetch(request, { credentials: 'omit', redirect: 'error' });
    const statedLength = network.headers.get('content-length');
    const lengthOK = statedLength === null || (Number(statedLength) > 0 && Number(statedLength) <= record.size);
    const writing = cache && lengthOK && approvedResponse(network, url.href, record.mime)
      ? addAsset(cache, url.pathname, url.href, network.clone(), record) : undefined;
    return { response: network, writing };
  } catch (error) {
    if (cached) return { response: cached };
    throw error;
  }
}

async function offlineFallback() {
  try {
    const cache = await caches.open(CACHE);
    const fallback = await cache.match(OFFLINE_URL);
    if (fallback) return new Response(await fallback.arrayBuffer(), {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  } catch { /* Storage can be disabled or manually cleared. */ }
  return new Response(BUILD.offlineHtml, {
    status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Authorization') || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || sensitive(url)) return;

  if (request.mode === 'navigate') {
    // Don't serve a cached app document to any path. Netlify still owns deep
    // routing while online, and raw callback navigations never reach here.
    event.respondWith(fetch(request, { cache: 'no-store' }).catch(offlineFallback));
    return;
  }
  if (url.search || url.hash || request.cache === 'no-store' || !ownsAsset(url.pathname)) return;
  const outcome = assetResponse(request, url, BUILD.assets[url.pathname]);
  event.respondWith(outcome.then(({ response }) => response));
  event.waitUntil(outcome.then(({ writing }) => writing).catch(() => {}));
});
