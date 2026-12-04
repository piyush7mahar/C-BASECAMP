import '../styles/creator-signature.css';

export default function CreatorSignature() {
  return (
    <a
      className="creator-signature"
      href="https://www.instagram.com/unidentate7"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="HYUN_DYO on Instagram"
    >
      <svg
        className="creator-signature__snake"
        viewBox="0 0 26 8"
        width="26"
        height="8"
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
      >
        <g className="creator-signature__tail">
          <path fill="#56776e" d="M1 5h3V4h2V3h4v3H7v1H3V6H1z" />
          <path fill="#9bc6b5" d="M4 5h2V4h3v1H6v1H4z" />
        </g>
        <path fill="#62988d" d="M8 3h4v1h3v1h3V4h2V2h5v1h1v2h-2v1h-4v1h-5V6h-4V5H8z" />
        <path fill="#a4cbbd" d="M10 3h2v1h3v1h3V4h2V3h4v1h-3v1h-2v1h-4V5h-3V4h-2z" />
        <path fill="#202947" d="M23 3h1v1h-1z" />
      </svg>
      <span className="creator-signature__label">HYUN_DYO</span>
    </a>
  );
}
