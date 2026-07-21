import { useState } from "react";

export default function Industries({ industries }) {
  const [active, setActive] = useState(industries[0]?.id || null);
  const selected = industries.find((i) => i.id === active) || industries[0];

  if (!industries?.length) return null;

  return (
    <section id="industries" className="industries-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Industries</span>
          <h2>Future Challenges by Sector</h2>
          <p>
            Select an industry to explore its upcoming challenges, severity levels,
            and proven solutions for the next decade.
          </p>
        </div>

        <div className="industry-tabs">
          {industries.map((industry) => (
            <button
              key={industry.id}
              className={`industry-tab ${active === industry.id ? "active" : ""}`}
              onClick={() => setActive(industry.id)}
              style={{ "--accent": industry.color }}
            >
              <span className="tab-icon">{industry.icon}</span>
              <span>{industry.name}</span>
            </button>
          ))}
        </div>

        {selected && (
          <div className="industry-detail" style={{ "--accent": selected.color }}>
            <div className="detail-header">
              <div className="detail-title">
                <span className="detail-icon">{selected.icon}</span>
                <div>
                  <h3>{selected.name}</h3>
                  <p className="detail-tagline">{selected.tagline}</p>
                </div>
              </div>
              <p className="detail-desc">{selected.description}</p>
            </div>

            <div className="detail-grid">
              <div className="challenges-col">
                <h4>Upcoming Challenges</h4>
                <div className="challenge-list">
                  {selected.challenges.map((challenge) => (
                    <div key={challenge.title} className="challenge-card">
                      <div className="challenge-top">
                        <h5>{challenge.title}</h5>
                        <span className={`severity ${challenge.severity}`}>
                          {challenge.severity}
                        </span>
                      </div>
                      <span className="challenge-year">{challenge.year}</span>
                      <p>{challenge.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="solutions-col">
                <h4>Recommended Actions</h4>
                <ul className="solutions-list">
                  {selected.solutions.map((solution) => (
                    <li key={solution}>
                      <span className="check">✓</span>
                      {solution}
                    </li>
                  ))}
                </ul>
                <div className="insight-box">
                  <span className="insight-icon">💡</span>
                  <p>
                    Start preparing now. Industries that act 2-3 years early on
                    these challenges gain a <strong>40% competitive advantage</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
