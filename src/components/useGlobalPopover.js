import { useLayoutEffect } from 'react';

const SPACE = 6;
const GUTTER = 12;

export function placeGlobalPopover(anchor, box, viewport, padding, wide) {
  const screenLeft = viewport.left + Math.max(GUTTER, padding.left);
  const screenRight = viewport.right - Math.max(GUTTER, padding.right);
  const width = Math.max(0, Math.min(wide ? 352 : 272, screenRight - screenLeft));
  const left = Math.max(screenLeft, Math.min(anchor.right - width, screenRight - width));
  // Both panels live below the whole header. Mobile's second search/owner row
  // stays exposed, but the overlay's horizontal position follows its trigger.
  const top = Math.max(anchor.bottom, box.bottom, viewport.top) + SPACE;
  return {
    width, left: left - anchor.left, top: top - anchor.top,
    maxHeight: Math.max(0, viewport.bottom - top - GUTTER),
  };
}

export default function useGlobalPopover(mode, wrapperRef, close) {
  useLayoutEffect(() => {
    if (!mode) return undefined;
    const wrapper = wrapperRef.current;
    const anchor = wrapper?.querySelector('.global-control-anchor[data-active]');
    const trigger = anchor?.querySelector('.global-control-trigger');
    const panel = anchor?.querySelector('.global-control-popover');
    const header = wrapper?.closest('.site-header');
    const container = header?.querySelector('.header-container');
    if (!anchor || !trigger || !panel || !header || !container) return undefined;
    const viewport = window.visualViewport;
    let frame = 0;
    const position = () => {
      const root = document.documentElement;
      const computed = getComputedStyle(container);
      const box = {
        left: viewport?.offsetLeft || 0, top: viewport?.offsetTop || 0,
        right: Math.min(root.clientWidth, (viewport?.offsetLeft || 0) + (viewport?.width || root.clientWidth)),
        bottom: Math.min(root.clientHeight, (viewport?.offsetTop || 0) + (viewport?.height || root.clientHeight)),
      };
      const padding = { left: parseFloat(computed.paddingLeft) || 0, right: parseFloat(computed.paddingRight) || 0 };
      const placed = placeGlobalPopover(anchor.getBoundingClientRect(), header.getBoundingClientRect(),
        box, padding, panel.dataset.panelSize === 'wide');
      for (const [key, value] of Object.entries(placed)) panel.style.setProperty('--global-panel-' + key, value + 'px');
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; position(); });
    };
    const outside = (event) => {
      if (!anchor.contains(event.target)) close();
    };
    const escape = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      close();
      trigger.focus({ preventScroll: true });
    };
    position();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    observer?.observe(header);
    observer?.observe(anchor);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    viewport?.addEventListener('resize', schedule);
    viewport?.addEventListener('scroll', schedule);
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    document.addEventListener('keydown', escape);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule);
      viewport?.removeEventListener('resize', schedule);
      viewport?.removeEventListener('scroll', schedule);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      document.removeEventListener('keydown', escape);
    };
  }, [mode, wrapperRef, close]);
}
