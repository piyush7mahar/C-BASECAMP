import { Link, useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  const search = (event) => {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('q').trim();
    navigate(query ? '/search?q=' + encodeURIComponent(query) : '/search');
  };
  return (
    <div className="page not-found-page">
      <div className="not-found">
        <h1>404</h1>
        <h2>Page not found</h2>
        <p>Try searching for what you're looking for instead.</p>
        <form className="search-box" onSubmit={search} role="search" aria-label="Find a C lesson">
          <label className="visually-hidden" htmlFor="not-found-search">Search anything in C</label>
          <input id="not-found-search" name="q" type="search" placeholder="Search anything in C..." className="nf-input" />
          <button className="nf-btn" type="submit">Search</button>
        </form>
        <div className="quick-links">
          <Link to="/search?q=pointer" className="quick-link">Pointers</Link>
          <Link to="/search?q=malloc" className="quick-link">malloc()</Link>
          <Link to="/search?q=printf" className="quick-link">printf()</Link>
          <Link to="/search?q=recursion" className="quick-link">Recursion</Link>
          <Link to="/explore" className="quick-link">Explore all topics</Link>
          <Link to="/index" className="quick-link">A–Z Index</Link>
        </div>
        <Link to="/" className="btn">Return home</Link>
      </div>
    </div>
  );
}
