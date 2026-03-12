import { Link } from 'react-router-dom';
import { FOOTER_LINKS, FOOTER_SOCIAL_LINKS } from '../data/footerLinks';

export default function Footer() {
  return (
    <>
      {/* Social CTA bar immediately above the footer */}
      <div className="social-cta-bar" style={{ marginTop: '40px' }}>
        <span>
          <strong>Are you a landlord?</strong>{' '}
          <a
            href="apartments-listing.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#2563eb', textDecoration: 'underline' }}
          >
            List your apartment with us and reach verified tenants!
          </a>
          <br />
          <strong>Students &amp; Young Professionals:</strong> Follow us for apartment
          tips, stories, and offers!
        </span>
        <div className="social-icons">
          <a
            href="https://www.facebook.com/sichrplace"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            <i className="fab fa-facebook"></i>
          </a>
          <a
            href="https://www.instagram.com/sichrplace"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <i className="fab fa-instagram"></i>
          </a>
          <a
            href="https://www.tiktok.com/@sichrplace"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
          >
            <i className="fab fa-tiktok"></i>
          </a>
        </div>
      </div>

      <footer>
        <div className="footer-links">
          {FOOTER_LINKS.map((link) =>
            link.href.startsWith('/') ? (
              <Link key={link.href} to={link.href} className="footer-link">
                {link.label}
              </Link>
            ) : (
              <a key={link.href} href={link.href} className="footer-link">
                {link.label}
              </a>
            )
          )}
        </div>

        <div className="footer-social">
          {FOOTER_SOCIAL_LINKS.map((social) => (
            <a
              key={social.href}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className="footer-social-link"
            >
              <i className={social.iconClass}></i>
            </a>
          ))}
        </div>

        <div className="footer-brand" style={{ textAlign: 'center', margin: '20px 0' }}>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
            Your Trusted Rental Platform
          </div>
        </div>

        <div className="footer-bottom">
          <p style={{ marginTop: '16px' }}>
            &copy; 2025 SichrPlace. All rights reserved.
            <br />
            Created by{' '}
            <a
              href="https://www.linkedin.com/in/z%C3%A9t%C3%A9ny-dobos/?originalSubdomain=hu"
              style={{ color: '#40E0D0' }}
              rel="noopener noreferrer"
              target="_blank"
            >
              Zeteny Dobos
            </a>{' '}
            and{' '}
            <a
              href="https://www.linkedin.com/in/%C3%B6mer-%C3%BC%C3%A7kale-482787202/"
              style={{ color: '#40E0D0' }}
              rel="noopener noreferrer"
              target="_blank"
            >
              Omer Uckale
            </a>
            .
          </p>
        </div>
      </footer>
    </>
  );
}
