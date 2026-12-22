// Base URL of the backend API.
// In local dev, leave VITE_API_URL unset — Vite's dev proxy (see vite.config.js)
// forwards "/api/*" to http://localhost:5001 for you.
// In production (e.g. Netlify), set VITE_API_URL to your deployed backend's URL,
// e.g. https://futureforge-backend.onrender.com  (no trailing slash).
export const API_URL = import.meta.env.VITE_API_URL || "https://futureforge-backend.onrender.com";

/**
 * Wrapper around fetch() that automatically prefixes API_URL and
 * sends cookies (needed for the auth session) on every request.
 * Usage: apiFetch("/api/industries") instead of fetch("/api/industries")
 */
export function apiFetch(path, options = {}) {
  return fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...options,
  });
}
