import { apiFetch } from "../config/api";
import { useEffect, useState } from "react";

const faqTags = [
  "Project Help",
  "Study Guidance",
  "Industry Question",
  "Career Advice",
  "Other",
];

export default function StudentLearn() {
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", topic: "Study Guidance", question: "" });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [adminVerified, setAdminVerified] = useState(false);
  const [hasAdmins, setHasAdmins] = useState(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [answering, setAnswering] = useState(null);
  const [answerText, setAnswerText] = useState("");

  const fetchQuestions = async () => {
    const res = await apiFetch("/api/questions");
    if (res.ok) {
      setQuestions(await res.json());
    }
  };

  const fetchAdminStatus = async () => {
    const res = await apiFetch("/api/admins/status");
    if (res.ok) {
      const data = await res.json();
      setHasAdmins(data.hasAdmins);
    }
  };

  useEffect(() => {
    fetchQuestions();
    fetchAdminStatus();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const res = await apiFetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: "success", message: data.message });
        setForm({ name: "", email: "", topic: "Study Guidance", question: "" });
        fetchQuestions();
      } else {
        setStatus({ type: "error", message: data.error });
      }
    } catch {
      setStatus({ type: "error", message: "Unable to submit question. Check backend server." });
    } finally {
      setLoading(false);
    }
  };

  const handleAdminToggle = () => {
    setAdminMode(!adminMode);
    setAnswering(null);
    setAnswerText("");
    setStatus({ type: "", message: "" });
  };

  const handleRegisterFirstAdmin = async () => {
    if (!adminEmail.trim()) {
      setStatus({ type: "error", message: "Enter your admin email to register." });
      return;
    }

    const res = await apiFetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail }),
    });
    const data = await res.json();

    if (res.ok) {
      setAdminVerified(true);
      setHasAdmins(true);
      setStatus({ type: "success", message: data.message || "You are now the first admin." });
      return;
    }

    setAdminVerified(false);
    setStatus({ type: "error", message: data.error || "Unable to register admin." });
  };

  const handleVerifyAdmin = async () => {
    if (!adminEmail.trim()) {
      setStatus({ type: "error", message: "Enter your admin email to verify." });
      return;
    }

    if (hasAdmins === false) {
      return handleRegisterFirstAdmin();
    }

    const res = await apiFetch(`/api/admins/verify?email=${encodeURIComponent(adminEmail)}`);
    const data = await res.json();

    if (!res.ok) {
      setAdminVerified(false);
      setStatus({ type: "error", message: data.error || "Unable to verify admin." });
      return;
    }

    if (data.isAdmin) {
      setAdminVerified(true);
      setStatus({ type: "success", message: "Admin verified. You can answer questions and invite new admins." });
      return;
    }

    setAdminVerified(false);
    setStatus({ type: "error", message: "Not an admin. Please use a registered admin email." });
  };

  const handleInviteAdmin = async () => {
    if (!newAdminEmail.trim()) {
      setStatus({ type: "error", message: "Enter the email of the new admin." });
      return;
    }

    const res = await apiFetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail, requesterEmail: adminEmail }),
    });
    const data = await res.json();

    if (res.ok) {
      setStatus({ type: "success", message: data.message });
      setNewAdminEmail("");
      if (!hasAdmins) {
        setHasAdmins(true);
        setAdminVerified(true);
        setAdminEmail(newAdminEmail);
      }
    } else {
      setStatus({ type: "error", message: data.error || "Could not invite admin." });
    }
  };

  const handleAnswerSubmit = async (questionId) => {
    if (!answerText.trim()) {
      setStatus({ type: "error", message: "Please enter an answer before submitting." });
      return;
    }

    const res = await apiFetch(`/api/questions/${questionId}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: answerText, requesterEmail: adminEmail }),
    });
    const data = await res.json();

    if (res.ok) {
      setStatus({ type: "success", message: "Answer saved successfully." });
      setAnswering(null);
      setAnswerText("");
      fetchQuestions();
    } else {
      setStatus({ type: "error", message: data.error || "Could not save answer." });
    }
  };

  return (
    <section className="student-learn-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">📚 Student Learning Page</span>
          <h2>Ask questions, get answers, and save useful study guidance</h2>
          <p>
            This page is made for anyone who wants to learn something new. Submit your question
            and see answers from the community saved in the database.
          </p>
        </div>

        <div className="student-grid">
          <div className="student-panel">
            <h3>Ask your learning question</h3>
            <p>
              Need help with a project, a concept, or career planning? Write your question here and we will save it for future learners.
            </p>
            <form className="student-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Name *</label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Ayesha"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  id="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  type="email"
                  placeholder="e.g. ayesha@example.com"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="topic">Topic *</label>
                <select id="topic" name="topic" value={form.topic} onChange={handleChange}>
                  {faqTags.map((tag) => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="question">Your Question *</label>
                <textarea
                  id="question"
                  name="question"
                  value={form.question}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Type your question here..."
                  required
                />
              </div>

              {status.message && (
                <div className={`form-status ${status.type}`}>{status.message}</div>
              )}

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? "Submitting..." : "Submit Question"}
              </button>
            </form>
          </div>

          <div className="student-panel student-answers">
            <div className="section-header admin-header">
              <h3>Saved questions and answers</h3>
              <button className="btn btn-secondary" onClick={handleAdminToggle}>
                {adminMode ? "Exit Admin Mode" : "Admin: Answer Questions"}
              </button>
            </div>
            <p>Every question is stored in the database. Use admin mode on this page to verify your admin email, answer questions, and invite other admins.</p>
            {adminMode && (
              <div className="admin-tools">
                {adminVerified ? (
                  <div className="admin-verify-box">
                    <p className="admin-status">Verified admin: {adminEmail}</p>
                    <div className="form-group">
                      <label htmlFor="newAdminEmail">Invite a new admin</label>
                      <input
                        id="newAdminEmail"
                        name="newAdminEmail"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="Enter new admin email"
                      />
                    </div>
                    <button className="btn btn-primary" type="button" onClick={handleInviteAdmin}>
                      Invite Admin
                    </button>
                  </div>
                ) : (
                  <div className="admin-verify-box">
                    <div className="form-group">
                      <label htmlFor="adminEmail">Admin email to verify</label>
                      <input
                        id="adminEmail"
                        name="adminEmail"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="your admin email"
                      />
                    </div>
                    <button className="btn btn-primary" type="button" onClick={handleVerifyAdmin}>
                      {hasAdmins ? "Verify Admin" : "Register as First Admin"}
                    </button>
                    {hasAdmins === false && (
                      <p className="admin-note">No admins exist yet. Your email will be registered as the first admin.</p>
                    )}
                  </div>
                )}
              </div>
            )}
            {questions.length === 0 ? (
              <div className="empty-state">
                <span>📭</span>
                <p>No questions yet. Be the first to ask.</p>
              </div>
            ) : (
              <div className="question-list">
                {questions.map((item) => (
                  <article key={item.id} className="question-card">
                    <div className="question-meta">
                      <span className="question-topic">{item.topic}</span>
                      <span className="question-author">{item.name}</span>
                    </div>
                    <p className="question-text">{item.question}</p>
                    <div className="question-answer">
                      <strong>Answer:</strong>
                      <p>{item.answer || "Not answered yet. Please switch to admin mode to add one."}</p>
                    </div>
                    {adminMode && adminVerified && (
                      <div className="admin-actions">
                        {answering === item.id ? (
                          <>
                            <textarea
                              className="answer-input"
                              value={answerText}
                              onChange={(e) => setAnswerText(e.target.value)}
                              rows={4}
                              placeholder="Type your answer here..."
                            />
                            <div className="admin-action-buttons">
                              <button
                                className="btn btn-primary"
                                type="button"
                                onClick={() => handleAnswerSubmit(item.id)}
                              >
                                Save Answer
                              </button>
                              <button
                                className="btn btn-secondary"
                                type="button"
                                onClick={() => {
                                  setAnswering(null);
                                  setAnswerText("");
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          </>
                        ) : (
                          <button
                            className="btn btn-secondary"
                            type="button"
                            onClick={() => {
                              setAnswering(item.id);
                              setAnswerText(item.answer || "");
                            }}
                          >
                            {item.answer ? "Edit Answer" : "Add Answer"}
                          </button>
                        )}
                      </div>
                    )}
                    {adminMode && !adminVerified && (
                      <div className="admin-note">
                        <p>Please verify your admin email to add or edit answers.</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
