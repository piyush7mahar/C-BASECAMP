import { Link } from 'react-router-dom';

export default function IndexPage({ searchEngine }) {
  // Group index items alphabetically by title
  const alpha = {};
  searchEngine.index.forEach((item) => {
    const first = item.title.charAt(0).toUpperCase();
    if (!alpha[first]) alpha[first] = [];
    alpha[first].push(item);
  });

  const letters = Object.keys(alpha).sort();

  return (
    <div className="page index-page">
      <header className="index-header">
        <h1>A–Z Index</h1>
        <p>Browse every topic alphabetically.</p>
      </header>

      <div className="index-letters">
        {letters.map((letter) => (
          <button key={letter} type="button" className="index-letter" onClick={() => {
            document.getElementById(`index-${letter}`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
          }}>
            {letter}
          </button>
        ))}
      </div>

      <div className="index-groups">
        {letters.map((letter) => (
          <section key={letter} id={`index-${letter}`} className="index-group">
            <h2>{letter}</h2>
            <ul className="index-list">
              {alpha[letter].sort((a, b) => a.title.localeCompare(b.title)).map((item) => (
                <li key={item.id} className="index-item">
                  <Link to={`/topic/${item.id}`} className="index-link">
                    <span className="index-title">{item.title}</span>
                    <span className="index-meta">
                      <span className="index-type">{item.type}</span>
                      <span className="index-category">{item.category}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
