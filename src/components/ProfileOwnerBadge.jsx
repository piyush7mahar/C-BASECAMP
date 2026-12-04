import { useEffect, useId, useState } from 'react';
import { useProfileMotionPaused } from './ProfileMotion.jsx';
import '../styles/profile-owner-badge.css';

export function ChaukhambaArt({ compact = false }) {
  return (
    <svg className="profile-chaukhamba" width={compact ? 24 : 48} height={compact ? 16 : 22}
      viewBox={compact ? "0 -5 48 32" : "0 0 48 22"}
      shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path fill="#1d2246" d="M1 21v-3h3v-5h3V9h3v4h3v3h2v-6h3V7h2v3h2V6h3V2h3V0h3v4h3v4h3v5h2V9h3v3h3v4h2v5z" />
      <path fill="#4e6593" d="M3 19h3v-5h3v-3h1v4h3v3h4v-6h2V9h1v5h4V8h2V4h3V2h1v4h2v5h4v4h3v-4h2v3h3v4h2v1z" />
      <path fill="#a6c9ed" d="M7 11h3v4h2v2H9v-2H7zm11-2h2v4h3v2h-4v-2h-2v-2h1zm7-4h2V3h3v4h2v3h3v3h-3v-2h-2V9h-3v3h-4V9h2zm14 6h2v3h2v3h-3v-2h-2v-2h1z" />
      <path fill="#f1f8ff" d="M7 10h3v3H7zm11-2h2v3h-2zm7-5h3V1h3v5h2v3h-3V7h-3v2h-3V6h1zM39 10h3v3h-3z" />
      <path fill="#837ab0" d="M7 18h3v1h6v-2h4v1h6v-3h3v-3h2v2h2v2h5v2h5v2H6v-1h1z" />
      <path fill="#bba5ea" d="M11 19h9v1h-9zm13 0h5v-1h4v1h4v1H24z" />
      <g className="profile-chaukhamba__glint" fill="#fff">
        <path d="M30 4h1V3h1v1h1v1h-1v1h-1V5h-1z" />
        <path d="M25 7h1v1h-1z" opacity=".95" />
      </g>
    </svg>
  );
}

/** Decorative role marker. Its caller must supply the trusted owner decision. */
export function ProfileOwnerBadge({ compact = false } = {}) {
  const tooltipId = useId();
  const paused = useProfileMotionPaused();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = (hovered || focused) && !dismissed;

  useEffect(() => {
    if (!open) return undefined;
    const dismissOnEscape = (event) => {
      if (event.key === 'Escape') setDismissed(true);
    };
    document.addEventListener('keydown', dismissOnEscape);
    return () => document.removeEventListener('keydown', dismissOnEscape);
  }, [open]);

  return (
    <span className={`profile-owner-badge${compact ? " profile-owner-badge--compact" : ""}`}
      data-profile-motion-paused={paused ? '' : undefined}
      data-tooltip={open ? 'open' : undefined}
      onMouseEnter={() => { setHovered(true); setDismissed(false); }}
      onMouseLeave={() => setHovered(false)}>
      <span className="profile-owner-badge__label" tabIndex={0} aria-label="C Basecamp Owner, Chaukhamba badge" aria-describedby={tooltipId}
        onFocus={() => { setFocused(true); setDismissed(false); }}
        onBlur={() => setFocused(false)}>
        <ChaukhambaArt />
        <span>Owner</span>
      </span>
      <span className="profile-owner-badge__tooltip" id={tooltipId} role="tooltip">Creator of C Basecamp</span>
    </span>
  );
}
