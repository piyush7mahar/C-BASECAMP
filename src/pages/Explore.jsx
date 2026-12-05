import { Link } from 'react-router-dom';

import { getCategoryUrl, getExploreCategories } from '../data/exploreCategories';
import '../styles/explore-responsive.css';

export default function Explore({ searchEngine }) {
  const categories = getExploreCategories(searchEngine.index);

  return (
    <div className="page explore-page">
      <header className="explore-header">
        <h1>Explore All Topics</h1>
        <p>Browse the knowledge base by topic category or a curated collection.</p>
      </header>

      <div className="explore-grid">
        {categories.map((cat) => {
          const count = cat.topics.length;
          return (
            <Link
              key={cat.name}
              to={getCategoryUrl(cat.name)}
              className="category-card"
            >
              <div className="category-card-header">
                <h2>{cat.name}</h2>
                <span className="category-count">{count} {count === 1 ? 'topic' : 'topics'}</span>
              </div>
              <p>{cat.kind === 'collection' && <strong>Curated collection. </strong>}{cat.description}</p>
            </Link>
          );
        })}
      </div>

      <section className="quick-links">
        <h2>Quick Links</h2>
        <div className="quick-links-grid">
          <Link to="/search?q=pointer" className="quick-link">Pointers</Link>
          <Link to="/search?q=malloc" className="quick-link">malloc()</Link>
          <Link to="/search?q=printf" className="quick-link">printf()</Link>
          <Link to="/search?q=recursion" className="quick-link">Recursion</Link>
          <Link to="/search?q=linked%20list" className="quick-link">Linked List</Link>
          <Link to="/search?q=segmentation%20fault" className="quick-link">Segmentation Fault</Link>
          <Link to="/index" className="quick-link">A–Z Index</Link>
          <Link to="/programs" className="quick-link">C Programs Library</Link>
          <Link to="/topic/pp-function-macros" className="quick-link">Macro practice and viva</Link>
        </div>
      </section>
    </div>
  );
}
