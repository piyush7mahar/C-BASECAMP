import { useEffect } from 'react';

// One observer for the page, not a separate timer per card. Decorations are
// presentation only; when not visible, the shapes retain their static frame.
const families = [
  ['terminal', '.result-card,.code-example,.syntax-block,.output-panel,.topic-prototype,.syntax-block-wrapper,.code-legend'],
  ['guide', '.callout,.key-concept,.explanation-block,.rules-list,.definition-block,.notes-block,.topic-section,.incorrect-correct-item'],
  ['table', '.comparison-table,.dry-run-table-wrapper,.table-responsive'],
  ['practice', '.practice-section,.difficulty-group,.viva-section,.viva-answer'],
  ['navigation', '.lesson-completion,.lesson-nav-item,.lesson-sidebar-related,.lesson-related-links > a,.lesson-toc a,.filter-group,.result-group'],
  ['library', '.category-card,.related-card,.index-link,.quick-link,.feature-card,.roadmap-card,.system-cards > a,.empty-panel,.no-results'],
];

export function mountPixelPanels(container, api = window) {
  let scheduled = 0;
  let disposed = false;
  const items = new Map();
  const observer = typeof api.IntersectionObserver === 'function' ?
    new api.IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (items.has(target)) target.toggleAttribute('data-pixel-inview', isIntersecting);
      }
    }, { threshold: 0 }) : null;

  const collect = () => {
    const next = new Map();
    for (const [kind, selectors] of families) {
      for (const target of container.querySelectorAll(selectors)) {
        if (next.has(target) || target.closest('.adventure-page-ambient, .topic-banner, .code-content, .syntax-content, .output-content')) continue;
        next.set(target, kind);
      }
    }
    for (const target of items.keys()) {
      if (next.has(target)) continue;
      observer?.unobserve(target);
      target.removeAttribute('data-pixel-inview');
      target.removeAttribute('data-pixel-panel');
      items.delete(target);
    }
    for (const [target, kind] of next) {
      if (items.get(target) === kind) continue;
      target.dataset.pixelPanel = kind;
      const fresh = !items.has(target);
      items.set(target, kind);
      if (fresh) observer?.observe(target);
    }
  };
  collect();

  const changes = typeof api.MutationObserver === 'function' ?
    new api.MutationObserver(() => {
      if (scheduled || disposed) return;
      scheduled = api.requestAnimationFrame(() => {
        scheduled = 0;
        if (!disposed) collect();
      });
    }) : null;
  changes?.observe(container, { childList: true, subtree: true });

  return () => {
    disposed = true;
    if (scheduled) api.cancelAnimationFrame(scheduled);
    observer?.disconnect();
    changes?.disconnect();
    for (const target of items.keys()) {
      target.removeAttribute('data-pixel-inview');
      target.removeAttribute('data-pixel-panel');
    }
    items.clear();
  };
}

export default function PixelPanelObserver({ target }) {
  useEffect(() => {
    if (!target.current) return;
    return mountPixelPanels(target.current);
  }, [target]);
  return null;
}
