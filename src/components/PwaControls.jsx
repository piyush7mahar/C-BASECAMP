import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { createVersionUpdate, isVersionPromptSafe } from '../pwa/versionUpdate.js';
import { useLocation } from 'react-router-dom';
import '../styles/pwa-controls.css';

const WORKER_URL = '/service-worker.js';
const IOS_DISMISSAL = 'basecamp-pwa-ios-guide-dismissed-v1';
const UPDATE_CHECK_AFTER = 30 * 60 * 1000;
const VERSION_TIMEOUT = 5000;
// Preserve install-guide placement. The version prompt is independent.
const QUIET_PATH = /^\/(?:auth|login|log-in|signin|sign-in|signup|sign-up|forgot-password|reset-password|account|community|messages|notifications|privacy|u)(?:\/|$)/i;
const EMPTY = Object.freeze({
  standalone: false, installed: false, canInstall: false, online: true,
  ios: false, iosDismissed: false, versionUpdateAvailable: false,
  versionOffer: null, versionApplying: false, versionUpdateError: '',
});

const listeners = new Set();
const observedWorkers = new WeakSet();
let snapshot = EMPTY;
let installPrompt = null;
let registration = null;
let editGeneration = 0;
let lastCheck = 0;
let checking = false;

function publish(changes) {
  if (Object.keys(changes).every((key) => snapshot[key] === changes[key])) return;
  snapshot = { ...snapshot, ...changes };
  for (const listener of listeners) listener();
}
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function iosSafari(navigator) {
  const agent = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/i.test(agent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return ios && /Version\/\d/.test(agent) && /Safari\//.test(agent)
    && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|GSA|YaBrowser|Yowser|Brave|UCBrowser/i.test(agent);
}
const versionUpdate = createVersionUpdate({
  notify: publish,
  getWaiting: () => registration?.waiting,
  getActive: () => registration?.active,
  getController: () => globalThis.navigator?.serviceWorker?.controller,
  readVersion: versionOf,
  reload: () => window.location.reload(),
});

function syncWaiting() {
  observe(registration?.waiting);
  versionUpdate.sync();
}

function observe(worker) {
  if (!worker || observedWorkers.has(worker)) return;
  observedWorkers.add(worker);
  worker.addEventListener('statechange', syncWaiting);
}

async function recheck() {
  if (!registration || !snapshot.online || document.visibilityState !== 'visible'
    || checking || Date.now() - lastCheck < UPDATE_CHECK_AFTER) return;
  checking = true;
  lastCheck = Date.now();
  try {
    await registration.update();
    syncWaiting();
  } catch { /* Keep the current app available when an update check fails. */ }
  finally { checking = false; }
}

function installBrowserListeners() {
  const noteEdit = (event) => {
    if (event.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) editGeneration++;
  };
  document.addEventListener('input', noteEdit, true);
  document.addEventListener('change', noteEdit, true);
  const standaloneMedia = window.matchMedia?.('(display-mode: standalone)');
  const fullscreenMedia = window.matchMedia?.('(display-mode: fullscreen)');
  const minimalMedia = window.matchMedia?.('(display-mode: minimal-ui)');
  const syncDisplay = () => {
    const standalone = navigator.standalone === true || Boolean(standaloneMedia?.matches || fullscreenMedia?.matches || minimalMedia?.matches);
    if (standalone) installPrompt = null;
    document.documentElement.toggleAttribute('data-basecamp-standalone', standalone);
    publish({ standalone, canInstall: Boolean(installPrompt && !standalone) });
  };
  let dismissed = false;
  try { dismissed = window.localStorage.getItem(IOS_DISMISSAL) === '1'; } catch {}
  publish({ ios: iosSafari(navigator), iosDismissed: dismissed, online: navigator.onLine !== false });
  syncDisplay();
  for (const media of [standaloneMedia, fullscreenMedia, minimalMedia]) {
    if (media?.addEventListener) media.addEventListener('change', syncDisplay);
    else media?.addListener?.(syncDisplay);
  }
  window.addEventListener('pageshow', syncDisplay);
  window.addEventListener('beforeinstallprompt', (event) => {
    if (snapshot.standalone || snapshot.installed || typeof event.prompt !== 'function') return;
    event.preventDefault();
    installPrompt = event;
    publish({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    publish({ installed: true, canInstall: false });
  });
  window.addEventListener('offline', () => publish({ online: false }));
  window.addEventListener('online', () => {
    publish({ online: true });
    void recheck();
  });

  if (!import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  let controller = sw.controller;
  sw.addEventListener('controllerchange', () => {
    const previous = controller;
    controller = sw.controller;
    versionUpdate.onControllerChange(previous, controller);
    syncWaiting();
  });
  async function register() {
    try {
      registration = await sw.register(WORKER_URL, { scope: '/', updateViaCache: 'none' });
      lastCheck = Date.now();
      registration.addEventListener('updatefound', () => { observe(registration.installing); syncWaiting(); });
      observe(registration.installing);
      syncWaiting();
      window.setInterval(recheck, UPDATE_CHECK_AFTER);
      document.addEventListener('visibilitychange', recheck);
    } catch { /* Installation support is optional and must not block the site. */ }
  }
  if (document.readyState === 'complete') void register();
  else window.addEventListener('load', register, { once: true });
}

if (typeof window !== 'undefined') installBrowserListeners();

function dismissIOS() {
  publish({ iosDismissed: true });
  try { window.localStorage.setItem(IOS_DISMISSAL, '1'); } catch {}
}

function versionOf(worker) {
  return new Promise((resolve, reject) => {
    if (typeof MessageChannel !== 'function') { reject(new Error('Version check unavailable')); return; }
    const channel = new MessageChannel();
    const finish = (version) => {
      clearTimeout(timer);
      channel.port1.close();
      if (version) resolve(version);
      else reject(new Error('Could not identify the update'));
    };
    const timer = setTimeout(() => finish(''), VERSION_TIMEOUT);
    channel.port1.onmessage = ({ data }) => finish(
      data?.type === 'PWA_VERSION' && typeof data.version === 'string' && data.version.length <= 96 ? data.version : ''
    );
    try { worker.postMessage({ type: 'PWA_GET_VERSION' }, [channel.port2]); }
    catch { channel.port2.close(); finish(''); }
  });
}

function connected() {
  return snapshot.online && navigator.onLine !== false;
}

const DRAFT_PATH = /^\/(?:playground|messages|account|login|signup|forgot-password|reset-password)(?:\/|$)/i;

function GlobalVersionPrompt({ view, location }) {
  const heading = useId();
  const [confirmation, setConfirmation] = useState(null);
  const guard = useRef(0);
  useLayoutEffect(() => {
    guard.current++;
    return () => { guard.current++; };
  }, [location.key, view.online]);
  if (!view.versionUpdateAvailable || !isVersionPromptSafe(location)) return null;

  const confirmed = confirmation?.key === location.key
    && confirmation?.offer === view.versionOffer
    && confirmation?.edits === editGeneration
    && confirmation?.guard === guard.current;

  function updateNow() {
    if (!connected() || view.versionApplying) return;
    const hasWork = editGeneration > 0 || DRAFT_PATH.test(location.pathname);
    const okay = confirmation?.key === location.key
      && confirmation?.offer === view.versionOffer
      && confirmation?.edits === editGeneration
      && confirmation?.guard === guard.current;
    if (hasWork && !okay) {
      setConfirmation({ key: location.key, offer: view.versionOffer, edits: editGeneration, guard: guard.current });
      return;
    }
    const startedAt = window.location.href;
    const edits = editGeneration;
    const generation = guard.current;
    setConfirmation(null);
    void versionUpdate.apply(() => connected() && !document.hidden && window.location.href === startedAt
      && editGeneration === edits && generation === guard.current);
  }

  return createPortal(<section className="basecamp-version-prompt" aria-labelledby={heading}>
    <h2 id={heading}>
      <svg viewBox="0 0 16 16" width="18" height="18" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M7 1h2v6h2v2H9v2H7V9H5V7h2zM1 10h2v3h10v-3h2v5H1z" />
      </svg>
      New C Basecamp version
    </h2>
    <p role="status">{view.versionApplying ? 'Applying the update…' : !view.online ? 'Reconnect to apply the update.' : confirmed
      ? 'Reloading discards unsaved work in this tab. Save it first, or choose Update Now again to continue.'
      : 'A new version is ready. Updating reloads this tab. Save any drafts first.'}</p>
    {view.versionUpdateError && <p role="alert">{view.versionUpdateError}</p>}
    <div className="basecamp-version-actions">
      <button type="button" onClick={updateNow} disabled={view.versionApplying || !view.online}>Update Now</button>
      <button type="button" onClick={() => { setConfirmation(null); versionUpdate.later(); }} disabled={view.versionApplying}>Later</button>
    </div>
  </section>, document.body);
}

export function PwaControls() {
  const location = useLocation();
  const { pathname } = location;
  const view = useSyncExternalStore(subscribe, () => snapshot, () => EMPTY);
  const [installNote, setInstallNote] = useState('');
  const allowed = !QUIET_PATH.test(pathname);
  const canInstall = allowed && view.online && view.canInstall && !view.installed && !view.standalone;
  const showIOS = allowed && view.online && view.ios && !view.iosDismissed && !view.standalone && !view.installed && !canInstall;
  useEffect(() => { setInstallNote(''); }, [pathname, view.online]);

  async function requestInstall() {
    if (!canInstall || !connected() || !installPrompt) return;
    const request = installPrompt;
    installPrompt = null;
    publish({ canInstall: false });
    try {
      await request.prompt();
      const result = await request.userChoice;
      if (result?.outcome === 'accepted') setInstallNote('Install request accepted by your browser.');
    } catch { setInstallNote('Install wasn’t available this time. Try your browser’s install menu.'); }
  }

  return <>
    <span className="visually-hidden" aria-live="polite">
      {view.versionUpdateAvailable && isVersionPromptSafe(location) ? 'A new C Basecamp version is ready.' : ''}
    </span>
    <GlobalVersionPrompt view={view} location={location} />
    {allowed && (canInstall || showIOS || installNote) && <div className="basecamp-pwa-controls" role="region" aria-label="C Basecamp app">
    {canInstall && <button type="button" className="basecamp-pwa-button basecamp-pwa-button--install" onClick={() => { void requestInstall(); }}>
      <svg viewBox="0 0 16 16" width="16" height="16" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M2 1h12v2H2zm0 2h2v10H2zm10 0h2v10h-2zM2 13h12v2H2zM7 4h2v4h2v2H9v1H7v-1H5V8h2z" />
      </svg>
      <span>Install C Basecamp</span>
    </button>}
    {installNote && <p role="status">{installNote}</p>}
    {showIOS && <section className="basecamp-pwa-note" aria-label="Install on iPhone or iPad">
      <div><strong>Add C Basecamp to your Home Screen</strong>
        <p>In Safari, tap <b>Share</b> → <b>Add to Home Screen</b>, then <b>Add</b>. If offered, leave <b>Open as Web App</b> on.</p></div>
      <button type="button" className="basecamp-pwa-button" onClick={dismissIOS}>Dismiss install tip</button>
    </section>}
    </div>}
  </>;
}
