import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/pwa-controls.css';

const WORKER_URL = '/service-worker.js';
const IOS_DISMISSAL = 'basecamp-pwa-ios-guide-dismissed-v1';
const UPDATE_CHECK_AFTER = 30 * 60 * 1000;
const VERSION_TIMEOUT = 5000;
const ACTIVATE_TIMEOUT = 15000;
// Leave auth flows, private inputs, and forms alone. Updates can be applied
// from the home page or any public learning route instead.
const QUIET_PATH = /^\/(?:auth|login|log-in|signin|sign-in|signup|sign-up|forgot-password|reset-password|account|community|messages|notifications|privacy|u)(?:\/|$)/i;
const EMPTY = Object.freeze({
  standalone: false, installed: false, canInstall: false, online: true,
  ios: false, iosDismissed: false, waiting: false, activating: false,
  reloadReady: false, updateError: '',
});

const listeners = new Set();
const observedWorkers = new WeakSet();
let snapshot = EMPTY;
let installPrompt = null;
let registration = null;
let selectedWorker = null;
let activationTimer = null;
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
function syncWaiting() {
  const next = registration?.waiting;
  publish({ waiting: Boolean(next && (registration.active || navigator.serviceWorker.controller)) });
  observe(next);
}

function completeActivation(worker) {
  if (selectedWorker !== worker) return;
  selectedWorker = null;
  clearTimeout(activationTimer);
  publish({ activating: false, waiting: false, reloadReady: true, updateError: '' });
}

function activationError() {
  selectedWorker = null;
  clearTimeout(activationTimer);
  publish({ activating: false, updateError: 'Could not activate the update. Try again when you’re online.' });
  syncWaiting();
}

function observe(worker) {
  if (!worker || observedWorkers.has(worker)) return;
  observedWorkers.add(worker);
  worker.addEventListener('statechange', () => {
    if (worker.state === 'activated') completeActivation(worker);
    if (worker === selectedWorker && worker.state === 'redundant') activationError();
    syncWaiting();
  });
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
    if (selectedWorker && selectedWorker === controller) completeActivation(controller);
    if (previous && controller && previous !== controller) publish({ reloadReady: true });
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

async function activateUpdate(stillAllowed) {
  const worker = registration?.waiting;
  if (!worker || !snapshot.online || snapshot.activating || !stillAllowed()) { syncWaiting(); return; }
  publish({ activating: true, updateError: '' });
  try {
    const version = await versionOf(worker);
    // The user could move to a draft/auth flow while the version probe ran.
    // A worker may also be replaced during that same small window.
    if (!snapshot.online || !stillAllowed()) { publish({ activating: false }); return; }
    if (worker !== registration?.waiting) { publish({ activating: false }); syncWaiting(); return; }
    selectedWorker = worker;
    activationTimer = setTimeout(activationError, ACTIVATE_TIMEOUT);
    worker.postMessage({ type: 'PWA_SKIP_WAITING', version });
  } catch { activationError(); }
}

function connected() {
  return snapshot.online && navigator.onLine !== false;
}

export function PwaControls() {
  const { pathname } = useLocation();
  const view = useSyncExternalStore(subscribe, () => snapshot, () => EMPTY);
  const [installNote, setInstallNote] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const allowed = !QUIET_PATH.test(pathname);
  const canInstall = allowed && view.online && view.canInstall && !view.installed && !view.standalone;
  const showIOS = allowed && view.online && view.ios && !view.iosDismissed && !view.standalone && !view.installed && !canInstall;
  const showUpdate = allowed && view.online && (view.waiting || view.activating || view.reloadReady || view.updateError);
  // Footer survives SPA navigation; reset confirmations on route/connection changes.
  useEffect(() => { setConfirmation(''); setInstallNote(''); }, [pathname, view.online]);
  // Async activation must stop if the user enters a sensitive route during
  // the version handshake. Subscribe to rendered pathname without globals.
  const [guard] = useState(() => ({ generation: 0 }));
  useEffect(() => {
    guard.generation++;
    return () => { guard.generation++; };
  }, [guard, pathname]);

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

  if (!allowed || (!canInstall && !showIOS && !showUpdate && !installNote)) return null;
  return <div className="basecamp-pwa-controls" role="region" aria-label="C Basecamp app">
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
    {showUpdate && <section className="basecamp-pwa-note" aria-label="App update">
      <div><strong>{view.reloadReady ? 'Reload to use the latest C Basecamp' : 'A C Basecamp update is available'}</strong>
        {view.updateError && <p role="alert">{view.updateError}</p>}
        {view.activating && <p role="status">Activating the update… This page will stay open.</p>}
        {view.reloadReady && <p>Save or send any drafts before reloading. Other open tabs won’t reload.</p>}
        {!view.activating && !view.reloadReady && <p>Activate now, then reload when you’re ready. Activation won’t reload any tab.</p>}
        {confirmation === 'reload' && <p>Reloading discards unsaved input in this tab.</p>}
      </div>
      <div className="basecamp-pwa-actions">
        {!view.reloadReady && view.waiting && <button type="button" className="basecamp-pwa-button" disabled={view.activating} onClick={() => {
          const generation = guard.generation;
          void activateUpdate(() => allowed && generation === guard.generation);
        }}>{view.activating ? 'Activating…' : 'Activate update'}</button>}
        {view.reloadReady && confirmation !== 'reload' && <button type="button" className="basecamp-pwa-button"
          onClick={() => setConfirmation('reload')}>Reload to update</button>}
        {view.reloadReady && confirmation === 'reload' && <>
          <button type="button" className="basecamp-pwa-button" onClick={() => {
            if (allowed && connected()) window.location.reload();
          }}>Reload now</button>
          <button type="button" className="basecamp-pwa-button" onClick={() => setConfirmation('')}>Keep this tab open</button>
        </>}
      </div>
    </section>}
  </div>;
}
