export default function Trends({ trends }) {
  if (!trends?.length) return null;

  return (
    <section id="trends" className="trends-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Global Trends</span>
          <h2>Macro Forces Shaping Every Industry</h2>
          <p>
            These cross-industry trends will define the competitive landscape through 2035.
          </p>
        </div>

        <div className="trends-grid">
          {trends.map((trend, index) => (
            <div key={trend.title} className="trend-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="trend-growth">{trend.growth}</div>
              <h3>{trend.title}</h3>
              <p>{trend.description}</p>
              <div className="trend-bar">
                <div className="trend-fill" style={{ width: trend.growth }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
