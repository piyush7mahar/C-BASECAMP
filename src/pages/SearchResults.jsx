import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { rankAndGroup } from '../utils/search';
import SearchHighlight from '../components/SearchHighlight';
import ResultSignal from '../components/ResultSignal';
import { SITE_NAME } from '../brand';
import { getCategoryTopics } from '../data/exploreCategories';
import '../styles/search-filter-scroll.css';

export default function SearchResults({ searchEngine }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [results, setResults] = useState([]);
  const [suggestion, setSuggestion] = useState(null);
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const resultsArea = useRef(null);
  const filterSidebar = useRef(null);
  const filterScroll = useRef(null);
  const [canScrollFilters, setCanScrollFilters] = useState(false);
  const browseCategory = new URLSearchParams(location.search).get('category');
  const browseTopics = browseCategory ? getCategoryTopics(searchEngine.index, browseCategory) : [];
  const categoryBrowse = Boolean(browseCategory && browseTopics.length);
  const visibleResults = categoryBrowse ? browseTopics : results;
  const visibleQuery = categoryBrowse ? '' : activeQuery;
  const showFilters = !visibleQuery || visibleResults.length > 0;

  useEffect(() => {
    const sidebar = filterSidebar.current;
    const scroller = filterScroll.current;
    if (!showFilters || !sidebar || !scroller) return undefined;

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
  }, [categoryBrowse, showFilters]);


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
  }, [location.search, activeQuery, results, searchEngine, typeFilter, categoryFilter, difficultyFilter]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const category = params.get('category');
    const q = category && getCategoryTopics(searchEngine.index, category).length ? '' : params.get('q') || '';
    setQuery(q);
    setActiveQuery(q);
    setTypeFilter('All');
    setCategoryFilter('All');
    setDifficultyFilter('All');
    if (q) {
      const res = searchEngine.search(q, { limit: 50 });
      setResults(res.results);
      setSuggestion(res.suggestion);
    } else {
      setResults(searchEngine.index);
      setSuggestion(null);
    }
  }, [location.search, searchEngine]);

  const types = ['All', 'keyword', 'function', 'operator', 'header', 'lesson', 'concept', 'example', 'program', 'error', 'data-structure', 'algorithm', 'question', 'comparison', 'practice', 'project', 'glossary'];
  const categories = [...new Set(searchEngine.index.map((i) => i.category))].sort();
  const difficulties = ['All', 'beginner', 'intermediate', 'advanced'];

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      navigate('/search');
      setResults(searchEngine.index);
      return;
    }
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const filteredResults = visibleResults.filter((item) => {
    if (typeFilter !== 'All' && item.type !== typeFilter) return false;
    if (!categoryBrowse && categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false;
    return true;
  });
  const grouped = rankAndGroup(filteredResults);

  return (
    <div className="page search-results-page">
      <div className="search-header">
        <form onSubmit={handleSearch} className="search-form" role="search" aria-label="Search all topics">
          <label className="visually-hidden" htmlFor="search-results-input">Search all C topics</label>
          <input
            id="search-results-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search anything in C..."
            className="search-input-large"
            autoFocus={!categoryBrowse}
          />
          <button type="submit" className="search-submit-btn">Search</button>
        </form>
        {visibleQuery && (
          <div className="search-meta">
            <span>{filteredResults.length} result{filteredResults.length === 1 ? '' : 's'} for <em>"{activeQuery}"</em></span>
            {suggestion && (
              <span className="typo-hint">Did you mean <strong>{suggestion}</strong>?{' '}
                <Link className="search-recovery-link" to={`/search?q=${encodeURIComponent(suggestion)}`}>Search "{suggestion}"</Link>
              </span>
            )}
          </div>
        )}
      </div>

      {visibleQuery && results.length === 0 ? (
        <div className="no-results">
          <h2>No exact result found for <em>"{activeQuery}"</em></h2>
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
              <Link to="/search?q=keyword" className="browse-chip">Keywords</Link>
              <Link to="/search?q=function" className="browse-chip">Functions</Link>
              <Link to="/search?category=Errors" className="browse-chip">Errors</Link>
            </div>
          </div>
        </div>
      ) : (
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
              <div className="filter-group">
                {types.map((t) => (
                  <button
                    key={t}
                    className={typeFilter === t ? 'filter-btn active' : 'filter-btn'}
                    aria-pressed={typeFilter === t}
                    onClick={() => setTypeFilter(t)}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              {!categoryBrowse && (
                <>
                  <h4>Filter by category</h4>
                  <div className="filter-group">
                    <button
                      className={categoryFilter === 'All' ? 'filter-btn active' : 'filter-btn'}
                      aria-pressed={categoryFilter === 'All'}
                      onClick={() => setCategoryFilter('All')}
                    >
                      All
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c}
                        className={categoryFilter === c ? 'filter-btn active' : 'filter-btn'}
                        aria-pressed={categoryFilter === c}
                        onClick={() => setCategoryFilter(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <h4>Filter by difficulty</h4>
              <div className="filter-group">
                {difficulties.map((d) => (
                  <button
                    key={d}
                    className={difficultyFilter === d ? 'filter-btn active' : 'filter-btn'}
                    aria-pressed={difficultyFilter === d}
                    onClick={() => setDifficultyFilter(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="results-list" ref={resultsArea}>
            {!visibleQuery && (
              <div className="browse-results-heading">
                <div>
                  <span className="browse-results-kicker">{SITE_NAME.toUpperCase()}</span>
                  <h2>{categoryBrowse ? browseCategory : 'Browse all topics'}</h2>
                  {categoryBrowse && <Link to="/explore">Back to Explore</Link>}
                </div>
                <span>{filteredResults.length} {filteredResults.length === 1 ? 'topic' : 'topics'}</span>
              </div>
            )}
            {filteredResults.length === 0 && visibleResults.length > 0 && (
              <div className="filter-empty">
                <h3>No results match these filters.</h3>
                <button type="button" onClick={() => {
                  setTypeFilter('All');
                  setCategoryFilter('All');
                  setDifficultyFilter('All');
                }}>Clear filters</button>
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
                        <h4 className="result-title"><SearchHighlight text={item.title} query={visibleQuery} /></h4>
                        <div className="result-meta">
                          <span className="result-category">{item.category}</span>
                          <span className="result-difficulty">{item.difficulty}</span>
                        </div>
                        <p className="result-desc"><SearchHighlight text={item.description} query={visibleQuery} snippet /></p>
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
      )}
    </div>
  );
}
