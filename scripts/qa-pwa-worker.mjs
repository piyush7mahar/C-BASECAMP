/** Local service-worker contract tests. No network, deployment, account or browser is used. */
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../src/pwa/service-worker.js', import.meta.url), 'utf8');
const origin = 'https://basecamp.fixture.test';
const offlinePath = '/offline.html';
const offlineBytes = '<!doctype html><title>Offline</title><h1>Synthetic local offline page</h1>';
const jsPath = '/assets/home-ad917fc1.js';
const cssPath = '/assets/home-ea408881.css';
const iconPath = '/icons/app-192.png';
const payloads = new Map([
  [offlinePath, { body: offlineBytes, mime: 'text/html' }],
  [jsPath, { body: 'export const check = 1;', mime: 'text/javascript' }],
  [cssPath, { body: 'body{color:#caf}', mime: 'text/css' }],
  [iconPath, { body: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), mime: 'image/png' }],
]);
const assets = Object.fromEntries([...payloads]
  .filter(([path]) => path !== offlinePath)
  .map(([path, { body, mime }]) => [path, {
    mime, size: typeof body === 'string' ? Buffer.byteLength(body) : body.byteLength, hashed: path.startsWith('/assets/'), sha256: createHash('sha256').update(body).digest('hex'),
  }]));
const config = {
  version: '20261205-not-live-fixture',
  assets,
  offline: offlinePath,
  offlineHtml: offlineBytes,
  offlineIntegrity: 'sha256-' + createHash('sha256').update(offlineBytes).digest('base64'),
};

class FixtureRequest {
  constructor(input, init = {}) {
    const previous = typeof input === 'object' ? input : null;
    this.url = new URL(previous?.url ?? input, origin).href;
    this.headers = new Headers(init.headers ?? previous?.headers);
    this.method = init.method ?? previous?.method ?? 'GET';
    this.mode = init.mode ?? previous?.mode ?? 'same-origin';
    this.credentials = init.credentials ?? previous?.credentials ?? 'same-origin';
    this.redirect = init.redirect ?? previous?.redirect ?? 'follow';
    this.cache = init.cache ?? previous?.cache ?? 'default';
    this.integrity = init.integrity ?? previous?.integrity ?? '';
    this.destination = init.destination ?? previous?.destination ?? '';
  }

  clone() { return new FixtureRequest(this); }
}

function taggedResponse(body, opts = {}) {
  const res = new Response(body, { status: opts.status ?? 200, headers: opts.headers ?? {} });
  Object.defineProperties(res, {
    type: { value: opts.type ?? 'basic' },
    redirected: { value: opts.redirected ?? false },
    url: { value: opts.url ?? '' },
  });
  const clone = res.clone.bind(res);
  res.clone = () => {
    const copy = clone();
    Object.defineProperties(copy, {
      type: { value: res.type },
      redirected: { value: res.redirected },
      url: { value: res.url },
    });
    return copy;
  };
  return res;
}

function worker({ overrideConfig = {}, overrideFetch, storageUnavailable = false } = {}) {
  assert(src.includes('/* BASECAMP_PWA_CONFIG */ null'), 'Expected build injection marker');
  const listeners = new Map();
  const buckets = new Map();
  const traffic = [];
  const writes = [];
  const deletes = [];
  const lifecycle = { skip: 0, claim: 0 };
  let online = true;
  const key = (request) => new URL(request?.url ?? request, origin).href;
  const fetcher = async (input, init = {}) => {
    const request = new FixtureRequest(input, init);
    const u = new URL(request.url);
    traffic.push(request);
    if (!online) throw new TypeError('Simulated local disconnect');
    const enforceIntegrity = async (response) => {
      // Match browser Request integrity behavior when testing inside the VM.
      if (request.integrity) {
        const data = Buffer.from(await response.clone().arrayBuffer());
        const actual = 'sha256-' + createHash('sha256').update(data).digest('base64');
        if (actual !== request.integrity) throw new TypeError('Simulated integrity mismatch');
      }
      return response;
    };
    const modified = overrideFetch?.(request);
    if (modified) return enforceIntegrity(modified);
    const payload = payloads.get(u.pathname);
    if (payload && !u.search) return enforceIntegrity(taggedResponse(payload.body, {
      headers: {
        'Content-Type': payload.mime,
        'Content-Length': String(typeof payload.body === 'string' ? Buffer.byteLength(payload.body) : payload.body.byteLength),
      },
      url: request.url,
    }));
    if (request.mode === 'navigate') {
      return taggedResponse('<html><title>Synthetic network-only page</title></html>', {
        headers: { 'Content-Type': 'text/html', 'Cache-Control': 'no-store', 'X-QA-Network': 'yes' },
        status: u.pathname === '/synthetic-404' ? 404 : 200,
        url: request.url,
      });
    }
    return taggedResponse('Synthetic uncached request', {
      headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'private, no-store' }, url: request.url,
    });
  };
  const publicCache = (name) => {
    if (!buckets.has(name)) buckets.set(name, new Map());
    const entries = buckets.get(name);
    return {
      match: async (req) => entries.get(key(req))?.clone(),
      put: async (req, res) => {
        assert.equal((req?.method ?? 'GET').toUpperCase(), 'GET');
        assert.notEqual(res.status, 206);
        assert.notEqual(res.headers.get('vary'), '*');
        writes.push({ name, url: key(req), type: res.type, mime: res.headers.get('content-type') });
        entries.set(key(req), res.clone());
      },
      delete: async (req) => entries.delete(key(req)),
      keys: async () => [...entries.keys()].map((u) => new FixtureRequest(u)),
      async addAll(requests) {
        const staged = await Promise.all(requests.map(async (req) => [req, await fetcher(req)]));
        for (const [, res] of staged) if (!res.ok) throw new TypeError('addAll non-OK response');
        for (const [req, res] of staged) await this.put(req, res);
      },
    };
  };
  const self = {
    location: new URL(origin + '/service-worker.js'),
    registration: { scope: origin + '/' },
    clients: {
      async claim() { lifecycle.claim++; },
      async matchAll() { return []; },
    },
    skipWaiting: async () => { lifecycle.skip++; },
    addEventListener: (name, callback) => {
      if (!listeners.has(name)) listeners.set(name, []);
      listeners.get(name).push(callback);
    },
  };
  const caches = {
    open: async (name) => {
      if (storageUnavailable) throw new Error('Synthetic CacheStorage unavailable');
      return publicCache(name);
    },
    keys: async () => [...buckets.keys()],
    async delete(name) { deletes.push(name); return buckets.delete(name); },
    async match(req) {
      for (const entries of buckets.values()) {
        if (entries.has(key(req))) return entries.get(key(req))?.clone();
      }
      return undefined;
    },
  };
  const context = vm.createContext({
    self, caches, fetch: fetcher, Request: FixtureRequest, Response, Headers,
    URL, Uint8Array, TextEncoder, TextDecoder, crypto: webcrypto, console, setTimeout, clearTimeout,
  });
  vm.runInContext(src.replace('/* BASECAMP_PWA_CONFIG */ null',
    JSON.stringify({ ...config, ...overrideConfig })), context, { filename: 'pwa-worker-fixture.js' });
  async function dispatch(name, init = {}) {
    const waits = [];
    let wanted;
    let intercepted = false;
    const event = {
      ...init,
      waitUntil: (x) => waits.push(Promise.resolve(x)),
      respondWith: (x) => { intercepted = true; wanted = Promise.resolve(x); },
    };
    for (const callback of listeners.get(name) ?? []) await callback(event);
    // Settle response and background writes before checking cache snapshots.
    const [response] = await Promise.all([wanted, ...waits]);
    await Promise.all(waits);
    return { response, intercepted };
  }
  return {
    self, lifecycle, buckets, traffic, writes, deletes, publicCache, dispatch,
    offline: () => { online = false; },
    runFetch: (url, init) => dispatch('fetch', { request: new FixtureRequest(url, init) }),
    current: () => [...buckets.keys()].find((name) => name.startsWith('c-basecamp-static-') && name.endsWith(config.version)),
  };
}

const site = worker();
await site.dispatch('install');
assert.equal(site.lifecycle.skip, 0, 'Install must not force-activate a waiting update');
assert.equal(site.lifecycle.claim, 0, 'Install did not take over existing clients');
assert.deepEqual(site.writes.map(({ url }) => new URL(url).pathname), [offlinePath], 'Only the generic offline document precaches');
assert.equal(site.traffic.length, 0, 'Install must never fetch the offline page or any network resource');
assert.equal(await site.buckets.get(site.current()).get(origin + offlinePath).clone().text(), offlineBytes,
  'Install uses the exact build-embedded offline document');
assert(site.current(), 'Expected one versioned PWA cache');

site.publicCache('unrelated-page-cache');
site.publicCache('c-basecamp-static-stale-fixture');
await site.dispatch('activate');
assert(!site.buckets.has('c-basecamp-static-stale-fixture'), 'Activation should prune an earlier PWA cache');
assert(site.buckets.has('unrelated-page-cache'), 'Activation must never remove unrelated app caches');
assert(site.buckets.has(site.current()), 'Activation retained its own active cache');

const responses = [];
const client = { type: 'window', url: origin + '/account' };
await site.dispatch('message', {
  data: { type: 'PWA_GET_VERSION' },
  source: client, ports: [{ postMessage: (reply) => responses.push(reply) }],
});
assert.equal(responses[0]?.type, 'PWA_VERSION');
assert.equal(responses[0]?.version, config.version);
await site.dispatch('message', { data: { type: 'PWA_SKIP_WAITING', version: 'older-version' }, source: client });
await site.dispatch('message', { data: { type: 'PWA_SKIP_WAITING', version: config.version }, source: { type: 'window', url: 'https://other-origin.test/' } });
await site.dispatch('message', { data: { type: 'PWA_SKIP_WAITING', version: config.version }, source: { type: 'worker', url: origin + '/' } });
await site.dispatch('message', { data: { type: 'PWA_SKIP_WAITING', version: config.version }, source: null });
await site.dispatch('message', { data: { type: 'PWA_SKIP_WAITING', version: config.version }, source: { type: 'window', url: origin + '/auth/callback?code=synthetic' } });
assert.equal(site.lifecycle.skip, 0, 'Stale update, cross-origin or non-window messages cannot activate');
await site.dispatch('message', { data: { type: 'PWA_SKIP_WAITING', version: config.version }, source: client });
assert.equal(site.lifecycle.skip, 1, 'Exact waiting version activates on explicit action only');
console.log('PASS install precaches only the offline document; waiting update requires explicit same-origin versioned action');

const readsAt = site.traffic.length;
for (const { url, options } of [
  { url: 'https://supabase.fixture.test/auth/v1/token?grant_type=password', options: { method: 'POST' } },
  { url: 'https://supabase.fixture.test/rest/v1/messages' },
  { url: origin + '/api/private-messages' },
  { url: origin + '/rest/v1/notifications?select=*', options: { mode: 'navigate' } },
  { url: origin + '/auth/v1/authorize', options: { mode: 'navigate' } },
  { url: origin + '/auth/callback?code=fake-pkce&state=fake', options: { mode: 'navigate' } },
  { url: origin + '/auth/callback', options: { mode: 'navigate' } },
  { url: origin + '/auth/confirm?token_hash=synthetic&type=email', options: { mode: 'navigate' } },
  { url: origin + '/reset-password?code=synthetic', options: { mode: 'navigate' } },
  { url: origin + '/reset-password?token_hash=synthetic&type=recovery', options: { mode: 'navigate' } },
  { url: origin + '/%61uth/callback', options: { mode: 'navigate' } },
  { url: origin + '/login?%43odE=synthetic-only', options: { mode: 'navigate' } },
  { url: origin + '/?token_hash=synthetic-only&type=recovery', options: { mode: 'navigate' } },
  { url: origin + '/login?access_token=synthetic-only', options: { mode: 'navigate' } },
  { url: origin + '/assets/user-avatar-photo.png' },
  { url: jsPath + '?code=never-cache' },
  { url: jsPath, options: { method: 'POST' } },
  { url: jsPath, options: { headers: { Authorization: 'Bearer synthetic-fixture' } } },
  { url: jsPath, options: { headers: { Range: 'bytes=0-4' } } },
  { url: jsPath, options: { cache: 'no-store' } },
]) {
  const result = await site.runFetch(url, options);
  assert.equal(result.intercepted, false, `${options?.method ?? 'GET'} ${url} must be left to the browser`);
}
assert.equal(site.traffic.length, readsAt, 'Worker issued no auth/API/unknown asset request');
assert.equal(site.writes.length, 1, 'No private request polluted CacheStorage');
console.log('PASS Supabase/API, OAuth/PKCE, credentialed/range/unknown static requests bypass the worker entirely');

for (const url of ['/', '/search?q=pointers', '/explore', '/topic/ptr-pointer', '/account', '/community', '/messages?chat=fixture', '/notifications', '/u/test_learner', '/synthetic-404']) {
  const { response, intercepted } = await site.runFetch(url, { mode: 'navigate' });
  assert(intercepted, `navigation needs generic offline recovery: ${url}`);
  assert.equal(response?.headers.get('X-QA-Network'), 'yes', `online navigation stays network fresh: ${url}`);
  if (url === '/synthetic-404') assert.equal(response.status, 404, 'HTTP errors are not swallowed as offline');
}
assert.equal(site.writes.length, 1, 'Non-static runtime responses, including HTML, are never written');
assert(site.traffic.filter((request) => request.mode === 'navigate').every((request) =>
  request.cache === 'no-store' && request.credentials === 'same-origin'),
'Navigation forbids the HTTP cache but keeps regular same-origin request credentials');
await site.runFetch(jsPath, { destination: 'script' });
await site.runFetch(iconPath, { destination: 'image' });
assert.equal(site.traffic.slice(-2).every((request) => request.credentials === 'omit' && request.redirect === 'error'), true,
  'Versioned allowlist also uses anonymous non-redirecting network fetches');
assert(site.writes.some(({ url }) => url === origin + jsPath), 'Generated JS is eligible for cache');
assert(site.writes.some(({ url }) => url === origin + iconPath), 'Generated icon is eligible for cache');
const staticTraffic = site.traffic.length;
await site.runFetch(jsPath, { destination: 'script' });
assert.equal(site.traffic.length, staticTraffic, 'Hashed assets are cache-first');
await site.runFetch(iconPath, { destination: 'image' });
assert.equal(site.traffic.length, staticTraffic + 1, 'Unversioned icons stay network-first');

site.offline();
assert.equal(await (await site.runFetch(jsPath, { destination: 'script' })).response?.text(), payloads.get(jsPath).body);
for (const url of ['/', '/topic/ptr-pointer', '/account', '/messages?chat=fixture', '/notifications']) {
  const { response } = await site.runFetch(url, { mode: 'navigate' });
  assert.equal(await response?.text(), offlineBytes, `offline ${url} never appears as stale application/private HTML`);
}
assert.equal((await site.runFetch('/auth/callback?code=fake', { mode: 'navigate' })).intercepted, false);
assert.deepEqual(new Set(site.writes.map(({ url }) => new URL(url).pathname)), new Set([offlinePath, jsPath, iconPath]));
console.log('PASS navigations stay fresh; offline routes render generic page and authorized static reuse only');

const unavailableStorage = worker({ storageUnavailable: true, overrideFetch(request) {
  if (new URL(request.url).pathname === offlinePath) throw new Error('Unexpected offline route request');
} });
await unavailableStorage.dispatch('install');
assert.equal(unavailableStorage.traffic.length, 0);
assert.equal(unavailableStorage.writes.length, 0);
unavailableStorage.offline();
const builtFallback = (await unavailableStorage.runFetch('/account', { mode: 'navigate' })).response;
assert.equal(builtFallback.status, 503);
assert.equal(await builtFallback.text(), offlineBytes, 'Embedded fallback works even when CacheStorage is unavailable');
for (const [name, props] of [
  ['no-store', { headers: { 'Cache-Control': 'private, no-store', 'Content-Type': 'text/css', 'Content-Length': String(assets[cssPath].size) } }],
  ['redirected', { redirected: true, headers: { 'Content-Type': 'text/css', 'Content-Length': String(assets[cssPath].size) } }],
  ['wrong MIME', { headers: { 'Content-Type': 'text/html', 'Content-Length': String(assets[cssPath].size) } }],
  ['oversized', { headers: { 'Content-Type': 'text/css', 'Content-Length': '999999999' }, body: 'x'.repeat(assets[cssPath].size + 1) }],
  ['oversized and missing Content-Length', { headers: { 'Content-Type': 'text/css' }, body: 'x'.repeat(assets[cssPath].size + 1) }],
  ['wrong digest with matching size', { headers: { 'Content-Type': 'text/css' }, body: 'x'.repeat(assets[cssPath].size) }],
  ['uncacheable vary', { headers: { Vary: '*', 'Content-Type': 'text/css', 'Content-Length': String(assets[cssPath].size) } }],
  ['credential-varying response', { headers: { Vary: 'Accept-Encoding, Cookie', 'Content-Type': 'text/css' } }],
]) {
  const tampered = worker({
    overrideFetch(request) {
      return new URL(request.url).pathname === cssPath
        ? taggedResponse(props.body ?? payloads.get(cssPath).body, { url: request.url, ...props })
        : undefined;
    },
  });
  await tampered.dispatch('install');
  await tampered.runFetch(cssPath, { destination: 'style' }).catch(() => {});
  assert.equal(tampered.writes.some(({ url }) => new URL(url).pathname === cssPath), false, `${name} asset must not enter cache`);
}
console.log('PASS embedded offline document works without storage; inappropriate assets cannot downgrade cache safety');

const evictionNetwork = new Map();
const evictionConfig = {};
for (let i = 0; i < 40; i++) {
  const body = 'body{color:#000}/* fixture ' + i + ' */';
  const path = '/assets/stylesheet-fixture-' + i + '.css';
  evictionNetwork.set(path, body);
  evictionConfig[path] = {
    mime: 'text/css', size: Buffer.byteLength(body), hashed: true,
    sha256: createHash('sha256').update(body).digest('hex'),
  };
}
const bounded = worker({
  overrideConfig: { assets: evictionConfig },
  overrideFetch(request) {
    const body = evictionNetwork.get(new URL(request.url).pathname);
    return body === undefined ? undefined : taggedResponse(body, {
      headers: { 'Content-Type': 'text/css' }, url: request.url,
    });
  },
});
await bounded.dispatch('install');
for (const path of evictionNetwork.keys()) await bounded.runFetch(path);
const retained = bounded.buckets.get(bounded.current());
assert.equal(retained.size, 37, 'Retains 36 allowlisted assets plus the offline document');
assert(retained.has(origin + offlinePath));
assert(retained.has(origin + '/assets/stylesheet-fixture-39.css'));
assert(!retained.has(origin + '/assets/stylesheet-fixture-0.css'));
console.log('PASS bounded runtime asset retention keeps maximum 36 entries plus the offline fallback');
