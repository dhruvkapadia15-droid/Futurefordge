import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, enableAdminBypass, disableAdminBypass } = useAuth();

  const links = [
    { to: "/", label: "Home" },
    { to: "/#industries", label: "Industries" },
    { to: "/learn", label: "Learn Page" },
    // auth link intentionally omitted from static list so we can conditionally render below
    { to: "/#trends", label: "Trends" },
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

        <button
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <span className={open ? "bar open" : "bar"}></span>
          <span className={open ? "bar open" : "bar"}></span>
          <span className={open ? "bar open" : "bar"}></span>
        </button>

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
                Login / Register
              </Link>
            </li>
          )}
          <li>
            <Link to="/contact" className="nav-cta" onClick={() => setOpen(false)}>
              Get Insights
            </Link>
          </li>
          {/** Admin bypass toggle (local dev only) */}
          <li>
            {user && user.role === 'admin' ? (
              <button className="btn btn-ghost" onClick={() => { disableAdminBypass(); setOpen(false); }}>
                Admin Off
              </button>
            ) : (
              <button className="btn btn-ghost" onClick={() => { enableAdminBypass(); setOpen(false); }}>
                Admin On
              </button>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
}
