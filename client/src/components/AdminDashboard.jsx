import { useEffect, useState } from "react";
import { apiFetch } from "../config/api";
import { useAuth } from "../context/useAuth";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [answering, setAnswering] = useState(null);
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState("");

  const fetchQuestions = async () => {
    const res = await apiFetch("/api/questions");
    if (res.ok) setQuestions(await res.json());
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const submitAnswer = async (questionId) => {
    if (!answer.trim()) return;

    const res = await apiFetch(`/api/questions/${questionId}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: answer.trim() }),
    });

    if (res.ok) {
      setStatus("Answer saved successfully.");
      setAnswering(null);
      setAnswer("");
      fetchQuestions();
    } else {
      const data = await res.json();
      setStatus(data.error || "Could not save answer.");
    }
  };

  return (
    <section className="admin-dashboard-section">
      <div className="container">
        <div className="admin-dashboard-header">
          <span className="section-tag">Admin Dashboard</span>
          <h2>Manage Learning Questions</h2>
          <p>Signed in as {user?.email}</p>
          {status && <div className="form-status success">{status}</div>}
        </div>

        <div className="dashboard-grid">
          {questions.map((question) => (
            <article className="dashboard-card" key={question.id}>
              <div className="dashboard-card-header">
                <span>{question.topic}</span>
                <small>by {question.name}</small>
              </div>
              <h3>{question.question}</h3>
              <p>{question.answer || "Not answered yet."}</p>

              {answering === question.id ? (
                <div className="student-form">
                  <textarea
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    placeholder="Write the answer"
                  />
                  <div className="admin-action-buttons">
                    <button className="btn btn-primary" type="button" onClick={() => submitAnswer(question.id)}>
                      Save Answer
                    </button>
                    <button className="btn btn-secondary" type="button" onClick={() => setAnswering(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => {
                    setAnswering(question.id);
                    setAnswer(question.answer || "");
                  }}
                >
                  {question.answer ? "Edit Answer" : "Answer Question"}
                </button>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
