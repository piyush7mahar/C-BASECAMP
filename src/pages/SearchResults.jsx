import { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { rankAndGroup } from '../utils/search';
import SearchHighlight from '../components/SearchHighlight';
import ResultSignal from '../components/ResultSignal';
import { SITE_NAME } from '../brand';
import { getCategoryUrl } from '../data/exploreCategories';
import { readSearchRoute, searchRoute, searchCategories, selectSearchResults, SEARCH_TYPES, SEARCH_DIFFICULTIES } from '../utils/searchRoute.js';
import '../styles/search-filter-scroll.css';

export default function SearchResults({ searchEngine }) {
  const location = useLocation();
  const navigate = useNavigate();
  const resultsArea = useRef(null);
  const matchHeading = useRef(null);
  const filterSidebar = useRef(null);
  const filterScroll = useRef(null);
  const [canScrollFilters, setCanScrollFilters] = useState(false);
  const categories = useMemo(() => searchCategories(searchEngine.index), [searchEngine]);
  const state = useMemo(() => readSearchRoute(location.search, categories), [location.search, categories]);
  const { query, category, invalidCategory, type, difficulty } = state;
  const match = useMemo(() => query
    ? searchEngine.search(query, { limit: searchEngine.index.length })
    : { results: [], suggestion: null }, [query, searchEngine]);
  const { results: filteredResults, categoryTotal } = useMemo(() =>
    selectSearchResults(searchEngine, state, match.results), [searchEngine, state, match]);
  const grouped = rankAndGroup(filteredResults);
  const suggestion = match.suggestion;
  const textMiss = query && !invalidCategory && !match.results.length;
  const hasRefinements = Boolean(type || difficulty);
  const formatRefinement = (value) => value.replace(/(^|[- ])([a-z])/g, (_, prefix, letter) => (prefix ? ' ' : '') + letter.toUpperCase());
  const move = (url) => {
    if (location.pathname + location.search + location.hash !== url) navigate(url);
  };
  const refine = (key, value) => {
    if (!invalidCategory && state[key] !== value) move(searchRoute({ ...state, [key]: value }));
  };
  const browse = (name) => {
    if (query || invalidCategory || name !== category || (!name && hasRefinements)) {
      move(name ? getCategoryUrl(name) : '/search');
    }
  };
  const clearFilters = () => {
    matchHeading.current?.focus({ preventScroll: true });
    move(searchRoute({ query, category }));
  };
  const clearRefinement = (key) => {
    matchHeading.current?.focus({ preventScroll: true });
    refine(key, '');
  };

  useEffect(() => {
    const sidebar = filterSidebar.current;
    const scroller = filterScroll.current;
    if (!sidebar || !scroller) return undefined;

    const header = document.querySelector('.site-header');
    const measure = () => {
      if (header) {
        const height = Math.ceil(header.getBoundingClientRect().height);
        sidebar.style.setProperty('--search-header-height', `${height}px`);
      }
      setCanScrollFilters(window.getComputedStyle(scroller).overflowY === 'auto'
        && scroller.scrollHeight > scroller.clientHeight + 1);
    };
    measure();
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (header) observer?.observe(header);
    observer?.observe(scroller);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const scroller = filterScroll.current;
    const selected = scroller?.querySelector('[aria-label="Category"] [aria-pressed="true"]');
    if (!category || !canScrollFilters || !selected || scroller.contains(document.activeElement)) return;
    const panel = scroller.getBoundingClientRect();
    const chip = selected.getBoundingClientRect();
    if (chip.top < panel.top || chip.bottom > panel.bottom) {
      scroller.scrollTop += chip.top - panel.top - 8;
    }
  }, [category, canScrollFilters, location.key]);

  useEffect(() => {
    if (!resultsArea.current || typeof IntersectionObserver !== 'function') return;
    const visible = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        target.toggleAttribute('data-motion-visible', isIntersecting);
      });
    }, { threshold: 0.06 });
    const cards = [...resultsArea.current.querySelectorAll('.result-card')];
    cards.forEach((card) => visible.observe(card));
    return () => {
      visible.disconnect();
      cards.forEach((card) => card.removeAttribute('data-motion-visible'));
    };
  }, [filteredResults]);

  return (
    <div className="page search-results-page">
      {query && !invalidCategory && (
        <header className="search-header search-header--summary">
          <h1 ref={matchHeading} tabIndex={-1}>Search results</h1>
          <div className="search-meta">
            <span role="status">{filteredResults.length} result{filteredResults.length === 1 ? '' : 's'} for <em>"{query}"</em>{category && <> in {category}</>}</span>
            {category && <span>{category}: {categoryTotal} {categoryTotal === 1 ? 'topic' : 'topics'} total</span>}
            <Link className="search-recovery-link" to={searchRoute({ category, type, difficulty })}>Clear search</Link>
            {suggestion && !textMiss && (
              <span className="typo-hint">Did you mean <strong>{suggestion}</strong>?{' '}
                <Link className="search-recovery-link" to={`/search?q=${encodeURIComponent(suggestion)}`}>Search "{suggestion}"</Link>
              </span>
            )}
          </div>
        </header>
      )}

      <div className="results-container">
        <aside className="filters" ref={filterSidebar} aria-label="Search filters">
          <div
            className="search-filter-scroll"
            ref={filterScroll}
            role="region"
            aria-label="Filter options"
            tabIndex={canScrollFilters ? 0 : undefined}
            data-scrollable={canScrollFilters || undefined}
          >
            <h4>Filter by type</h4>
            <div className="filter-group" role="group" aria-label="Type">
              {['', ...SEARCH_TYPES].map((value) => (
                <button type="button" key={value} className={type === value ? 'filter-btn active' : 'filter-btn'}
                  aria-pressed={type === value} disabled={Boolean(invalidCategory)}
                  onClick={() => refine('type', value)}>
                  {value ? value.charAt(0).toUpperCase() + value.slice(1) : 'All'}
                </button>
              ))}
            </div>
            <h4>Browse by category</h4>
            <div className="filter-group" role="group" aria-label="Category">
              {[{ name: '' }, ...categories].map(({ name }) => {
                const selected = !invalidCategory && category === name && (name !== '' || !query);
                return (
                  <button type="button" key={name} className={selected ? 'filter-btn active' : 'filter-btn'}
                    aria-pressed={selected} onClick={() => browse(name)}>
                    {name || 'All'}
                  </button>
                );
              })}
            </div>
            <h4>Filter by difficulty</h4>
            <div className="filter-group" role="group" aria-label="Difficulty">
              {['', ...SEARCH_DIFFICULTIES].map((value) => (
                <button type="button" key={value} className={difficulty === value ? 'filter-btn active' : 'filter-btn'}
                  aria-pressed={difficulty === value} disabled={Boolean(invalidCategory)}
                  onClick={() => refine('difficulty', value)}>
                  {value || 'All'}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div className="results-list" ref={resultsArea}>
          {invalidCategory ? (
            <div className="browse-results-heading">
              <div>
                <h1>Category not found</h1>
                <p>“{invalidCategory}” is not an indexed category.</p>
                <Link to="/search">Browse all topics</Link>
              </div>
            </div>
          ) : !query && (
            <div className="browse-results-heading">
              <div>
                <span className="browse-results-kicker">{SITE_NAME.toUpperCase()}</span>
                <h1 ref={matchHeading} tabIndex={-1}>{category || 'Browse all topics'}</h1>
                {category && <Link to="/explore">Back to Explore</Link>}
              </div>
              <span className="category-total" role={hasRefinements ? undefined : 'status'}>{categoryTotal} {categoryTotal === 1 ? 'topic' : 'topics'}</span>
            </div>
          )}
          {hasRefinements && !invalidCategory && (
            <div className="search-active-filters" aria-label="Active filters" role="group">
              <div className="search-active-filters__label">
                <strong>Active filters</strong>
                {!query && <span role="status">{filteredResults.length} matching {filteredResults.length === 1 ? 'topic' : 'topics'}</span>}
              </div>
              <div className="search-active-filters__actions">
                {[['type', 'Type', type], ['difficulty', 'Difficulty', difficulty]].filter(([, , value]) => value)
                  .map(([key, label, value]) => (
                    <button type="button" key={key} className="filter-btn" aria-label={`Clear ${key} filter`}
                      onClick={() => clearRefinement(key)}>
                      {label}: {formatRefinement(value)} <span aria-hidden="true">×</span>
                    </button>
                  ))}
                <button type="button" className="filter-btn" onClick={clearFilters}>Clear filters</button>
                <Link className="search-recovery-link" to="/search">Clear all</Link>
              </div>
            </div>
          )}
          {textMiss && (
            <div className="no-results">
              <h2>No exact result found for <em>"{query}"</em></h2>
              {suggestion && (
                <div className="typo-suggestion">
                  <p>Did you mean <strong>{suggestion}</strong>?</p>
                  <Link className="search-recovery-link" to={`/search?q=${encodeURIComponent(suggestion)}`}>Search "{suggestion}"</Link>
                </div>
              )}
              <div className="related-topics">
                <h3>Try searching:</h3>
                <div className="related-chips">
                  {['Pointers', 'malloc', 'printf', 'recursion', 'array', 'string', 'structure', 'segmentation fault', 'linked list', 'file handling'].map((tag) => (
                    <Link key={tag} className="related-chip" to={`/search?q=${encodeURIComponent(tag)}`}>
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="browse-links">
                <h3>Browse:</h3>
                <div className="browse-chips">
                  <Link to="/explore" className="browse-chip">All topics</Link>
                  <Link to="/index" className="browse-chip">A–Z Index</Link>
                  <Link to="/programs" className="browse-chip">C Programs</Link>
                  <Link to="/search?type=keyword" className="browse-chip">Keywords</Link>
                  <Link to="/search?type=function" className="browse-chip">Functions</Link>
                  <Link to="/search?category=Errors" className="browse-chip">Errors</Link>
                </div>
              </div>
            </div>
          )}
          {!invalidCategory && !textMiss && !filteredResults.length && (
            <div className="filter-empty">
              <h3>{hasRefinements ? 'No results match these filters.' : 'No topics match this selection.'}</h3>
              {!hasRefinements && <Link to="/search">Browse all topics</Link>}
            </div>
          )}
          {grouped.map((group) => {
            const items = group.items;
            return (
              <section key={group.type} className="result-group">
                <h3 className="group-title">
                  {group.type.charAt(0).toUpperCase() + group.type.slice(1)}s ({items.length})
                </h3>
                <div className="group-items">
                  {items.map((item) => (
                    <Link
                      key={item.id}
                      className="result-card"
                      data-result-type={item.type}
                      to={item.route || `/topic/${item.id}`}
                    >
                      <ResultSignal type={item.type} />
                      <div className="result-type-badge">{item.type}</div>
                      <h4 className="result-title"><SearchHighlight text={item.title} query={query} /></h4>
                      <div className="result-meta">
                        <span className="result-category">{item.category}</span>
                        <span className="result-difficulty">{item.difficulty}</span>
                      </div>
                      <p className="result-desc"><SearchHighlight text={item.description} query={query} snippet /></p>
                      <div className="result-breadcrumb">
                        {item.category} › {item.title}
                      </div>
                      <div className="result-footer">
                        <span className="result-route">{item.route}</span>
                        <span className="result-action" aria-hidden="true">Open →</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
