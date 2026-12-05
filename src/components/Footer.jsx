import { Link } from 'react-router-dom';
import { SITE_NAME, SITE_TAGLINE } from '../brand';
import { PUBLIC_PROJECT_CONTACT } from '../data/legalPages.js';
import { ProfileOwnerBadge } from './ProfileOwnerBadge.jsx';
import { PwaControls } from './PwaControls.jsx';
import '../styles/basecamp-footer.css';

const REPOSITORY = 'https://github.com/piyush7mahar/C-BASECAMP';

function TrailLinks({ label, links }) {
  return (
    <nav className="basecamp-footer__links" aria-label={label}>
      <h2>{label}</h2>
      <ul>{links.map(([to, name]) => <li key={to}><Link to={to}>{name}</Link></li>)}</ul>
    </nav>
  );
}

function SummitRidge() {
  return (
    <svg className="basecamp-footer__ridge" viewBox="0 0 192 68" width="192" height="68"
      shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path fill="#6b5b99" d="M0 62h16v-6h8v-6h8v-6h10v-8h8v-6h8v7h10v7h8v-9h8v-9h8v-8h8V9h8v8h8v8h8v9h8v8h8v-8h8v-9h8v8h8v7h8v7h10v7h10v14H0Z"/>
      <path fill="#afa3d3" d="M41 37h9v-7h8v7h10v7H54v-5h-8v5H35zM83 35v-9h9v-8h8V9h8v8h8v8h8v9h8v8h-8v-5h-8v-6h-8v-8h-8v7h-8v7h-9v5h-7v-7zm58-1h7v-9h8v8h8v7h-8v-3h-8v5h-7z"/>
      <path fill="#ddd6f6" d="M50 30h8v7h-8zm50-21h8v8h8v8h-8v-4h-8v4h-8v-7h8zm48 16h8v8h-8z"/>
      <path fill="#27233e" d="M0 61h30v-4h30v3h40v-6h35v4h29v-3h28v13H0z"/>
      <path fill="#ebbc85" d="M30 10h3v3h-3zm122-4h2v2h-2zm22 12h3v3h-3z"/>
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer basecamp-footer">
      <div className="basecamp-footer__panel">
        <div className="basecamp-footer__brand">
          <span className="basecamp-footer__eyebrow"><i aria-hidden="true" /> TRAILHEAD</span>
          <Link className="basecamp-footer__title" to="/">{SITE_NAME}</Link>
          <p>{SITE_TAGLINE}</p>
          <SummitRidge />
        </div>
        <TrailLinks label="Explore" links={[
          ['/#learning-path', 'Learn'], ['/explore', 'Reference'],
          ['/programs', 'Programs'], ['/index', 'A–Z'],
        ]} />
        <TrailLinks label="Community" links={[
          ['/community', 'Find Learners'], ['/messages', 'Messages'],
          ['/notifications', 'Notifications'], ['/account', 'Account'],
        ]} />
        <div className="basecamp-footer__links">
          <h2>About</h2>
          <nav aria-label="Legal">
            <ul><li><Link to="/privacy">Privacy</Link></li><li><Link to="/terms">Terms</Link></li></ul>
          </nav>
          <ul><li><a href={REPOSITORY}>GitHub</a></li></ul>
        </div>
        <PwaControls />
        <div className="basecamp-footer__meta">
          <p>&copy; {new Date().getFullYear()} {SITE_NAME}</p>
          <div className="basecamp-footer__creator">
            <span>Built by <a href={PUBLIC_PROJECT_CONTACT}>HYUN_DYO</a></span>
            <ProfileOwnerBadge />
          </div>
        </div>
      </div>
    </footer>
  );
}
