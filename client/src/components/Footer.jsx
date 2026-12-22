import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="logo">
              <span className="logo-icon">⚡</span>
              <span className="logo-text">
                Future<span className="logo-accent">Forge</span>
              </span>
            </Link>
            <p>Empowering industries to navigate tomorrow&apos;s challenges with confidence.</p>
          </div>
          <div className="footer-links">
            <h4>Platform</h4>
            <Link to="/industries">Industries</Link>
            <Link to="/learn">Learn & Share</Link>
            <Link to="/trends">Trends</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div className="footer-links">
            <h4>Industries</h4>
            <Link to="/industries">Manufacturing</Link>
            <Link to="/industries">Technology</Link>
            <Link to="/industries">Healthcare</Link>
            <Link to="/industries">Energy</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} FutureForge. Built with React + Node.js</p>
        </div>
      </div>
    </footer>
  );
}
