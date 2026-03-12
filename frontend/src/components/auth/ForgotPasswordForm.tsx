import { useState, type FormEvent } from 'react';
import * as authService from '../../services/authService';
import { Link } from 'react-router-dom';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await authService.forgotPassword(email.trim());
    } catch {
      // Always show success to prevent email enumeration.
      // Network errors are silently swallowed here.
    } finally {
      setSubmittedEmail(email.trim());
      setSubmitted(true);
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setSubmitting(true);
    try {
      await authService.forgotPassword(submittedEmail);
    } catch {
      // Silently ignore — same email-enumeration protection.
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="forgot-success">
        <i className="fas fa-check-circle forgot-success-icon" aria-hidden="true" />
        <h3 className="forgot-success-title">Reset Link Sent!</h3>
        <p className="forgot-success-body">
          We&apos;ve sent a password reset link to{' '}
          <strong className="forgot-success-email">{submittedEmail}</strong>
        </p>

        <div className="forgot-info-box">
          <div className="forgot-info-box-inner">
            <i className="fas fa-info-circle forgot-info-icon" aria-hidden="true" />
            <div className="forgot-info-text">
              <p><strong>Didn&apos;t receive the email?</strong></p>
              <ul className="forgot-info-list">
                <li>Check your spam/junk folder</li>
                <li>The link expires in 1 hour</li>
                <li>Make sure the email address is correct</li>
              </ul>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn forgot-resend-btn"
          onClick={handleResend}
          disabled={submitting}
        >
          {submitting && <span className="spinner" aria-hidden="true" />}
          <span>{submitting ? 'Sending...' : 'Send Another Link'}</span>
        </button>

        <div className="forgot-back-link">
          <p>
            Remember your password?{' '}
            <Link to="/login">Sign in here</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="forgot-email">Email Address</label>
          <div className="forgot-input-wrap">
            <i className="fas fa-envelope forgot-input-icon" aria-hidden="true" />
            <input
              id="forgot-email"
              type="email"
              name="email"
              className="form-control forgot-input-padded"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              disabled={submitting}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn"
          disabled={submitting || !email.trim()}
        >
          {submitting && <span className="spinner" aria-hidden="true" />}
          <span>{submitting ? 'Sending...' : 'Send Reset Link'}</span>
        </button>
      </form>

      <div className="forgot-back-link">
        <p>
          Remember your password?{' '}
          <Link to="/login">Sign in here</Link>
        </p>
      </div>
    </>
  );
}
