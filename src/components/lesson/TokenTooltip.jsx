import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getExplanation } from '../../utils/tokenExplanations';

const tokenSelector = '[data-interactive="true"]';

function tokenFrom(target) {
  return target?.closest?.(tokenSelector) || null;
}

// Shared by examples and syntax snippets; mouse/focus start on the individual
// token, not on the pre element that holds the whole example.
export default function TokenTooltip({ children }) {
  const id = useId();
  const hovered = useRef(null);
  const focused = useRef(null);
  const popupRef = useRef(null);
  const escapeTarget = useRef(null);
  const [active, setActive] = useState(null);

  const sync = () => {
    const next = focused.current || hovered.current;
    setActive(next === escapeTarget.current ? null : next);
  };

  useEffect(() => {
    if (!active) return;
    function dismiss(event) {
      if (event.key === 'Escape') {
        escapeTarget.current = active;
        setActive(null);
      }
    }
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [active]);

  useEffect(() => {
    if (!active || !popupRef.current) return;
    const popup = popupRef.current;
    const previous = active.getAttribute('aria-describedby');
    active.setAttribute('aria-describedby', [previous, id].filter(Boolean).join(' '));

    function position() {
      const rect = active.getBoundingClientRect();
      const { clientWidth: width, clientHeight: height } = document.documentElement;
      const pad = 8;
      const gutter = 0; // Touches the token's bounding box so the popup can be hovered.
      const below = rect.bottom + gutter;
      const above = rect.top - popup.offsetHeight - gutter;
      const placeAbove = below + popup.offsetHeight + pad > height && above >= pad;
      const x = Math.max(pad, Math.min(rect.left, width - popup.offsetWidth - pad));
      const y = Math.max(pad, Math.min(placeAbove ? above : below, height - popup.offsetHeight - pad));
      popup.style.left = `${x}px`;
      popup.style.top = `${y}px`;
      popup.style.visibility = rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width ? 'hidden' : 'visible';
      popup.dataset.placement = placeAbove ? 'above' : 'below';
    }
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      if (previous) active.setAttribute('aria-describedby', previous);
      else active.removeAttribute('aria-describedby');
    };
  }, [active, id]);

  const onPointerOver = (event) => {
    // A touch tap already receives the same behavior via focus.
    if (event.pointerType === 'touch') return;
    const token = tokenFrom(event.target);
    if (!token || token === tokenFrom(event.relatedTarget)) return;
    escapeTarget.current = null;
    hovered.current = token;
    sync();
  };

  const onPointerOut = (event) => {
    const token = tokenFrom(event.target);
    const related = event.relatedTarget;
    if (!token || token === tokenFrom(related) || (related?.nodeType && popupRef.current?.contains(related))) return;
    if (hovered.current === token) hovered.current = null;
    sync();
  };

  const onFocus = (event) => {
    const token = tokenFrom(event.target);
    if (!token) return;
    escapeTarget.current = null;
    focused.current = token;
    sync();
  };

  const onBlur = (event) => {
    if (focused.current === tokenFrom(event.target)) {
      focused.current = null;
      sync();
    }
  };

  const category = active?.dataset.tokenCategory;
  const description = active ? getExplanation(category, active.textContent || '') : '';
  return (
    <div className="token-tooltip-host" {...{ onPointerOver, onPointerOut, onFocus, onBlur }}>
      {children}
      {active && createPortal(
        <div id={id} className="token-tooltip visible" role="tooltip" ref={popupRef}
          onPointerLeave={(event) => {
            if (hovered.current === tokenFrom(event.relatedTarget)) return;
            hovered.current = null;
            sync();
          }}
        >
          <div className="token-tooltip-category">{category}</div>
          <div className="token-tooltip-text">{description}</div>
        </div>,
        document.body
      )}
    </div>
  );
}
