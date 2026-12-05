import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import monalSprite from '../assets/neel-monal.svg';
import { useProfileMotionPaused } from '../components/ProfileMotion.jsx';
import { aimFlight, clamp, FLIGHT_MAX_X, FLIGHT_MAX_Y, FLIGHT_MIN_X, FLIGHT_MIN_Y, newFlight, stepFlight, WORLD_HEIGHT } from '../game/neelGame.js';
import { drawFlight } from '../game/neelDraw.js';
import '../styles/neel-run.css';

const BEST_KEY = 'c-basecamp-neel-best-v1';
const UP = [0, -1], DOWN = [0, 1], LEFT = [-1, 0], RIGHT = [1, 0];
const DIRECTIONS = { ArrowUp: UP, w: UP, ArrowDown: DOWN, s: DOWN,
  ArrowLeft: LEFT, a: LEFT, ArrowRight: RIGHT, d: RIGHT };
const DPAD = [['up', UP], ['left', LEFT], ['down', DOWN], ['right', RIGHT]];
const ARROW_ICON = {
  up: 'M10 2h4v3h3v3h3v4h-6v10h-4V12H4V8h3V5h3z',
  down: 'M10 22h4v-3h3v-3h3v-4h-6V2h-4v10H4v4h3v3h3z',
  left: 'M2 10v4h3v3h3v3h4v-6h10v-4H12V4H8v3H5v3z',
  right: 'M22 10v4h-3v3h-3v3h-4v-6H2v-4h10V4h4v3h3v3z',
};
const EMPTY_SIZE = { width: 0, height: 0, dpr: 1, world: 320 };

function readBest() {
  try {
    const value = Number(localStorage.getItem(BEST_KEY) || 0);
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  } catch { return 0; }
}

function useReducedMotion() {
  const [reduced, set] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => set(media.matches);
    if (media.addEventListener) media.addEventListener('change', change);
    else media.addListener(change);
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', change);
      else media.removeListener(change);
    };
  }, []);
  return reduced;
}

export default function NeelRun() {
  const motionPaused = useProfileMotionPaused();
  const reduced = useReducedMotion();
  const calm = motionPaused || reduced;
  const [mode, setMode] = useState('intro');
  const [result, setResult] = useState({ score: 0, best: readBest(), error: '' });
  const [canvasReady, setCanvasReady] = useState(true);
  const modeRef = useRef('intro');
  const canvas = useRef(null);
  const stage = useRef(null);
  const scoreNode = useRef(null);
  const overlayButton = useRef(null);
  const focusWhenPaused = useRef(false);
  const score = useRef(0);
  const best = useRef(result.best);
  const flight = useRef(newFlight());
  const keys = useRef(new Map());
  const pointer = useRef(null);
  const holds = useRef(new Map());
  const time = useRef(0);
  const bird = useRef(null);
  const size = useRef(EMPTY_SIZE);

  useEffect(() => {
    const main = stage.current?.closest('.valley-content-page');
    main?.classList.add('basecamp-neel-route');
    return () => main?.classList.remove('basecamp-neel-route');
  }, []);

  const changeMode = useCallback((next) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  const showScore = useCallback((value) => {
    if (score.current === value) return;
    score.current = value;
    if (scoreNode.current) scoreNode.current.textContent = String(value);
  }, []);

  const paint = useCallback(() => {
    const { width, height, dpr, world } = size.current;
    if (!width || !height) return;
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr * width / world, 0, 0, dpr * height / WORLD_HEIGHT, 0, 0);
    drawFlight(ctx, world, flight.current, modeRef.current, time.current, calm, bird.current);
  }, [calm]);

  useEffect(() => {
    const field = canvas.current;
    if (!field?.getContext('2d')) { setCanvasReady(false); return; }
    let frame = 0;
    const resize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { width, height } = field.getBoundingClientRect();
        if (!width || !height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2, 1850 / width, 1000 / height);
        size.current = { width, height, dpr, world: clamp(width / height * WORLD_HEIGHT, 260, 1100) };
        field.width = Math.max(1, Math.round(width * dpr));
        field.height = Math.max(1, Math.round(height * dpr));
        paint();
      });
    };
    const img = new Image();
    img.onload = paint;
    img.src = monalSprite;
    bird.current = img;
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    observer?.observe(field);
    window.addEventListener('resize', resize);
    resize();
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
      img.onload = null;
    };
  }, [paint]);

  const clearInputs = useCallback(() => {
    keys.current.clear();
    pointer.current = null;
    for (const { button } of holds.current.values()) button.removeAttribute('data-held');
    holds.current.clear();
    flight.current.target = flight.current.y;
  }, []);

  const releaseHold = useCallback((id) => {
    const held = holds.current.get(id);
    if (!held) return;
    holds.current.delete(id);
    if (![...holds.current.values()].some(({ button }) => button === held.button)) held.button.removeAttribute('data-held');
  }, []);

  useEffect(() => {
    const orientation = () => clearInputs();
    const release = (event) => releaseHold(event.pointerId);
    window.addEventListener('orientationchange', orientation);
    window.screen?.orientation?.addEventListener?.('change', orientation);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('orientationchange', orientation);
      window.screen?.orientation?.removeEventListener?.('change', orientation);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      clearInputs();
    };
  }, [clearInputs, releaseHold]);

  const pause = useCallback((focus = true) => {
    if (modeRef.current !== 'running') return;
    focusWhenPaused.current = focus;
    clearInputs();
    changeMode('paused');
  }, [changeMode, clearInputs]);

  useEffect(() => {
    const hidden = () => { if (document.hidden) pause(false); };
    const pagehide = () => pause(false);
    const loseFocus = () => pause(false);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', pagehide);
    window.addEventListener('blur', loseFocus);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', pagehide);
      window.removeEventListener('blur', loseFocus);
    };
  }, [pause]);

  useEffect(() => {
    if (mode === 'running') stage.current?.focus({ preventScroll: true });
    else if (mode === 'over' || (mode === 'paused' && focusWhenPaused.current)) {
      overlayButton.current?.focus({ preventScroll: true });
    }
  }, [mode]);

  useEffect(() => {
    let frame = 0;
    let then = null;
    const tick = (now) => {
      if (document.hidden) { if (modeRef.current === 'running') pause(false); then = null; }
      if (mode !== modeRef.current) return;
      const dt = then === null ? 0 : Math.min(.042, Math.max(0, (now - then) / 1000));
      then = now;
      if (!document.hidden) {
        if (dt > 0 && (mode === 'running' || (mode === 'intro' && !calm))) time.current += dt;
        if (dt > 0 && mode === 'running' && size.current.width) {
          let x = 0, y = 0;
          for (const [dx, dy] of keys.current.values()) { x += dx; y += dy; }
          for (const { vector: [dx, dy] } of holds.current.values()) { x += dx; y += dy; }
          stepFlight(flight.current, dt, { x: Math.sign(x), y: Math.sign(y) }, size.current.world);
          showScore(flight.current.score);
          if (flight.current.hit && flight.current.hitTime >= .38) {
            const { error, hitCode, score: total } = flight.current;
            if (total > best.current) {
              best.current = total;
              try { localStorage.setItem(BEST_KEY, String(total)); } catch {}
            }
            setResult({ score: total, best: best.current, error, hitCode });
            clearInputs();
            changeMode('over');
            return;
          }
        }
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    paint();
    if (mode === 'running' || (mode === 'intro' && !calm)) frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [calm, mode, changeMode, clearInputs, paint, pause, showScore]);

  function start() {
    if (!canvasReady || document.hidden) return;
    flight.current = newFlight();
    time.current = 0;
    clearInputs();
    showScore(0);
    changeMode('running');
  }

  function resume() {
    if (!canvasReady || document.hidden || modeRef.current !== 'paused') return;
    changeMode('running');
  }

  function steer(event) {
    const rect = canvas.current.getBoundingClientRect();
    if (!rect.height) return;
    aimFlight(flight.current, (event.clientY - rect.top) * WORLD_HEIGHT / rect.height);
  }

  function onPointerDown(event) {
    if (modeRef.current !== 'running' || !event.isPrimary || event.button !== 0 || event.target !== canvas.current) return;
    pointer.current = event.pointerId;
    try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* Capture can be lost before dispatch. */ }
    steer(event);
  }

  function onPointerMove(event) {
    if (modeRef.current !== 'running' || event.pointerId !== pointer.current) return;
    steer(event);
  }

  function stopPointer(event) {
    if (pointer.current === event.pointerId) pointer.current = null;
  }

  function onKeyDown(event) {
    if (modeRef.current !== 'running' || event.target !== stage.current || event.altKey || event.ctrlKey || event.metaKey) return;
    const name = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (Object.hasOwn(DIRECTIONS, name)) {
      event.preventDefault();
      if (!keys.current.has(name)) {
        const vector = DIRECTIONS[name];
        keys.current.set(name, vector);
        if (!event.repeat) nudge(vector);
      }
    } else if (name === 'Escape' || name === 'p' || name === ' ') {
      event.preventDefault();
      pause();
    }
  }

  function onKeyUp(event) {
    const name = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.current.delete(name);
  }
  function onStageBlur() { clearInputs(); }

  function nudge(vector) {
    const [x, y] = vector;
    const state = flight.current;
    state.x = clamp(state.x + x * 19 / size.current.world, FLIGHT_MIN_X, FLIGHT_MAX_X);
    state.y = clamp(state.y + y * 19, FLIGHT_MIN_Y, FLIGHT_MAX_Y);
    state.target = state.y;
  }

  function onPadDown(event, vector) {
    if (modeRef.current !== 'running' || event.button !== 0) return;
    event.preventDefault();
    const button = event.currentTarget;
    if (holds.current.has(event.pointerId)) return;
    nudge(vector);
    holds.current.set(event.pointerId, { vector, button });
    button.setAttribute('data-held', '');
    try { button.setPointerCapture?.(event.pointerId); } catch { /* Capture is optional. */ }
  }

  function onPadMove(event) {
    if (!holds.current.has(event.pointerId)) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left - 6 || event.clientX > bounds.right + 6 ||
      event.clientY < bounds.top - 6 || event.clientY > bounds.bottom + 6) releaseHold(event.pointerId);
  }

  return (
    <section className="neel-run" aria-labelledby="neel-run-heading">
      <div className="neel-run__heading">
        <p className="neel-run__kicker">C Basecamp / Flight Deck</p>
        <h1 id="neel-run-heading">Neel’s Himalayan Run</h1>
        <p>Dodge the bugs. Climb the summit.</p>
      </div>
      <div className="neel-run__machine">
        <div className="neel-run__toolbar">
          <div className="neel-run__counter"><span>Score</span> <span ref={scoreNode}>0</span></div>
          <div className="neel-run__counter"><span>Best</span> <span>{result.best}</span></div>
          {mode === 'running' && <button className="neel-run__button neel-run__pause" type="button" onClick={() => pause()}>Pause</button>}
        </div>
        <div
          className="neel-run__stage" ref={stage} data-running={mode === 'running'} data-mode={mode}
          tabIndex={mode === 'running' ? 0 : -1}
          role="region" aria-label="Flight area"
          aria-describedby="neel-run-controls"
          onKeyDown={onKeyDown} onKeyUp={onKeyUp} onBlur={onStageBlur}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={stopPointer} onPointerCancel={stopPointer} onLostPointerCapture={stopPointer}
        >
          <canvas ref={canvas} aria-hidden="true" />
          {mode !== 'running' && (
            <div className="neel-run__overlay">
              <div className="neel-run__screen">
                {!canvasReady ? (
                  <>
                    <h2>Canvas unavailable</h2>
                    <p>This browser can’t render the game.</p>
                    <Link className="neel-run__button" to="/">Back to Basecamp</Link>
                  </>
                ) : mode === 'intro' ? (
                  <>
                    <p className="neel-run__signal">■ &nbsp;FLIGHT READY</p>
                    <h2>Dodge the bugs.<br />Climb the summit.</h2>
                    <button className="neel-run__button" type="button" ref={overlayButton} onClick={start}>Start</button>
                  </>
                ) : mode === 'paused' ? (
                  <>
                    <h2>Flight paused</h2>
                    <p>Neel is holding position.</p>
                    <button className="neel-run__button" type="button" ref={overlayButton} onClick={resume}>Resume</button>
                  </>
                ) : (
                  <>
                    <p className="neel-run__signal neel-run__signal--error">■ &nbsp;ERROR</p>
                    <h2>Start over?</h2>
                    <p className="neel-run__error">{result.error}</p>
                    <p>Hit <code>{result.hitCode}</code> · Score: {result.score} · Best: {result.best}</p>
                    <div className="neel-run__actions">
                      <button className="neel-run__button" type="button" ref={overlayButton} onClick={start}>Retry</button>
                      <Link className="neel-run__button neel-run__button--secondary" to="/">Back to Basecamp</Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="neel-run__handset">
        <div className="neel-run__dpad" role="group" aria-label="Flight direction controls">
          {DPAD.map(([name, vector]) => (
            <button key={name} type="button" className={`neel-run__direction neel-run__direction--${name}`}
              aria-label={`Move ${name}`} disabled={mode !== 'running'}
              onPointerDown={(event) => onPadDown(event, vector)} onPointerMove={onPadMove}
              onPointerUp={(event) => releaseHold(event.pointerId)}
              onPointerCancel={(event) => releaseHold(event.pointerId)}
              onPointerLeave={(event) => releaseHold(event.pointerId)}
              onLostPointerCapture={(event) => releaseHold(event.pointerId)}
              onBlur={clearInputs} onClick={(event) => { if (event.detail === 0 && modeRef.current === 'running') nudge(vector); }}>
              <svg width="24" height="24" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
                <path d={ARROW_ICON[name]} fill="currentColor" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div className="neel-run__footer">
        <p id="neel-run-controls">
          <span className="neel-run__keys"><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> or <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> to steer. <kbd>Esc</kbd> to pause. </span>
          <span className="neel-run__touch">Tap or hold the direction pad. You can also drag in the flight area to steer up or down. </span>
          <span>Best score stays on this device.</span>
        </p>
        <Link to="/">← Back to Basecamp</Link>
      </div>
    </section>
  );
}
