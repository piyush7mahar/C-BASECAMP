import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getTypoSuggestion } from '../utils/search';
import SearchHighlight from './SearchHighlight';
import CreatorSignature from './CreatorSignature';
import HeaderAuth from './HeaderAuth';
import { SITE_NAME, SITE_TAGLINE } from '../brand';
import '../styles/search-polish.css';
import '../styles/header-layout.css';

const RECENT_KEY = 'ckb_recent_searches';
const MAX_RECENT = 8;
const OPTION_LIST_ID = 'search-suggestions';
const ANIM_PHRASES = [
  'printf("What are we debugging today?");',
  'while(confused) { search(); }',
  'malloc(sizeof(knowledge));',
  '// segmentation fault? blame the pointer',
  'if(codeWorks) dontTouchIt();',
];
const POPULAR = [
  ['Pointers', '/search?category=Pointers'],
  ['Arrays', '/search?category=Arrays'],
  ['Strings', '/search?category=Strings'],
  ['Memory', '/search?category=Memory'],
  ['File Handling', '/search?category=File%20Handling'],
];
const QUICK_PATHS = [
  ['Browse all topics', '/explore'],
  ['C Programs', '/programs'],
  ['Common errors', '/search?category=Errors'],
];

const queryRoute = (query) => query ? `/search?q=${encodeURIComponent(query)}` : '/search';
const optionId = (key) => `${OPTION_LIST_ID}-${key}`;
const titleCase = (type) => type.replace(/(^|[- ])([a-z])/g, (_, prefix, initial) => (prefix ? ' ' : '') + initial.toUpperCase());
const isPlainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

function getRecent() {
  try {
    const data = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(data)
      ? [...new Set(data.filter((value) => typeof value === 'string' && value.trim()))].slice(0, MAX_RECENT)
      : [];
  } catch { return []; }
}

function optionLinks(data, group) {
  return data.map(([title, route], index) => ({ key: `${group}-${index}`, title, route, quick: group === 'paths' }));
}

export default function Header({ searchEngine }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeKey, setActiveKey] = useState(null);
  const [recent, setRecent] = useState(getRecent);
  const [isFocused, setIsFocused] = useState(false);
  const [animIndex, setAnimIndex] = useState(0);
  const [animFlicker, setAnimFlicker] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const trimmedQuery = query.trim();
  const isStarting = trimmedQuery.length < 2;
  const ranked = useMemo(() => isStarting ? [] : searchEngine.getSuggestions(trimmedQuery, 8), [isStarting, searchEngine, trimmedQuery]);
  const typo = !isStarting && !ranked.length ? getTypoSuggestion(trimmedQuery) : null;
  const groups = isStarting ? [
    { name: 'Popular', options: optionLinks(POPULAR, 'popular') },
    { name: 'Quick Paths', options: optionLinks(QUICK_PATHS, 'paths') },
    ...(recent.length ? [{
      name: 'Recent',
      options: recent.map((term, index) => ({ key: `recent-${index}`, title: term, route: queryRoute(term), term })),
    }] : []),
  ] : [{
    name: 'Matches',
    options: ranked.length ? ranked.map((item) => ({ ...item, key: `match-${item.id}`, term: item.title })) : (
      typo ? [{ key: 'typo', title: `Search for "${typo}"`, route: queryRoute(typo), term: typo }] : []
    ),
  }];
  const options = groups.flatMap((group) => group.options);
  const active = isOpen ? options.find((item) => item.key === activeKey) : null;

  const close = useCallback(() => {
    setIsOpen(false);
    setActiveKey(null);
  }, []);

  const show = useCallback(() => {
    setIsOpen(true);
    setActiveKey(null);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mediaQuery.matches);
    const onChange = (e) => setReduceMotion(e.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  // Only the decorative phrase runs on a timer; focus and routing are synchronous.
  useEffect(() => {
    if (reduceMotion || isFocused || query.length) return undefined;
    const timer = setTimeout(() => setAnimFlicker(true), 2800);
    return () => clearTimeout(timer);
  }, [reduceMotion, isFocused, query, animIndex]);
  useEffect(() => {
    if (!animFlicker) return undefined;
    if (reduceMotion || isFocused || query.length) {
      setAnimFlicker(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setAnimFlicker(false);
      setAnimIndex((index) => (index + 1) % ANIM_PHRASES.length);
    }, 200);
    return () => clearTimeout(timer);
  }, [animFlicker, reduceMotion, isFocused, query]);

  useEffect(() => {
    const closeIfOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) close();
    };
    const onShortcut = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      inputRef.current?.focus();
      show();
    };
    document.addEventListener('pointerdown', closeIfOutside, true);
    document.addEventListener('focusin', closeIfOutside, true);
    document.addEventListener('keydown', onShortcut);
    window.addEventListener('blur', close);
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside, true);
      document.removeEventListener('focusin', closeIfOutside, true);
      document.removeEventListener('keydown', onShortcut);
      window.removeEventListener('blur', close);
    };
  }, [close, show]);

  useEffect(() => {
    close();
    if (location.pathname === '/search') {
      setQuery(new URLSearchParams(location.search).get('q') || '');
    }
  }, [location, close]);

  useEffect(() => {
    if (!activeKey || !isOpen) return;
    const entry = document.getElementById(optionId(activeKey));
    const dropdown = entry?.closest('.basecamp-command');
    if (!dropdown) return;
    const row = entry.getBoundingClientRect();
    const panel = dropdown.getBoundingClientRect();
    if (row.top < panel.top) dropdown.scrollTop -= panel.top - row.top;
    else if (row.bottom > panel.bottom) dropdown.scrollTop += row.bottom - panel.bottom;
  }, [activeKey, isOpen]);

  const rememberTerm = (term) => {
    if (!term) return;
    const next = [term, ...recent.filter((value) => value.toLowerCase() !== term.toLowerCase())].slice(0, MAX_RECENT);
    setRecent(next);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* Storage may be disabled. */ }
  };

  const clearRecent = () => {
    setRecent([]);
    setActiveKey(null);
    try { localStorage.removeItem(RECENT_KEY); } catch { /* Storage may be disabled. */ }
    inputRef.current?.focus();
  };

  const select = (option, navigateManually = true) => {
    rememberTerm(option.term);
    close();
    if (navigateManually) navigate(option.route);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (!isOpen) return;
      e.preventDefault();
      if (e.target !== inputRef.current) inputRef.current?.focus();
      close();
      return;
    }
    if (e.target !== inputRef.current || e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      if (!options.length) return;
      const current = options.findIndex((item) => item.key === activeKey);
      const next = e.key === 'ArrowDown'
        ? Math.min(current + 1, options.length - 1)
        : current < 0 ? options.length - 1 : Math.max(0, current - 1);
      setActiveKey(options[next].key);
    } else if (e.key === 'Enter' && active) {
      e.preventDefault();
      select(active);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    rememberTerm(trimmedQuery);
    close();
    navigate(queryRoute(trimmedQuery));
  };

  const handleLogo = (e) => {
    if (!isPlainClick(e)) return;
    close();
    if (location.pathname !== '/') return;
    e.preventDefault();
    if (location.hash || location.search) navigate('/', { replace: true });
    const homePaused = document.querySelector('.adventure-home')?.hasAttribute('data-motion-paused');
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion || homePaused ? 'instant' : 'smooth' });
  };

  const isMac = /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  const currentPhrase = reduceMotion ? ANIM_PHRASES[0] : ANIM_PHRASES[animIndex];

  return (
    <header className="site-header">
      <div className="header-container">
        <Link to="/" className="logo basecamp-logo" aria-label={SITE_NAME + ' home'} onClick={handleLogo}>
          <span className="basecamp-logo__name">{SITE_NAME}</span>
          <span className="basecamp-logo__tagline">{SITE_TAGLINE}</span>
        </Link>

        <form role="search" aria-label="Site search" className="search-wrapper" ref={searchRef} onKeyDown={handleKeyDown} onSubmit={handleSubmit}>
          <label htmlFor="search-input" className="visually-hidden">Search C Basecamp</label>
          <div className="search-input-wrapper">
            {!isFocused && query.length === 0 && (
              <div className={`search-anim ${animFlicker ? 'search-anim--flicker' : ''}`} aria-hidden="true">
                <span className="anim-code">{currentPhrase}</span>
                {!reduceMotion && <span className="anim-cursor">_</span>}
              </div>
            )}
            <input
              ref={inputRef}
              id="search-input"
              type="search"
              role="combobox"
              className={`search-input ${isFocused || query.length > 0 ? 'search-input--active' : ''}`}
              placeholder="Search anything in C..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); show(); }}
              onFocus={() => { setIsFocused(true); show(); }}
              onClick={isOpen ? undefined : show}
              onBlur={() => { setIsFocused(false); setActiveKey(null); }}
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-controls={isOpen ? OPTION_LIST_ID : undefined}
              aria-activedescendant={active ? optionId(active.key) : undefined}
              spellCheck="false"
              autoComplete="off"
            />
            <button className="header-search-btn" type="submit" aria-label="Submit site search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </button>
            <kbd className="search-shortcut" aria-hidden="true">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </div>

          {isOpen && (
            <div className="suggestions-dropdown basecamp-command">
              <div className="command-heading">{isStarting ? `Search ${SITE_NAME}` : 'Suggestions'}</div>
              {!isStarting && !ranked.length && <p className="command-status" role="status">No suggestions for “{trimmedQuery}”.</p>}
              <div id={OPTION_LIST_ID} role="listbox" aria-label="Search suggestions">
                {groups.filter((group) => group.options.length).map((group) => (
                  <div className="command-group" key={group.name} role="group" aria-label={group.name}>
                    {isStarting && <p className="command-label" aria-hidden="true">{group.name}</p>}
                    {group.options.map((item) => (
                      <Link
                        key={item.key}
                        id={optionId(item.key)}
                        className="suggestion-item command-option"
                        to={item.route}
                        role="option"
                        tabIndex={-1}
                        aria-selected={active?.key === item.key}
                        onMouseDown={(e) => { if (isPlainClick(e)) e.preventDefault(); }}
                        onClick={(e) => { if (isPlainClick(e)) select(item, false); }}
                      >
                        <span className="command-option-title">
                          {item.quick && <span className="command-path-icon" aria-hidden="true">↗</span>}
                          <SearchHighlight text={item.title} query={item.id ? trimmedQuery : ''} />
                        </span>
                        {item.category && item.type && <span className="command-option-meta">{item.category} · {titleCase(item.type)}</span>}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
              {isStarting && recent.length > 0 && (
                <div className="command-footer"><button type="button" className="clear-recent" onClick={clearRecent}>Clear recent searches</button></div>
              )}
            </div>
          )}
        </form>

        <div className="header-actions">
          <nav className="header-nav" aria-label="Main navigation">
            <Link to="/#learning-path" aria-current={location.pathname === '/' && location.hash === '#learning-path' ? 'page' : undefined}>Learn</Link>
            <Link to="/explore" aria-current={location.pathname === '/explore' ? 'page' : undefined}>Reference</Link>
            <Link to="/programs" aria-current={location.pathname === '/programs' ? 'page' : undefined}>Programs</Link>
            <Link to="/index" aria-current={location.pathname === '/index' ? 'page' : undefined}>A–Z</Link>
          </nav>
          <HeaderAuth />
        </div>
      </div>
      <CreatorSignature />
    </header>
  );
}
