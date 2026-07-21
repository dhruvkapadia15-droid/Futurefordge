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
            <a href="#industries">Industries</a>
            <a href="#learn">Learn & Share</a>
            <a href="#trends">Trends</a>
            <Link to="/contact">Contact</Link>
          </div>
          <div className="footer-links">
            <h4>Industries</h4>
            <a href="#industries">Manufacturing</a>
            <a href="#industries">Technology</a>
            <a href="#industries">Healthcare</a>
            <a href="#industries">Energy</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} FutureForge. Built with React + Node.js</p>
        </div>
      </div>
    </footer>
  );
}
