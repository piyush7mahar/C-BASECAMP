import assert from 'node:assert/strict';
import { createVersionUpdate, isVersionPromptSafe } from '../src/pwa/versionUpdate.js';

function fixture() {
  let waiting, active, controller, timer, view, pauseProbe;
  let allowed = true;
  let reloads = 0, probes = 0;
  const posts = [];
  const flow = createVersionUpdate({
    notify: (state) => { view = state; },
    getWaiting: () => waiting, getActive: () => active, getController: () => controller,
    readVersion: (worker) => { probes++; return pauseProbe ?? Promise.resolve(worker.version); },
    reload: () => { reloads++; },
    setTimer: (run) => { timer = run; return 1; },
    clearTimer: () => { timer = null; },
  });
  return {
    flow, posts,
    get reloads() { return reloads; },
    get probes() { return probes; },
    get view() { return view; },
    select: (worker) => { waiting = worker; flow.sync(); },
    use: (worker) => {
      const before = controller;
      worker.state = 'activated';
      active = controller = worker;
      waiting = null;
      flow.onControllerChange(before, worker);
    },
    worker: (version) => ({ version, state: 'installed', postMessage: (msg) => posts.push(msg) }),
    apply: () => flow.apply(() => allowed),
    allow: (value) => { allowed = value; },
    expire: () => timer?.(),
    pauseProbe() {
      let resume;
      pauseProbe = new Promise((resolve) => { resume = resolve; });
      return (value) => { pauseProbe = null; resume(value); };
    },
  };
}

{
  const f = fixture(), a = f.worker('a'), b = f.worker('b');
  f.flow.sync();
  assert.equal(f.view.versionUpdateAvailable, false);
  f.select(a);
  assert.equal(f.view.versionUpdateAvailable, false, 'First install is not an update');
  f.use(a);
  assert.equal(f.view.versionUpdateAvailable, false);
  f.select(b);
  assert.equal(f.view.versionUpdateAvailable, true);
  f.flow.later();
  f.flow.sync();
  f.use(b);
  assert.equal(f.view.versionUpdateAvailable, false);
  assert.equal(f.reloads, 0);
  f.select(f.worker('c'));
  assert.equal(f.view.versionUpdateAvailable, true);
}
{
  const f = fixture(), b = f.worker('b');
  f.use(f.worker('a')); f.select(b);
  await Promise.all([f.apply(), f.apply()]);
  assert.deepEqual(f.posts, [{ type: 'PWA_SKIP_WAITING', version: 'b' }]);
  assert.equal(f.reloads, 0);
  f.use(b); f.flow.sync(); await f.apply();
  assert.equal(f.reloads, 1);
  assert.equal(f.view.versionUpdateAvailable, false);
}
{
  const f = fixture(), b = f.worker('b');
  f.use(f.worker('a')); f.select(b); f.allow(false);
  await f.apply();
  assert.equal(f.probes, 0);
  f.allow(true);
  const resume = f.pauseProbe(), attempt = f.apply();
  f.allow(false); resume('b'); await attempt;
  assert.equal(f.posts.length, 0);
  f.allow(true); await f.apply(); f.allow(false); f.use(b);
  assert.equal(f.reloads, 0);
  assert.equal(f.view.versionUpdateAvailable, true);
  f.allow(true); await f.apply();
  assert.equal(f.reloads, 1);
}
{
  const f = fixture(), c = f.worker('c');
  f.use(f.worker('a')); f.use(f.worker('b'));
  assert.equal(f.view.versionUpdateAvailable, true);
  assert.equal(f.reloads, 0, 'Other tab activation must not reload this tab');
  f.select(c); await f.apply(); f.expire();
  assert.match(f.view.versionUpdateError, /could not be applied/);
  assert.equal(f.view.versionApplying, false);
  await f.apply(); c.state = 'redundant'; f.flow.sync();
  assert.equal(f.reloads, 0);
}
for (const path of ['/', '/search?q=pointers', '/topic/intro', '/community', '/messages?chat=fixture', '/account', '/playground', '/login', '/reset-password']) {
  assert(isVersionPromptSafe(new URL(path, 'https://demo.invalid')), path);
}
for (const path of ['/auth/callback', '/%61uth/confirm', '/reset-password?Token_Hash=synthetic', '/login#access_token=synthetic']) {
  assert(!isVersionPromptSafe(new URL(path, 'https://demo.invalid')), path);
}
console.log('Passed: simulated version waiting, Later, new offer, one activation/reload, offline/edit guard, other-tab safety, timeout/retry, and callback exclusions.');
