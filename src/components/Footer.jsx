import { PwaControls } from './PwaControls.jsx';
import { Link } from 'react-router-dom';
import { SITE_NAME } from '../brand';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-brand">
          {SITE_NAME}
          <p className="footer-tagline">A complete, searchable knowledge base for the C programming language.</p>
        </div>
        <div className="footer-links">
          <div className="footer-link-group">
            <h3>Browse</h3>
            <ul>
              <li><Link to="/explore">Explore all topics</Link></li>
              <li><Link to="/index">A–Z Index</Link></li>
              <li><Link to="/programs">C Programs Library</Link></li>
              <li><Link to="/community">Find Learners</Link></li>
            </ul>
          </div>
          <div className="footer-link-group">
            <h3>Categories</h3>
            <ul>
              <li><Link to="/search?q=pointer">Pointers</Link></li>
              <li><Link to="/search?q=array">Arrays</Link></li>
              <li><Link to="/search?q=recursion">Recursion</Link></li>
              <li><Link to="/search?q=linked%20list">Data Structures</Link></li>
              <li><Link to="/search?q=file">File Handling</Link></li>
              <li><Link to="/search?q=segmentation%20fault">Debugging</Link></li>
            </ul>
          </div>
        </div>
        <PwaControls />
        <nav className="footer-legal" aria-label="Legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </nav>
        <div className="footer-copy">
          <p>&copy; 2024 {SITE_NAME}. Built for learners.</p>
        </div>
      </div>
    </footer>
  );
}
