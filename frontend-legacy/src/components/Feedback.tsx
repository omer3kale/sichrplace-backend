const GOOGLE_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSd11S_WSXvhxQgUlksFdZfvErbBZgaiKA484lsp9-sYIYK_IA/viewform';
const GOOGLE_FORM_EMBED_URL = GOOGLE_FORM_URL + '?embedded=true';

export default function Feedback() {
  return (
    <section className="feedback-section">
      <div className="feedback-container">
        <div className="feedback-header">
          <div className="feedback-icon">
            <i className="fas fa-comments"></i>
          </div>
          <h2
            style={{
              fontFamily: 'var(--heading-font)',
              color: 'var(--primary)',
              fontSize: '2rem',
              fontWeight: 700,
              marginBottom: '12px',
            }}
          >
            Share Your Experience
          </h2>
          <p
            style={{
              color: 'var(--muted)',
              fontSize: '1.1rem',
              lineHeight: 1.6,
              maxWidth: '600px',
              margin: '0 auto',
            }}
          >
            Help us improve SichrPlace by sharing your feedback. Your insights help us
            create a better platform for everyone in the community.
          </p>
        </div>

        <div className="feedback-form-container">
          <div style={{ marginBottom: '24px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  background: 'var(--primary)',
                  borderRadius: '50%',
                }}
              ></div>
              <span
                style={{
                  color: 'var(--primary)',
                  fontWeight: 600,
                  fontFamily: 'var(--heading-font)',
                }}
              >
                Quick Feedback Form
              </span>
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  background: 'var(--accent)',
                  borderRadius: '50%',
                }}
              ></div>
            </div>
            <p style={{ color: 'var(--text)', fontSize: '0.95rem' }}>
              Share your thoughts about our platform, features, and overall experience
            </p>
          </div>

          <div style={{ marginBottom: '32px' }}>
            <a
              href={GOOGLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="feedback-button"
            >
              <i className="fas fa-external-link-alt" style={{ fontSize: '16px' }}></i>
              <span>Open Feedback Form</span>
            </a>
          </div>

          <iframe
            src={GOOGLE_FORM_EMBED_URL}
            width="100%"
            height="600"
            frameBorder={0}
            marginHeight={0}
            marginWidth={0}
            style={{
              borderRadius: '12px',
              background: '#ffffff',
              display: 'block',
            }}
            title="SichrPlace User Feedback Form"
          >
            Loading...
          </iframe>
        </div>

        <div style={{ marginTop: '32px' }}>
          <p style={{ color: 'var(--text)', fontSize: '0.95rem', marginBottom: '16px' }}>
            <strong>Have a specific issue or suggestion?</strong>{' '}
            <a
              href="customer-service.html"
              style={{
                color: 'var(--primary)',
                textDecoration: 'none',
                fontWeight: 600,
                borderBottom: '2px solid var(--accent)',
              }}
            >
              Contact our support team
            </a>
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px',
              marginTop: '20px',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '2px',
                background: 'linear-gradient(90deg,transparent,var(--accent),transparent)',
              }}
            ></div>
            <span style={{ color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 500 }}>
              Thank you for helping us grow!
            </span>
            <div
              style={{
                width: '32px',
                height: '2px',
                background: 'linear-gradient(90deg,transparent,var(--accent),transparent)',
              }}
            ></div>
          </div>
        </div>
      </div>
    </section>
  );
}
