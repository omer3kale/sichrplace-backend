import { Link } from 'react-router-dom';

export default function AboutLayout() {
  return (
    <div className="about-page">
      <div className="about-container">

        <Link to="/" className="about-back-link">
          <i className="fas fa-arrow-left" aria-hidden="true" />
          Back to Home
        </Link>

        {/* Hero */}
        <div className="about-hero">
          <h1 className="about-hero-title">About SichrPlace</h1>
          <p className="about-hero-subtitle">
            Safe, transparent, and reliable housing for students and young professionals in Germany.
          </p>
        </div>

        {/* Mission */}
        <section className="about-section">
          <h2 className="about-section-title">Our Mission</h2>
          <div className="about-section-body">
            <p>
              SichrPlace is Germany's apartment search platform dedicated to providing safe and
              transparent housing solutions. We bridge the gap between trustworthy landlords and
              quality tenants through technology and personalized service.
            </p>
            <p>
              Our vision is to revolutionize the rental market by creating a trusted ecosystem where
              students can find their perfect home with confidence, and landlords can connect with
              reliable tenants effortlessly.
            </p>
          </div>
        </section>

        {/* Why SichrPlace */}
        <section className="about-section">
          <h2 className="about-section-title">Why Choose SichrPlace</h2>
          <div className="about-cards">
            <div className="about-card">
              <i className="fas fa-shield-check about-card-icon" aria-hidden="true" />
              <h3 className="about-card-title">Verified Listings</h3>
              <p className="about-card-body">
                Every apartment is personally verified by our team before it appears on the platform.
              </p>
            </div>
            <div className="about-card">
              <i className="fas fa-lock about-card-icon" aria-hidden="true" />
              <h3 className="about-card-title">Secure Payments</h3>
              <p className="about-card-body">
                Safe and transparent financial transactions managed entirely by the platform.
              </p>
            </div>
            <div className="about-card">
              <i className="fas fa-sliders-h about-card-icon" aria-hidden="true" />
              <h3 className="about-card-title">Smart Matching</h3>
              <p className="about-card-body">
                Our matching system connects renters with apartments that fit their criteria and budget.
              </p>
            </div>
            <div className="about-card">
              <i className="fas fa-video about-card-icon" aria-hidden="true" />
              <h3 className="about-card-title">Video Viewings</h3>
              <p className="about-card-body">
                Professional video tours conducted by our account managers — no travel required.
              </p>
            </div>
            <div className="about-card">
              <i className="fas fa-file-signature about-card-icon" aria-hidden="true" />
              <h3 className="about-card-title">Digital Contracts</h3>
              <p className="about-card-body">
                Streamlined online contract signing that keeps everything in one place.
              </p>
            </div>
            <div className="about-card">
              <i className="fas fa-headset about-card-icon" aria-hidden="true" />
              <h3 className="about-card-title">Dedicated Support</h3>
              <p className="about-card-body">
                Our customer service team is available to help throughout the entire rental process.
              </p>
            </div>
          </div>
        </section>

        {/* Coverage */}
        <section className="about-section">
          <h2 className="about-section-title">Coverage</h2>
          <div className="about-section-body">
            <p>
              Currently operating in major German cities including Cologne, Düsseldorf, and Aachen,
              with expansion to more locations based on demand.
            </p>
          </div>
        </section>

        {/* Partnership */}
        <section className="about-section">
          <h2 className="about-section-title">Partnerships</h2>
          <div className="about-section-body">
            <p>
              We aim to work with universities, student organizations, and landlord support
              associations to provide exclusive housing opportunities for students, exchange
              participants, and high-quality tenant access for landlords.
            </p>
          </div>
        </section>

        {/* Team */}
        <section className="about-section">
          <h2 className="about-section-title">Our Team</h2>
          <div className="about-team">
            <div className="about-team-card">
              <div className="about-team-avatar">
                <i className="fas fa-user" aria-hidden="true" />
              </div>
              <h3 className="about-team-name">Ömer Üçkale</h3>
              <p className="about-team-role">Co-Founder &amp; CTO</p>
              <p className="about-team-bio">
                Expert in platform development and user experience design.
              </p>
            </div>
            <div className="about-team-card">
              <div className="about-team-avatar">
                <i className="fas fa-user" aria-hidden="true" />
              </div>
              <h3 className="about-team-name">Zétény Dobos</h3>
              <p className="about-team-role">Co-Founder &amp; CEO</p>
              <p className="about-team-bio">
                Specialized in business development and customer relations.
              </p>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="about-section">
          <h2 className="about-section-title">Contact Us</h2>
          <div className="about-section-body">
            <p>
              Have questions? Reach out through our{' '}
              <a href="customer-service.html">Customer Service</a> page or check our{' '}
              <Link to="/faq">FAQ</Link> for quick answers.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
