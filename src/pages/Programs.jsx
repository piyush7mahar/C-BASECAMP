import { Link } from 'react-router-dom';
export default function Programs({searchEngine}) {
 const programs=searchEngine.index.filter(i=>i.type==='program'||i.type==='example');
 return <div className="page"><div className="explore-header"><span className="eyebrow">CODE LIBRARY</span><h1>C Programs & Examples</h1><p>Searchable examples from fundamentals through data structures and algorithms.</p></div><div className="featured-grid">{programs.map(p=><Link className="feature-card" key={p.id} to={`/topic/${p.id}`}><div className="feature-type">{p.type}</div><h3>{p.title}</h3><p>{p.description}</p><span className="feature-category">{p.category}</span></Link>)}</div>{programs.length===0&&<div className="empty-panel"><h2>Program library is being expanded</h2><p>Use global search for program intents such as “reverse array”, “factorial”, “linked list” or “binary search”.</p></div>}</div>
}
