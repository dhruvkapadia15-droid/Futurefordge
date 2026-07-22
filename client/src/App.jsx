import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import Industries from "./components/Industries";
import Trends from "./components/Trends";
import LearnHub from "./components/LearnHub";
import Contact from "./components/Contact";
import StudentLearn from "./components/StudentLearn";
import AuthPage from "./components/AuthPage";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";
import { apiFetch } from "./config/api";
import "./App.css";

function App() {
  const [industries, setIndustries] = useState([]);
  const [stats, setStats] = useState([]);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        setError("Could not load data. Make sure the backend server is running on port 5000.");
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
          <Industries industries={industries} />
          <LearnHub industries={industries} />
          <Trends trends={trends} />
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
                <AuthPage />
              </main>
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
