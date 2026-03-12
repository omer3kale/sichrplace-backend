import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';

interface FormState {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

export default function CustomerServiceLayout() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<FormState>>({});

  function validate(): boolean {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.email.trim()) {
      e.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Enter a valid email address.';
    }
    if (!form.subject) e.subject = 'Please select a topic.';
    if (!form.message.trim()) e.message = 'Message is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
  }

  function handleChange(field: keyof FormState, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  }

  return (
    <div className="cs-page">
      <div className="cs-container">
        <Link to="/" className="cs-back-link">
          <i className="fas fa-arrow-left" aria-hidden="true" /> Back to Home
        </Link>

        {/* Hero */}
        <div className="cs-hero">
          <h1 className="cs-hero-title">Customer Service</h1>
          <p className="cs-hero-subtitle">
            We are here to help you with any questions about finding or listing apartments
            on SichrPlace. Our dedicated support team is ready to assist renters and
            landlords alike.
          </p>
        </div>

        {/* Contact options */}
        <section className="cs-section">
          <h2 className="cs-section-title">Contact Us</h2>
          <div className="cs-cards">
            <div className="cs-card">
              <i className="fas fa-envelope cs-card-icon" aria-hidden="true" />
              <h3 className="cs-card-title">Email Support</h3>
              <p className="cs-card-body">
                Get help with your account, listings, or general inquiries.
              </p>
              <a href="mailto:sichrplace@gmail.com" className="cs-card-link">
                sichrplace@gmail.com
              </a>
            </div>
            <div className="cs-card">
              <i className="fas fa-phone cs-card-icon" aria-hidden="true" />
              <h3 className="cs-card-title">Phone Support</h3>
              <p className="cs-card-body">
                Speak directly with our customer service team during business hours.
              </p>
              <a href="tel:+491234567890" className="cs-card-link">
                +49 123 456 7890
              </a>
            </div>
            <div className="cs-card">
              <i className="fas fa-video cs-card-icon" aria-hidden="true" />
              <h3 className="cs-card-title">Video Viewing Service</h3>
              <p className="cs-card-body">
                Professional property viewing service with HD video recordings.
              </p>
              <a href="viewing-request.html" className="cs-card-link">
                Request a Viewing
              </a>
            </div>
          </div>
        </section>

        {/* Support hours */}
        <section className="cs-section">
          <h2 className="cs-section-title">Support Hours</h2>
          <div className="cs-hours">
            <div className="cs-hours-grid">
              <div className="cs-hours-col">
                <div className="cs-hours-item">
                  <span className="cs-hours-day">Monday – Friday</span>
                  <span className="cs-hours-time">9:00 AM – 6:00 PM</span>
                </div>
                <div className="cs-hours-item">
                  <span className="cs-hours-day">Saturday</span>
                  <span className="cs-hours-time">10:00 AM – 4:00 PM</span>
                </div>
                <div className="cs-hours-item">
                  <span className="cs-hours-day">Sunday</span>
                  <span className="cs-hours-time">Closed</span>
                </div>
              </div>
              <div className="cs-hours-col">
                <div className="cs-hours-item">
                  <span className="cs-hours-day">Email Response</span>
                  <span className="cs-hours-time">Within 24 hours</span>
                </div>
                <div className="cs-hours-item">
                  <span className="cs-hours-day">Phone Support</span>
                  <span className="cs-hours-time">Immediate</span>
                </div>
                <div className="cs-hours-item">
                  <span className="cs-hours-day">Emergency</span>
                  <span className="cs-hours-time">24/7 via email</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Support form */}
        <section className="cs-section">
          <h2 className="cs-section-title">Send Us a Message</h2>
          <div className="cs-form-card">
            {submitted ? (
              <div className="cs-form-success">
                <i className="fas fa-check-circle cs-form-success-icon" aria-hidden="true" />
                <h3 className="cs-form-success-title">Message Received</h3>
                <p className="cs-form-success-body">
                  Thank you for reaching out. We will get back to you within 24 hours at
                  the email address you provided.
                </p>
                <button
                  className="cs-form-btn cs-form-btn--outline"
                  onClick={() => {
                    setSubmitted(false);
                    setForm(EMPTY_FORM);
                  }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form className="cs-form" onSubmit={handleSubmit} noValidate>
                <div className="cs-form-row cs-form-row--2col">
                  <div className="cs-form-group">
                    <label className="cs-form-label" htmlFor="cs-name">
                      Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="cs-name"
                      className={`cs-form-input${errors.name ? ' cs-form-input--error' : ''}`}
                      type="text"
                      value={form.name}
                      onChange={e => handleChange('name', e.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                    />
                    {errors.name && <span className="cs-form-error">{errors.name}</span>}
                  </div>
                  <div className="cs-form-group">
                    <label className="cs-form-label" htmlFor="cs-email">
                      Email <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="cs-email"
                      className={`cs-form-input${errors.email ? ' cs-form-input--error' : ''}`}
                      type="email"
                      value={form.email}
                      onChange={e => handleChange('email', e.target.value)}
                      placeholder="your@email.com"
                      autoComplete="email"
                    />
                    {errors.email && <span className="cs-form-error">{errors.email}</span>}
                  </div>
                </div>

                <div className="cs-form-row cs-form-row--2col">
                  <div className="cs-form-group">
                    <label className="cs-form-label" htmlFor="cs-phone">
                      Phone (optional)
                    </label>
                    <input
                      id="cs-phone"
                      className="cs-form-input"
                      type="tel"
                      value={form.phone}
                      onChange={e => handleChange('phone', e.target.value)}
                      placeholder="+49 123 456 7890"
                      autoComplete="tel"
                    />
                  </div>
                  <div className="cs-form-group">
                    <label className="cs-form-label" htmlFor="cs-subject">
                      Topic <span aria-hidden="true">*</span>
                    </label>
                    <select
                      id="cs-subject"
                      className={`cs-form-select${errors.subject ? ' cs-form-input--error' : ''}`}
                      value={form.subject}
                      onChange={e => handleChange('subject', e.target.value)}
                    >
                      <option value="">Select a topic</option>
                      <option value="account">Account Issues</option>
                      <option value="listing">Apartment Listing</option>
                      <option value="viewing">Viewing Request</option>
                      <option value="payment">Payment Issues</option>
                      <option value="technical">Technical Support</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.subject && <span className="cs-form-error">{errors.subject}</span>}
                  </div>
                </div>

                <div className="cs-form-group">
                  <label className="cs-form-label" htmlFor="cs-message">
                    Message <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="cs-message"
                    className={`cs-form-textarea${errors.message ? ' cs-form-input--error' : ''}`}
                    value={form.message}
                    onChange={e => handleChange('message', e.target.value)}
                    placeholder="Please describe your question or issue in detail..."
                    rows={5}
                  />
                  {errors.message && <span className="cs-form-error">{errors.message}</span>}
                </div>

                <button type="submit" className="cs-form-btn">
                  <i className="fas fa-paper-plane" aria-hidden="true" /> Send Message
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Helpful resources */}
        <section className="cs-section">
          <h2 className="cs-section-title">Helpful Resources</h2>
          <div className="cs-links-grid">
            <Link to="/faq" className="cs-link-item">
              <i className="fas fa-question-circle cs-link-icon" aria-hidden="true" />
              <span className="cs-link-label">FAQ</span>
              <span className="cs-link-desc">Browse common questions and answers</span>
            </Link>
            <Link to="/terms-of-service" className="cs-link-item">
              <i className="fas fa-file-contract cs-link-icon" aria-hidden="true" />
              <span className="cs-link-label">Terms of Service</span>
              <span className="cs-link-desc">Read the SichrPlace platform terms</span>
            </Link>
            <Link to="/about" className="cs-link-item">
              <i className="fas fa-info-circle cs-link-icon" aria-hidden="true" />
              <span className="cs-link-label">About SichrPlace</span>
              <span className="cs-link-desc">Learn about our mission and team</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
