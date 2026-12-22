import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from '../context/useAuth';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("futureforge-theme") || "dark");
  const { user, logout } = useAuth();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("futureforge-theme", theme);
  }, [theme]);

  const links = [
    { to: "/", label: "Home" },
    { to: "/industries", label: "Industries" },
    { to: "/learn", label: "Learn Page" },
    // auth link intentionally omitted from static list so we can conditionally render below
    { to: "/trends", label: "Trends" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <span className="logo-icon">⚡</span>
          <span className="logo-text">
            Future<span className="logo-accent">Forge</span>
          </span>
        </Link>

        <div className="nav-actions">
          <button
            className="theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <button
            className="menu-toggle"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
          <span className={open ? "bar open" : "bar"}></span>
          <span className={open ? "bar open" : "bar"}></span>
            <span className={open ? "bar open" : "bar"}></span>
          </button>
        </div>

        <ul className={`nav-links ${open ? "active" : ""}`}>
          {links.map((link) => (
            <li key={link.to}>
              <Link to={link.to} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
          {!user && (
            <li>
              <Link to="/auth" onClick={() => setOpen(false)}>
                Visitor Login
              </Link>
            </li>
          )}
          {user?.role === "admin" ? (
            <li>
              <Link to="/admin" onClick={() => setOpen(false)}>
                Admin Dashboard
              </Link>
            </li>
          ) : (
            <li>
              <Link to="/admin-login" onClick={() => setOpen(false)}>
                Admin Login
              </Link>
            </li>
          )}
          {user && (
            <li>
              <button className="btn btn-ghost" type="button" onClick={() => { logout(); setOpen(false); }}>
                Logout
              </button>
            </li>
          )}
          <li>
            <Link to="/#learn" className="nav-cta" onClick={() => setOpen(false)}>
              Get Insights
            </Link>
          </li>

        </ul>
      </div>
    </nav>
  );
}
