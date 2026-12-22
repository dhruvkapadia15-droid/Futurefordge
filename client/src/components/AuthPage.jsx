import { apiFetch } from "../config/api";
import { useState, useEffect } from "react";
import { useAuth } from "../context/useAuth";
import { useNavigate } from "react-router-dom";

const initialForm = {
  name: "",
  email: "",
  password: "",
};

export default function AuthPage({ variant = "visitor" }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: "", message: "" });
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleModeChange = (selectedMode) => {
    setMode(selectedMode);
    setStatus({ type: "", message: "" });
    setForm(initialForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", message: "" });

    if (!form.email.trim() || !form.password.trim() || (mode === "register" && !form.name.trim())) {
      setStatus({ type: "error", message: "Please complete all required fields." });
      return;
    }

    const endpoint =
      variant === "admin"
        ? "/api/auth/admin-login"
        : mode === "login"
          ? "/api/auth/login"
          : "/api/auth/register";
    const payload = {
      email: form.email.trim(),
      password: form.password,
      ...(mode === "register" ? { name: form.name.trim() } : {}),
    };

    try {
      const res = await apiFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus({ type: "error", message: data.error || "Authentication failed." });
        return;
      }

      setStatus({ type: "success", message: data.message });

      if (mode === "register") {
        setMode("login");
        setForm({ ...initialForm, email: form.email, password: "" });
      } else {
        if (data && data.data) {
          login(data.data);
          navigate(data.data.role === "admin" ? "/admin" : "/");
        }
        setForm(initialForm);
      }
    } catch {
      setStatus({ type: "error", message: "Unable to connect to the server." });
    }
  };

  const handleLogout = () => {
    logout();
    setStatus({ type: "", message: "" });
    setForm(initialForm);
  };

  useEffect(() => {
    if (user) {
      navigate(user.role === "admin" ? "/admin" : "/");
    }
  }, [user, navigate]);


  return (
    <section className="auth-section">
      <div className="auth-card">
        <div className="section-header">
          <span className="section-tag">{variant === "admin" ? "🛡️ Admin Access" : "🔐 Visitor Account"}</span>
          <h2>{variant === "admin" ? "Admin Login" : mode === "login" ? "Login to your account" : "Create a new account"}</h2>
          <p>
            {variant === "admin"
              ? "Sign in with an authorized admin account to manage learning questions."
              : mode === "login"
                ? "Use your email and password to access the learning platform."
                : "Register a new visitor account to save progress and ask questions."}
          </p>
        </div>

        {variant === "visitor" && (
        <div className="auth-toggle">
          <button
            className={mode === "login" ? "btn btn-secondary active" : "btn btn-secondary"}
            type="button"
            onClick={() => handleModeChange("login")}
          >
            Login
          </button>
          <button
            className={mode === "register" ? "btn btn-secondary active" : "btn btn-secondary"}
            type="button"
            onClick={() => handleModeChange("register")}
          >
            Register
          </button>
        </div>
        )}

        {user ? (
          <div className="auth-welcome">
            <p className="auth-success">Welcome back, {user.name}!</p>
            <div className="auth-user-details">
              <strong>Email:</strong> {user.email}
            </div>
            <button className="btn btn-primary" type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <div className="form-group">
                <label htmlFor="name">Name *</label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                />
              </div>
            )}
            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter a strong password"
              />
            </div>

            {status.message && <div className={`form-status ${status.type}`}>{status.message}</div>}

            <button className="btn btn-primary btn-full" type="submit">
              {mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
