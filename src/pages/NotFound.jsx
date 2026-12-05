import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page not-found-page">
      <div className="not-found">
        <h1>404</h1>
        <h2>Page not found</h2>
        <p>Use the site search above or try one of these C topics.</p>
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
