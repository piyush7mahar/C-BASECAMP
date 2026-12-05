// Only the tab that explicitly chose Update Now may reload itself.
// Other tabs may show a fresh, user-controlled reload offer.
export function createVersionUpdate({ notify, getWaiting, getActive, getController, readVersion, reload,
  setTimer = setTimeout, clearTimer = clearTimeout, timeout = 15_000 }) {
  let current = null;
  let dismissed = null;
  let external = null;
  let pending = null;
  let timer = null;
  let error = '';
  let reloaded = false;

  const activeIs = (worker) => Boolean(worker && worker.state === 'activated'
    && (getActive() === worker || getController() === worker));
  function publish() {
    const waiting = getWaiting();
    const offer = waiting && (getActive() || getController()) ? waiting : null;
    current = pending?.worker ?? offer ?? (activeIs(external) ? external : null);
    notify({ versionUpdateAvailable: Boolean(current && current !== dismissed && !reloaded),
      versionOffer: current, versionApplying: Boolean(pending), versionUpdateError: error });
  }
  function clearPending() {
    pending = null;
    if (timer !== null) clearTimer(timer);
    timer = null;
  }
  function failed() {
    clearPending();
    error = 'The update could not be applied. Try again when you’re online.';
    publish();
  }
  function finish() {
    if (reloaded) return;
    reloaded = true;
    publish();
    reload();
  }
  function sync() {
    if (pending?.sent && activeIs(pending.worker)) {
      const { worker, allowed } = pending;
      clearPending();
      external = worker;
      if (allowed()) { finish(); return; }
      // A new draft, navigation or disconnect invalidated consent. The
      // update may be active, but this tab still needs fresh confirmation.
      error = '';
    } else if (pending && pending.worker.state === 'redundant') {
      failed();
      return;
    }
    publish();
  }
  function onControllerChange(previous, next) {
    if (previous && next && previous !== next) external = next;
    sync();
  }
  function later() {
    if (pending || !current) return;
    dismissed = current;
    error = '';
    publish();
  }
  async function apply(allowed) {
    publish();
    const worker = current;
    if (!worker || pending || reloaded || worker === dismissed || !allowed()) return;
    error = '';
    if (activeIs(worker)) { finish(); return; }
    const attempt = { worker, allowed, sent: false };
    pending = attempt;
    publish();
    try {
      const version = await readVersion(worker);
      if (pending !== attempt) return;
      if (worker !== getWaiting() || !allowed()) {
        if (activeIs(worker)) external = worker;
        clearPending();
        sync();
        return;
      }
      attempt.sent = true;
      timer = setTimer(failed, timeout);
      worker.postMessage({ type: 'PWA_SKIP_WAITING', version });
    } catch {
      if (pending === attempt) failed();
    }
  }
  return { sync, onControllerChange, later, apply };
}

export function isVersionPromptSafe(location) {
  try {
    const path = decodeURIComponent(location.pathname).replace(/\\/g, '/').replace(/\/{2,}/g, '/');
    if (/^\/auth(?:\/|$)/i.test(path)) return false;
    const token = /^(?:access_token|refresh_token|token|token_hash|code|id_token|provider_token|provider_refresh_token|error|error_code|error_description)$/i;
    return [location.search, location.hash?.slice(1)].every((value) =>
      [...new URLSearchParams(value).keys()].every((key) => !token.test(key)));
  } catch { return false; }
}
