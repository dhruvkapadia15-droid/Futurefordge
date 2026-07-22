import { apiFetch } from "../config/api";
import { useEffect, useState } from "react";

const INDUSTRY_LABELS = {
  manufacturing: "🏭 Manufacturing",
  technology: "💻 Technology & AI",
  healthcare: "🏥 Healthcare",
  energy: "⚡ Energy",
  finance: "🏦 Finance",
  retail: "🛒 Retail",
};

const emptyForm = {
  author_name: "",
  industry: "manufacturing",
  title: "",
  challenge: "",
  solution: "",
  lesson: "",
};

export default function LearnHub({ industries }) {
  const [tab, setTab] = useState("browse");
  const [learnings, setLearnings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [hubStats, setHubStats] = useState({ total: 0, contributors: 0, helpful: 0 });

  const fetchLearnings = async (industry) => {
    const url = industry && industry !== "all" ? `/api/learnings?industry=${industry}` : "/api/learnings";
    const res = await apiFetch(url);
    const data = await res.json();
    setLearnings(data);
  };

  const fetchStats = async () => {
    const res = await apiFetch("/api/learnings/stats");
    const data = await res.json();
    setHubStats(data);
  };

  useEffect(() => {
    fetchLearnings(filter);
    fetchStats();
  }, [filter]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const res = await apiFetch("/api/learnings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok) {
        setStatus({ type: "success", message: data.message });
        setForm(emptyForm);
        setTab("browse");
        fetchLearnings(filter);
        fetchStats();
      } else {
        setStatus({ type: "error", message: data.error });
      }
    } catch {
      setStatus({ type: "error", message: "Server se connect nahi ho paya. Backend check karo!" });
    } finally {
      setLoading(false);
    }
  };

  const handleHelpful = async (id) => {
    const res = await apiFetch(`/api/learnings/${id}/helpful`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setLearnings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, helpful_count: data.helpful_count } : l))
      );
      fetchStats();
    }
  };

  return (
    <section id="learn" className="learn-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">🎓 Learn & Share Hub</span>
          <h2>Study real industry stories and learn practical lessons</h2>
          <p>
            Discover real industry problems, real solutions, and clear takeaways. Students can use
            these stories to connect classroom learning with real-world experience.
          </p>
          <div className="student-guide">
            <h4>How students can use this hub</h4>
            <ul>
              <li>Read one story to understand the challenge and how it was solved.</li>
              <li>Focus on the lesson — that&apos;s the insight you can apply in projects.</li>
              <li>Share your own experience so others can learn from it too.</li>
            </ul>
          </div>
        </div>

        <div className="hub-stats">
          <div className="hub-stat">
            <span className="hub-stat-num">{hubStats.total}</span>
            <span className="hub-stat-label">Stories Shared</span>
          </div>
          <div className="hub-stat">
            <span className="hub-stat-num">{hubStats.contributors}</span>
            <span className="hub-stat-label">Contributors</span>
          </div>
          <div className="hub-stat">
            <span className="hub-stat-num">{hubStats.helpful}</span>
            <span className="hub-stat-label">Helpful Votes</span>
          </div>
        </div>

        <div className="hub-tabs">
          <button
            className={`hub-tab ${tab === "browse" ? "active" : ""}`}
            onClick={() => setTab("browse")}
          >
            📖 Seekho — Others' Stories
          </button>
          <button
            className={`hub-tab ${tab === "share" ? "active" : ""}`}
            onClick={() => setTab("share")}
          >
            ✍️ Share Karo — Apna Experience
          </button>
        </div>

        {tab === "browse" && (
          <div className="browse-panel">
            <div className="filter-bar">
              <label>Filter by industry:</label>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All Industries</option>
                {industries.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.icon} {ind.name}
                  </option>
                ))}
              </select>
            </div>

            {learnings.length === 0 ? (
              <div className="empty-state">
                <span>📭</span>
                <p>No stories yet. Be the first student or professional to share a useful lesson.</p>
                <button className="btn btn-primary" onClick={() => setTab("share")}>
                  Share Your First Learning
                </button>
              </div>
            ) : (
              <div className="learnings-grid">
                {learnings.map((item) => (
                  <article key={item.id} className="learning-card">
                    <div className="learning-header">
                      <span className="learning-industry">
                        {INDUSTRY_LABELS[item.industry] || item.industry}
                      </span>
                      <span className="learning-author">by {item.author_name}</span>
                    </div>
                    <h3>{item.title}</h3>

                    <div className="learning-block">
                      <span className="block-label">😰 Challenge</span>
                      <p>{item.challenge}</p>
                    </div>
                    <div className="learning-block">
                      <span className="block-label">💡 Solution</span>
                      <p>{item.solution}</p>
                    </div>
                    <div className="learning-block highlight">
                      <span className="block-label">🎯 Key Lesson</span>
                      <p>{item.lesson}</p>
                    </div>

                    <div className="learning-footer">
                      <button className="helpful-btn" onClick={() => handleHelpful(item.id)}>
                        👍 Helpful ({item.helpful_count})
                      </button>
                      <span className="learning-date">
                        {new Date(item.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "share" && (
          <div className="share-panel">
            <div className="activity-guide">
              <h4>🎯 Activity: Document a real learning story</h4>
              <p>
                Think of a real problem you faced in a project, internship, or team activity.
                Write the challenge, your solution, and the lesson others can use.
              </p>
            </div>

            <form className="share-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="author_name">Your Name *</label>
                  <input
                    id="author_name"
                    name="author_name"
                    value={form.author_name}
                    onChange={handleChange}
                    placeholder="e.g. Rahul Sharma"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="industry">Industry *</label>
                  <select
                    id="industry"
                    name="industry"
                    value={form.industry}
                    onChange={handleChange}
                    required
                  >
                    {industries.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.icon} {ind.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="title">Story Title *</label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. How we solved a project challenge"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="challenge">😰 What was the challenge? *</label>
                <textarea
                  id="challenge"
                  name="challenge"
                  value={form.challenge}
                  onChange={handleChange}
                  placeholder="Describe the challenge you or your team faced..."
                  rows={3}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="solution">💡 What did you do? *</label>
                <textarea
                  id="solution"
                  name="solution"
                  value={form.solution}
                  onChange={handleChange}
                  placeholder="Explain the steps you took to solve it."
                  rows={3}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="lesson">🎯 What is the key lesson? *</label>
                <textarea
                  id="lesson"
                  name="lesson"
                  value={form.lesson}
                  onChange={handleChange}
                  placeholder="Write the single most useful takeaway for others..."
                  rows={2}
                  required
                />
              </div>

              {status.message && (
                <div className={`form-status ${status.type}`}>{status.message}</div>
              )}

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? "Saving..." : "🚀 Share Karo — Save & Publish"}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
