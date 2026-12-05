import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useProfileMotionPaused } from '../components/ProfileMotion.jsx';
import { LEGAL_PAGES, PUBLIC_PROJECT_CONTACT } from '../data/legalPages.js';
import '../styles/legal.css';

const TOP = 'basecamp-legal-title';

function sectionId(heading) {
  return 'legal-' + heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
}

function SummitScene() {
  return (
    <svg className="legal-pixel-scene legal-pixel-scene--summit" viewBox="0 0 144 72" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path fill="#29284f" d="M0 0h144v72H0z"/>
      <path fill="#383868" d="M0 30h144v21H0z"/>
      <path fill="#eccfc9" d="M103 7h12v3h4v12h-4v3h-12v-3h-4V10h4z"/>
      <path fill="#c77f9c" d="M100 18h18v3h-18z M103 23h12v2h-12z"/>
      <g className="legal-pixel-cloud" fill="#aaa0d0">
        <path opacity=".68" d="M12 20h8v-3h9v-3h8v3h8v3h8v2H12z M82 27h7v-2h11v-2h11v2h9v2h9v2H82z"/>
      </g>
      <path fill="#5c5990" d="M0 46h8v-3h9v-6h7v-6h7v-5h6v5h7v6h7v5h9v-9h6v-6h6v-6h6v-6h6v6h6v6h6v6h6v8h6v-4h6v-5h7v-4h5v4h6v5h6v5h6v30H0z"/>
      <path fill="#d6d7fa" d="M24 31h7v-5h6v5h7v6h-6v-3h-6v3h-8z M66 27h6v-6h6v-6h6v6h6v6h6v6h-6v-3h-6v-6h-6v6h-6v4h-6z M114 32h7v-4h5v4h6v5h-6v-3h-6v3h-6z"/>
      <path fill="#353f66" d="M0 57h11v-4h11v-4h10v-3h11v3h10v4h13v4h13v-4h12v-4h11v-4h12v4h11v3h19v20H0z"/>
      <path fill="#274d51" d="M0 65h13v-4h19v-4h22v5h15v4h18v-3h18v-4h18v3h21v10H0z"/>
      <path fill="#709786" d="M18 66h11v2H18z M31 62h10v2H31z M103 66h14v2h-14z M126 69h10v2h-10z"/>
      <path fill="#d9a7ee" d="M24 7h2v2h-2z M57 8h2v2h-2z M132 12h2v2h-2z"/>
    </svg>
  );
}

function CampScene() {
  return (
    <svg className="legal-pixel-scene legal-pixel-scene--camp" viewBox="0 0 112 36" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path fill="#252746" d="M0 0h112v36H0z"/>
      <path fill="#3d3f69" d="M0 24h11v-3h7v-5h7v-5h7v5h7v5h9v2h15v-5h7v-4h8v-4h7v4h8v5h8v4h11v13H0z"/>
      <path fill="#547a76" d="M0 31h19v-3h17v2h21v-2h22v-2h15v4h18v6H0z"/>
      <path fill="#9cc5ab" d="M10 18h3v4h3v4h3v3H4v-3h3v-4h3z M98 16h3v4h3v4h3v3H92v-3h3v-4h3z"/>
      <path fill="#e3b1a7" d="M47 17h4v3h3v4h3v4h4v3H36v-3h3v-4h4v-4h4z"/>
      <path fill="#745e8c" d="M46 24h4v4h2v3h-8v-3h2z"/>
      <path fill="#b88979" d="M68 29h12v2H68z M70 31h8v2h-8z"/>
      <path className="legal-pixel-ember" fill="#ffe5af" d="M73 22h2v3h2v4h-6v-3h2z"/>
    </svg>
  );
}

export default function LegalPage({ path }) {
  const page = LEGAL_PAGES[path];
  const article = useRef(null);
  const paused = useProfileMotionPaused();
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const { pathname, search, hash, key } = useLocation();
  const contents = [...page.sections.map(([heading]) => [sectionId(heading), heading]), ['legal-contact', 'Contact']];
  const anchor = (id) => ({ pathname, search, hash: '#' + id });

  useEffect(() => {
    if (!article.current || typeof IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (target.querySelector('.legal-pixel-scene')) target.toggleAttribute('data-legal-inview', isIntersecting);
        if (!isIntersecting || target.hasAttribute('data-legal-entered')) continue;
        target.setAttribute('data-legal-entered', '');
        if (!pausedRef.current && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
          target.setAttribute('data-legal-arriving', '');
        }
        if (!target.querySelector('.legal-pixel-scene')) observer.unobserve(target);
      }
    }, { threshold: 0.08 });
    article.current.querySelectorAll('[data-legal-block]').forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, [path]);

  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const settle = () => {
      if (paused || media.matches) {
        article.current?.querySelectorAll('[data-legal-arriving]').forEach((block) => block.removeAttribute('data-legal-arriving'));
      }
    };
    settle();
    if (media.addEventListener) {
      media.addEventListener('change', settle);
      return () => media.removeEventListener('change', settle);
    }
    media.addListener(settle);
    return () => media.removeListener(settle);
  }, [paused]);

  useLayoutEffect(() => {
    if (!hash || !article.current) return;
    const target = document.getElementById(hash.slice(1));
    if (!target || !article.current.contains(target)) return;
    target.focus({ preventScroll: true });
    const header = document.querySelector('.site-header');
    const inset = Math.max(header?.getBoundingClientRect().bottom || 0, 0) + 20;
    const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - inset);
    window.scrollTo({ top, behavior: 'instant' });
  }, [hash, path, key]);

  const settleBlock = (event) => {
    if (event.animationName === 'legal-pixel-arrive') event.target.removeAttribute('data-legal-arriving');
  };

  return (
    <article className="basecamp-legal basecamp-legal--pixel" aria-labelledby={TOP} ref={article} onAnimationEnd={settleBlock}
      data-legal-paused={paused ? '' : undefined}>
      <div className="legal-panel legal-masthead" data-legal-block key={path + '-masthead'}>
        <div className="legal-masthead__copy">
          <p className="basecamp-legal__eyebrow">C Basecamp · Site information</p>
          <h1 id={TOP} tabIndex={-1}>{page.title}</h1>
          <p className="basecamp-legal__intro">{page.intro}</p>
        </div>
        <SummitScene />
      </div>
      <div className="legal-layout" key={path}>
        <nav className="legal-panel legal-contents" aria-labelledby="legal-contents-title" data-legal-block>
          <h2 id="legal-contents-title">On this page</h2>
          <ol>
            {contents.map(([id, heading]) => (
              <li key={id}><Link to={anchor(id)} aria-current={hash === '#' + id ? 'location' : undefined}>{heading}</Link></li>
            ))}
          </ol>
          <CampScene />
        </nav>
        <div className="legal-sections">
          {page.sections.map(([heading, paragraphs]) => (
            <section className="legal-panel legal-section" key={heading} aria-labelledby={sectionId(heading)} data-legal-block>
              <h2 id={sectionId(heading)} tabIndex={-1}>{heading}</h2>
              {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
          <section className="legal-panel legal-section" aria-labelledby="legal-contact" data-legal-block>
            <h2 id="legal-contact" tabIndex={-1}>Contact</h2>
            <p>{page.contact} <a href={PUBLIC_PROJECT_CONTACT}>HYUN_DYO on Instagram</a>.</p>
          </section>
          <div className="legal-end">
            <nav aria-label="Related site information">
              {page.related.map(({ href, label }) => <Link key={href} to={href}>{label}</Link>)}
            </nav>
            <Link className="legal-back" to={anchor(TOP)}><span aria-hidden="true">↑ </span>Back to Top</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
