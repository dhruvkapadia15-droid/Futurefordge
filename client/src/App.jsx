import { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import Industries from "./components/Industries";
import Trends from "./components/Trends";
import LearnHub from "./components/LearnHub";
import Contact from "./components/Contact";
import StudentLearn from "./components/StudentLearn";
import AuthPage from "./components/AuthPage";
import AdminDashboard from "./components/AdminDashboard";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";
import { apiFetch } from "./config/api";
import "./App.css";

function App() {
  const location = useLocation();
  const [industries, setIndustries] = useState([]);
  const [stats, setStats] = useState([]);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0 });
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      document.querySelector(location.hash)?.scrollIntoView({ behavior: "smooth" });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [indRes, statsRes, trendsRes] = await Promise.all([
          apiFetch("/api/industries"),
          apiFetch("/api/stats"),
          apiFetch("/api/trends"),
        ]);

        if (!indRes.ok || !statsRes.ok || !trendsRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const [indData, statsData, trendsData] = await Promise.all([
          indRes.json(),
          statsRes.json(),
          trendsRes.json(),
        ]);

        setIndustries(indData);
        setStats(statsData);
        setTrends(trendsData);
      } catch {
        setError("Could not load data. Make sure the backend server is running on port 5001.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const homeContent = (
    <main>
      <Hero />
      {error ? (
        <div className="error-banner">
          <p>{error}</p>
        </div>
      ) : (
        <>
          <Stats stats={stats} />
          <LearnHub industries={industries} />
        </>
      )}
      <div className="home-contact-cta container">
        <div className="cta-wrap">
          <p>Have questions or want insights?</p>
          <Link to="/contact" className="btn btn-primary">
            Contact
          </Link>
        </div>
      </div>
    </main>
  );

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Loading FutureForge...</p>
      </div>
    );
  }

  return (
    <AuthProvider>
      <>
        <Navbar />
        <Routes>
          <Route path="/" element={<ProtectedRoute>{homeContent}</ProtectedRoute>} />
          <Route
            path="/industries"
            element={
              <ProtectedRoute>
                <main className="page-shell">
                  <Industries industries={industries} />
                </main>
              </ProtectedRoute>
            }
          />
          <Route
            path="/trends"
            element={
              <ProtectedRoute>
                <main className="page-shell">
                  <Trends trends={trends} />
                </main>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn"
            element={
              <ProtectedRoute>
                <main className="page-shell">
                  <StudentLearn />
                </main>
              </ProtectedRoute>
            }
          />
          <Route
            path="/auth"
            element={
              <main className="page-shell">
                <AuthPage variant="visitor" />
              </main>
            }
          />
          <Route
            path="/admin-login"
            element={
              <main className="page-shell">
                <AuthPage variant="admin" />
              </main>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <main className="page-shell">
                  <AdminDashboard />
                </main>
              </ProtectedRoute>
            }
          />
          <Route
            path="/contact"
            element={
              <ProtectedRoute>
                <main className="page-shell">
                  <Contact />
                </main>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<ProtectedRoute>{homeContent}</ProtectedRoute>} />
        </Routes>
        <Footer />
      </>
    </AuthProvider>
  );
}

export default App;
