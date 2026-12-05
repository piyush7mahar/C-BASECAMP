import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import TopicBanner from '../components/TopicBanner';
import CoreBlockScene from '../components/CoreBlockScene';
import monalSprite from '../assets/neel-monal.svg';
import '../styles/adventure.css';
import '../styles/home-play.css';
import { PixelRidges, PixelClouds, MeadowGround, MeadowLife, SectionLandscape } from '../components/ValleyLandscape';

const motionPreferenceKey = 'ckb-home-motion-paused';
const roadmap = ['Fundamentals','Control Flow','Functions','Arrays & Strings','Pointers','Memory','Structures & Files','Data Structures','Algorithms','Advanced C'];

const roadmapArt = ['fundamentals','flow','functions','arrays','pointers','memory','files','structures','algorithms','advanced'];
const coreArt = { 'ptr-pointer': 'pointer', 'func-malloc': 'heap', 'algo-recursion': 'recursive',
  'arr-array': 'array', 'func-printf': 'terminal', 'error-segfault': 'fault', 'ds-linked-list': 'linked' };

// Sparse foreground alpine blooms are independent of the cropped background SVG.
const alpineBlooms = [
  [9, 7, '#d6bbff', 0], [37, 13, '#e7bcd7', 0], [62, 8, '#bfa5ed', 0],
  [87, 13, '#e0ccff', 1], [20, 16, '#aa90e1', 1], [51, 11, '#efe5f6', 1],
  [74, 16, '#d1b7f2', 2], [29, 8, '#d9b9ee', 2], [94, 7, '#e7c7da', 2],
];

function AlpineBlooms() {
  return (
    <div className="home-alpine-blooms" aria-hidden="true">
      {alpineBlooms.map(([left, height, color, density], i) => (
        <svg key={left} data-density={density} viewBox="0 0 12 15" width="12" height="15"
          shapeRendering="crispEdges" focusable="false"
          style={{ '--bloom-x': `${left}%`, '--bloom-y': `${height}px`, '--bloom-phase': `-${i * 1.07}s` }}>
          <path fill="#20463a" d="M3 14h7v1H3z" />
          <g className="home-alpine-blooms__stem">
            <path fill="#568474" d="M5 6h2v8H5zm-3 4h3v2H2zm5 1h3V9h2v3H7z" />
            <path fill={color} d="M4 1h4v2h3v3H8v2H4V6H1V3h3z" />
            <path fill="#efdab2" d="M5 3h2v3H5z" />
          </g>
        </svg>
      ))}
    </div>
  );
}

function GroundCompanions() {
  return (
    <div className="ground-companions">
      <Link className="home-play-entrance home-play-entrance--computer" to="/playground">
      <span className="home-play-label"><span className="home-play-cue" aria-hidden="true">›</span> BUILD YOUR OWN CODE</span>
      <svg className="ground-computer" shapeRendering="crispEdges" viewBox="0 0 72 57" aria-hidden="true" focusable="false">
        <path fill="#071323" opacity=".6" d="M3 50h66v5H3z"/>
        <g className="ground-computer__body">
          <path fill="#172039" d="M5 4h58v4h5v35h-5v3H42v4h13v5H15v-5h14v-4H5V43H1V8h4z"/>
          <path fill="#695f91" d="M6 6h56v3h3v32H4V9h2z"/>
          <path fill="#c7bde8" d="M7 7h55v3H7z M5 10h3v30H5z M8 40h54v2H8z"/>
          <path fill="#142b41" d="M10 12h50v25H10z"/>
          <path fill="#22506a" d="M11 13h48v3H11z M11 17h2v18h-2z"/>
          <path fill="#25718a" d="M12 19h46v1H12z M12 24h46v1H12z M12 29h46v1H12z M12 34h46v1H12z"/>
          <path fill="#b8f3df" className="ground-computer__prompt" d="M22 21h4v4h-4z M43 21h4v4h-4z M27 29h3v2h9v-2h3v4H27z"/>
          <path fill="#f2ceb8" opacity=".8" d="M16 29h5v2h-5z M48 29h5v2h-5z"/>
          <path fill="#a88ec9" d="M31 45h9v6h12v2H19v-2h12z"/>
          <path fill="#8ee4bf" d="M58 39h3v2h-3z"/>
          <path className="home-play-cursor" fill="#d4ffec" d="M49 32h5v2h-5z"/>
        </g>
      </svg>
      </Link>
      <svg className="ground-python" shapeRendering="crispEdges" viewBox="0 0 49 30" aria-hidden="true" focusable="false">
        <path fill="#071926" opacity=".65" d="M0 25h49v4H0z"/>
        <g className="ground-python__body">
          <path fill="#143528" d="M2 24h5v-4h6v-4h7v-4h8v-3h3V4h12v3h4v10h-4v3h-8v4h-6v3H2z"/>
          <path fill="#4f9775" d="M7 24h7v-4h7v-4h8v-4h4V6h9v3h3v7h-3v2h-9v5h-5v2H7z"/>
          <path fill="#a3cc8a" d="M13 24h10v-3h7v-3h4v-5h11v3h-4v2h-8v5h-6v2H13z"/>
          <path fill="#173226" d="M36 9h3v4h-3z"/>
          <path fill="#d9f5a9" d="M40 15h5v2h-5z"/>
        </g>
      </svg>
    </div>
  );
}

export default function Home({ searchEngine }) {
  const [motionPaused, setMotionPaused] = useState(() => {
    try { return window.localStorage.getItem(motionPreferenceKey) === 'true'; }
    catch { return false; }
  });
  const toggleMotion = () => {
    const next = !motionPaused;
    setMotionPaused(next);
    try { window.localStorage.setItem(motionPreferenceKey, String(next)); } catch {}
    window.dispatchEvent(new CustomEvent('ckb-motion-preference-change', { detail: next }));
  };
  const cardRefs = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('card-animated');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -10% 0px' });
    cardRefs.current.forEach((ref) => { if (ref) observer.observe(ref); });
    return () => observer.disconnect();
  }, []);

  const featuredIds = ['ptr-pointer','func-malloc','algo-recursion','arr-array','func-printf','error-segfault','ds-linked-list'];
  const featured = featuredIds.map(id => searchEngine.findById(id)).filter(Boolean);
  return (
    <div className="adventure-home" data-motion-paused={motionPaused ? "" : undefined}>
      <section className="hero hero-pro">
        <div className="hero-bg">
          <svg className="hero-svg" viewBox="0 0 1400 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6"/>
                <stop offset="40%" stopColor="#0ea5e9"/>
                <stop offset="100%" stopColor="#1e293b"/>
              </linearGradient>
              <linearGradient id="meadowGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4ade80"/>
                <stop offset="100%" stopColor="#15803d"/>
              </linearGradient>
              <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#86efac"/>
                <stop offset="100%" stopColor="#22c55e"/>
              </linearGradient>
            </defs>
            <g className="layer-sky">
              <rect width="1400" height="520" fill="url(#skyGrad)"/>
            </g>
            <PixelClouds />
            <g className="layer-mist" opacity="0.5">
              <path d="M0,280 Q200,260 400,280 T800,280 T1400,280 V340 H0 Z" fill="#ffffff"/>
              <path d="M0,300 Q300,280 600,300 T1400,300 V360 H0 Z" fill="#ffffff"/>
            </g>
            <g className="layer-birds" fill="#0f172a" opacity="0.6">
              <path d="M100,190 Q110,185 120,190 Q130,195 140,190" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round"/>
              <path d="M300,200 Q310,195 320,200 Q330,205 340,200" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round"/>
              <path d="M500,210 Q510,205 520,210 Q530,215 540,210" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round"/>
            </g>
            <PixelRidges />
            <g className="layer-forest" fill="#0d1a12">
              <g transform="translate(120,440)">
                <path d="M-4,0 L4,0 L0,-22 L-4,0"/>
                <path d="M-6,-10 L6,-10 L0,-28 L-6,-10"/>
                <path d="M-8,-20 L8,-20 L0,-36 L-8,-20"/>
              </g>
              <g transform="translate(220,438)">
                <path d="M-4,0 L4,0 L0,-20 L-4,0"/>
                <path d="M-5,-9 L5,-9 L0,-24 L-5,-9"/>
                <path d="M-7,-18 L7,-18 L0,-32 L-7,-18"/>
              </g>
              <g transform="translate(340,442)">
                <path d="M-4,0 L4,0 L0,-22 L-4,0"/>
                <path d="M-6,-11 L6,-11 L0,-28 L-6,-11"/>
                <path d="M-8,-22 L8,-22 L0,-36 L-8,-22"/>
              </g>
              <g transform="translate(620,440)">
                <path d="M-4,0 L4,0 L0,-24 L-4,0"/>
                <path d="M-6,-12 L6,-12 L0,-30 L-6,-12"/>
                <path d="M-9,-24 L9,-24 L0,-38 L-9,-24"/>
              </g>
              <g transform="translate(780,438)">
                <path d="M-4,0 L4,0 L0,-21 L-4,0"/>
                <path d="M-5,-10 L5,-10 L0,-25 L-5,-10"/>
                <path d="M-7,-20 L7,-20 L0,-33 L-7,-20"/>
              </g>
              <g transform="translate(980,442)">
                <path d="M-4,0 L4,0 L0,-23 L-4,0"/>
                <path d="M-6,-11 L6,-11 L0,-27 L-6,-11"/>
                <path d="M-8,-22 L8,-22 L0,-35 L-8,-22"/>
              </g>
              <g transform="translate(1180,440)">
                <path d="M-4,0 L4,0 L0,-25 L-4,0"/>
                <path d="M-6,-13 L6,-13 L0,-31 L-6,-13"/>
                <path d="M-9,-26 L9,-26 L0,-40 L-9,-26"/>
              </g>
              <g transform="translate(1320,438)">
                <path d="M-4,0 L4,0 L0,-22 L-4,0"/>
                <path d="M-5,-11 L5,-11 L0,-26 L-5,-11"/>
                <path d="M-7,-22 L7,-22 L0,-34 L-7,-22"/>
              </g>
            </g>
            <g className="layer-meadow">
              <path d="M0,460 Q700,440 1400,460 V520 H0 Z" fill="#4ade80"/>
            </g>
            <MeadowGround />
            <g className="layer-grass">
              <path d="M0,490 Q700,470 1400,490 V520 H0 Z" fill="#22c55e"/>
            </g>
            <g className="layer-flowers" fill="#d8b4fe" opacity="0.95">
              <circle cx="200" cy="492" r="2"/><circle cx="212" cy="494" r="1.5"/><circle cx="206" cy="488" r="1.3"/>
              <circle cx="340" cy="488" r="2"/><circle cx="352" cy="490" r="1.5"/><circle cx="344" cy="484" r="1.3"/>
              <circle cx="520" cy="490" r="1.8"/><circle cx="532" cy="492" r="1.4"/><circle cx="524" cy="486" r="1.2"/>
              <circle cx="760" cy="493" r="2"/><circle cx="772" cy="495" r="1.5"/><circle cx="764" cy="489" r="1.3"/>
              <circle cx="940" cy="489" r="1.8"/><circle cx="952" cy="491" r="1.4"/><circle cx="944" cy="485" r="1.2"/>
              <circle cx="1120" cy="491" r="2"/><circle cx="1132" cy="493" r="1.5"/><circle cx="1124" cy="487" r="1.3"/>
              <circle cx="1280" cy="488" r="1.8"/><circle cx="1292" cy="490" r="1.4"/><circle cx="1284" cy="484" r="1.2"/>
            </g>
            <g className="layer-trees" fill="#0b160e">
              <g transform="translate(180,500)"><g className="panorama-tree-motion">
                <path d="M-6,0 L6,0 L0,-30 L-6,0"/>
                <path d="M-10,-16 L10,-16 L0,-42 L-10,-16"/>
                <path d="M-14,-32 L14,-32 L0,-56 L-14,-32"/>
                <path d="M-3,0 L3,0 L3,12 L-3,12 L-3,0" fill="#2a1f10"/>
              </g></g>
              <g transform="translate(860,495)"><g className="panorama-tree-motion">
                <path d="M-5,0 L5,0 L0,-28 L-5,0"/>
                <path d="M-9,-14 L9,-14 L0,-38 L-9,-14"/>
                <path d="M-13,-30 L13,-30 L0,-52 L-13,-30"/>
                <path d="M-3,0 L3,0 L3,12 L-3,12 L-3,0" fill="#2a1f10"/>
              </g></g>
              <g transform="translate(420,492)"><g className="panorama-tree-motion">
                <path d="M-6,0 L6,0 L0,-32 L-6,0"/>
                <path d="M-11,-18 L11,-18 L0,-44 L-11,-18"/>
                <path d="M-15,-36 L15,-36 L0,-60 L-15,-36"/>
                <path d="M-3,0 L3,0 L3,12 L-3,12 L-3,0" fill="#2a1f10"/>
              </g></g>
            
              <g transform="translate(609,492)"><g className="panorama-tree-motion" shapeRendering="crispEdges">
                  <path fill="#142921" d="M-2 2h4v-9h8v-6H7v-8H4v-8H2v-8h-4v8h-2v8h-3v8h-3v6h8z"/>
                  <path fill="#284936" d="M0-29h2v8h3v8h3v4H0z"/>
                </g></g>
              <g transform="translate(777,501)"><g className="panorama-tree-motion" shapeRendering="crispEdges">
                  <path fill="#142921" d="M-2 2h4v-9h8v-6H7v-8H4v-8H2v-8h-4v8h-2v8h-3v8h-3v6h8z"/>
                  <path fill="#284936" d="M0-29h2v8h3v8h3v4H0z"/>
                </g></g>
              <g transform="translate(1180,495)"><g className="panorama-tree-motion" shapeRendering="crispEdges">
                  <path fill="#142921" d="M-2 2h4v-9h8v-6H7v-8H4v-8H2v-8h-4v8h-2v8h-3v8h-3v6h8z"/>
                  <path fill="#284936" d="M0-29h2v8h3v8h3v4H0z"/>
                </g></g>
            </g>
            <MeadowLife />
            <g className="panorama-grass" shapeRendering="crispEdges">
            <g transform="translate(-20,481)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(22,488)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(64,495)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(106,502)"><path className="panorama-grass-tuft" fill="#206044" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(148,484)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(190,491)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(232,498)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(274,505)"><path className="panorama-grass-tuft" fill="#206044" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(316,487)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(358,494)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(400,501)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(442,483)"><path className="panorama-grass-tuft" fill="#206044" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(484,490)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(526,497)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(568,504)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(610,486)"><path className="panorama-grass-tuft" fill="#206044" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(652,493)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(694,500)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(736,482)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(778,489)"><path className="panorama-grass-tuft" fill="#206044" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(820,496)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(862,503)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(904,485)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(946,492)"><path className="panorama-grass-tuft" fill="#206044" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(988,499)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1030,481)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1072,488)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1114,495)"><path className="panorama-grass-tuft" fill="#206044" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1156,502)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1198,484)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1240,491)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1282,498)"><path className="panorama-grass-tuft" fill="#206044" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1324,505)"><path className="panorama-grass-tuft" fill="#3b9a61" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1366,487)"><path className="panorama-grass-tuft" fill="#377e53" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            <g transform="translate(1408,494)"><path className="panorama-grass-tuft" fill="#64bd73" d="M0 0v-4h-3v-5h-2v-4h4v5h3v-5h3v-5h3v5H6v5h4v-4h4v4h-2v5H9v3z"/></g>
            </g>
            <g className="layer-fireflies" aria-hidden="true">
              <circle cx="120" cy="475" r="1.6"/><circle cx="310" cy="468" r="1.3"/>
              <circle cx="610" cy="478" r="1.5"/><circle cx="1030" cy="470" r="1.4"/>
              <circle cx="1240" cy="476" r="1.5"/>
            </g>
          </svg>
        </div>
        <div className="basecamp-snow" aria-hidden="true">
          {Array.from({ length: 54 }, (_, i) => (
            <i key={i} style={{
              '--flake-x': `${(i * 37.31 + 5) % 100}%`,
              '--flake-size': `${[2, 3, 3, 4, 5, 3][i % 6]}px`,
              '--flake-time': `${10 + (i * 7 % 12)}s`,
              '--flake-delay': `-${(i * 1.73 + 1).toFixed(2)}s`,
              '--flake-drift': `${(i % 2 ? -1 : 1) * (12 + i % 4 * 6)}px`,
            }} />
          ))}
        </div>
        <div className="adventure-pixels" aria-hidden="true"><i/><i/><i/><i/></div>
        <AlpineBlooms />
        <GroundCompanions />
        <div className="adventure-camp">
          <Link className="home-play-entrance home-play-entrance--neel" to="/neel-run" aria-label="Play Neel’s Himalayan Run">
            <span className="home-play-label">FLY WITH NEEL<span className="home-play-cue" aria-hidden="true"> ›</span></span>
            <img className="adventure-camp__monal" src={monalSprite} alt="" width="48" height="48" />
          </Link>
          <button className="adventure-motion" type="button" onClick={toggleMotion}
            aria-label="Pause homepage motion" aria-pressed={motionPaused}>
            {motionPaused ? 'Motion paused' : 'Pause motion'}
          </button>
        </div>
        <div className="hero-inner">
          <div className="hero-label"><Link to="/#learning-path" className="hero-learn-link" aria-label="Go to Learning Path">LEARN C</Link> · THINK DEEPER</div>
          <h1><span className="valley-title-line"><Link to="/#learning-path" className="hero-code-link" aria-label="Go to Learning Path">CODE</Link> BEYOND</span><span className="text-accent valley-title-line">THE SURFACE</span></h1>
          <p className="hero-sub">Learn C from your first program to pointers, memory, data structures and what happens underneath.</p>
          <div className="hero-ctas">
            <Link to="/#learning-path" className="hero-btn hero-btn--primary">START LEARNING</Link>
            <Link to="/index" className="hero-action">Browse C Reference →</Link>
          </div>
        </div>
      </section>

      <div className="home-page adventure-lower">
        <div className="adventure-lower-atmosphere" aria-hidden="true">
          <span className="lower-mist lower-mist--one"></span>
          <span className="lower-mist lower-mist--two"></span>
          <span className="lower-orbit lower-orbit--one"></span>
          <span className="lower-orbit lower-orbit--two"></span>
          <i className="lower-spark lower-spark--1"></i>
          <i className="lower-spark lower-spark--2"></i>
          <i className="lower-spark lower-spark--3"></i>
          <i className="lower-spark lower-spark--4"></i>
          <i className="lower-spark lower-spark--5"></i>
          <i className="lower-spark lower-spark--6"></i>
        </div>
        <section id="learning-path" className="section-block adventure-section adventure-section--path">
          <SectionLandscape section="path" />
          <div className="section-heading"><div><span className="eyebrow">LEARNING PATH</span><h2>Learn C in the right order</h2></div><Link to="/explore">Explore all topics →</Link></div>
          <div className="roadmap-grid">{roadmap.map((r,i)=>{const diff=i<3?'Beginner':i<7?'Intermediate':'Advanced';return <Link ref={(el)=>{cardRefs.current[i]=el;}} to={`/search?q=${encodeURIComponent(r)}`} className={`roadmap-card has-topic-art roadmap-card--${diff.toLowerCase()}`} key={r}><TopicBanner theme={roadmapArt[i]} /><span className="adventure-marker">{String(i+1).padStart(2,'0')}</span><strong>{r}</strong><small>{diff}</small></Link>})}</div>
        </section>

        <section className="section-block adventure-section adventure-section--concepts">
          <SectionLandscape section="concepts" />
          <div className="section-heading"><div><span className="eyebrow">CORE CONCEPTS</span><h2>Start with the topics that matter most</h2></div></div>
          <div className="featured-grid">{featured.map((item,i)=><Link ref={(el)=>{cardRefs.current[10+i]=el;}} key={item.id} to={`/topic/${item.id}`} className="feature-card has-topic-art"><CoreBlockScene kind={coreArt[item.id]} /><div className="feature-type">{item.type}</div><h3>{item.title}</h3><p>{item.description}</p><span className="feature-category">{item.category} · {item.difficulty}</span></Link>)}</div>
        </section>

        <section className="section-block learning-system adventure-section adventure-section--system">
          <SectionLandscape section="system" />
          <div><span className="eyebrow">HOW TO USE IT</span><h2>Search → understand → connect → practice</h2><p>Use global search for exact syntax, natural-language questions, errors, programs and comparisons. Every topic links back into the knowledge graph so you can keep learning instead of hitting a dead end.</p></div>
          <div className="system-cards">
            <Link to="/index" className="has-topic-art"><TopicBanner theme="reference" /><strong>A–Z</strong><span>Browse the complete index</span></Link>
            <Link to="/programs" className="has-topic-art"><TopicBanner theme="programs" /><strong>Programs</strong><span>Find code by intent</span></Link>
            <Link to="/search?q=error" className="has-topic-art"><TopicBanner theme="debug" /><strong>Debug</strong><span>Search common C errors</span></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
