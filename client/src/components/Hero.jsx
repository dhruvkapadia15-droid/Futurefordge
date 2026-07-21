export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-bg">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className="hero-content">
        <div className="hero-badge">Industry Intelligence & Student Learning Hub</div>
        <h1>
          Forge Your Industry&apos;s
          <br />
          <span className="gradient-text">Future Today</span>
        </h1>
        <p className="hero-subtitle">
          Discover real case studies from manufacturing, technology, healthcare,
          energy, finance, and retail — designed so students can learn practical
          lessons and build career-ready skills.
        </p>
        <div className="hero-actions">
          <a href="/learn" className="btn btn-primary">
            Learn & Share
          </a>
          <a href="#industries" className="btn btn-secondary">
            View Global Trends
          </a>
        </div>
        <div className="hero-trust">
          <span>Trusted by students, innovators, and industry leaders</span>
          <div className="trust-logos">
            <span>🏭</span>
            <span>💻</span>
            <span>🏥</span>
            <span>⚡</span>
            <span>🏦</span>
            <span>🛒</span>
          </div>
        </div>
      </div>
    </section>
  );
}
