import { STEPS } from '../data/howItWorks';
import QuickTips from './QuickTips';

export default function HowItWorks() {
  return (
    <section className="how-it-works">
      <div className="section-inner">
        <h2
          style={{
            fontSize: '2.5rem',
            color: 'var(--primary)',
            marginBottom: '20px',
            fontFamily: 'var(--heading-font)',
          }}
        >
          <i className="fas fa-lightbulb" style={{ color: 'var(--accent)', marginRight: '12px' }}></i>
          How SichrPlace Works
        </h2>
        <p
          style={{
            fontSize: '1.2rem',
            color: 'var(--text)',
            marginBottom: '60px',
            maxWidth: '600px',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          Finding your perfect apartment is simple with our streamlined process
        </p>

        <div className="steps-grid">
          {STEPS.map((step) => (
            <div
              key={step.id}
              className="step-card"
              style={{ borderTop: `4px solid ${step.borderColor}` }}
            >
              <div
                className="step-number-badge"
                style={{ background: step.numberBg }}
              >
                {step.stepNumber}
              </div>
              <div
                className="step-icon-wrap"
                style={{ backgroundImage: step.iconGradient }}
              >
                <i className={step.iconClass}></i>
              </div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
              <a
                href={step.ctaHref}
                className="step-cta-link"
                style={{ color: step.ctaColor, borderColor: step.ctaColor }}
              >
                <i className="fas fa-arrow-right"></i> {step.ctaText}
              </a>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '28px' }}>
          <a
            href="instruction-guide.html"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: '2px solid var(--primary)',
              textDecoration: 'none',
              color: 'var(--primary)',
              fontWeight: 600,
            }}
          >
            See full end-to-end guide
          </a>
        </div>

        <QuickTips />

        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <h3
            style={{
              color: 'var(--primary)',
              fontSize: '1.6rem',
              marginBottom: '20px',
              fontFamily: 'var(--heading-font)',
            }}
          >
            Ready to Find Your Perfect Apartment?
          </h3>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <a
              href="apartments-listing.html"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'var(--primary)',
                color: 'white',
                padding: '15px 30px',
                borderRadius: '10px',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '1.1rem',
                boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)',
              }}
            >
              <i className="fas fa-home"></i> Browse Apartments
            </a>
            <a
              href="create-account.html"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'transparent',
                color: 'var(--primary)',
                padding: '15px 30px',
                border: '2px solid var(--primary)',
                borderRadius: '10px',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '1.1rem',
              }}
            >
              <i className="fas fa-user-plus"></i> Create Account
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
