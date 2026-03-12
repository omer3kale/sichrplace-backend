import { useState, useEffect, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as authService from '../../services/authService';
import { AuthError, type AuthErrorCode } from '../../services/authErrors';

type VerifyStatus = 'loading' | 'success' | 'error' | 'resend-success';

export default function VerifyEmailLayout() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [status, setStatus] = useState<VerifyStatus>(token ? 'loading' : 'error');
  const [errorCode, setErrorCode] = useState<AuthErrorCode | null>(null);
  const [resendEmail, setResendEmail] = useState('');
  const [resendSubmitting, setResendSubmitting] = useState(false);
  const [resendError, setResendError] = useState<string | null>(null);

  // Auto-verify token on mount if present.
  useEffect(() => {
    if (!token) return; // already in error state

    let cancelled = false;
    authService.verifyEmail(token)
      .then(() => { if (!cancelled) setStatus('success'); })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof AuthError) setErrorCode(err.code);
        setStatus('error');
      });

    return () => { cancelled = true; };
  }, [token]);

  async function handleResend(e: FormEvent) {
    e.preventDefault();
    setResendError(null);
    setResendSubmitting(true);
    try {
      await authService.resendVerification(resendEmail);
      setStatus('resend-success');
    } catch (err) {
      if (err instanceof AuthError && err.code === 'RATE_LIMITED') {
        setResendError('Too many attempts. Please wait a moment before trying again.');
      } else {
        setResendError('Something went wrong. Please try again.');
      }
    } finally {
      setResendSubmitting(false);
    }
  }

  // ── Loading state ──────────────────────────────────────────────────────────
  if (status === 'loading') {
    return (
      <div className="login-container">
        <div className="verify-wrap">
          <div className="verify-card">
            <div className="verify-icon-header">
              <i className="fas fa-envelope-open-text verify-icon verify-icon--bounce" aria-hidden="true" />
              <h1 className="verify-title">Verify Your Email</h1>
              <p className="verify-subtitle">Confirm your email address to activate your account.</p>
            </div>
            <div className="verify-status-loading" aria-live="polite">
              <i className="fas fa-spinner fa-spin verify-spinner" aria-hidden="true" />
              <p>Verifying your email…</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Success state ──────────────────────────────────────────────────────────
  if (status === 'success') {
    return (
      <div className="login-container">
        <div className="verify-wrap">
          <div className="verify-card">
            <div className="verify-icon-header">
              <i className="fas fa-check-circle verify-icon verify-icon--success verify-icon--pulse" aria-hidden="true" />
              <h1 className="verify-title">Email Verified!</h1>
              <p className="verify-subtitle">Confirm your email address to activate your account.</p>
            </div>
            <div className="verify-status-success">
              <p>Your email has been successfully confirmed. You can now sign in.</p>
              <Link to="/login" className="btn auth-primary-btn verify-cta-btn">
                Go to Login
              </Link>
            </div>
          </div>

          <div className="verify-help-card">
            <h3 className="verify-help-title">Need Help?</h3>
            <div className="verify-help-list">
              <div className="verify-help-row">
                <i className="fas fa-headset verify-help-icon" aria-hidden="true" />
                <div className="verify-help-text">
                  <strong>Need assistance?</strong>
                  <p>
                    Visit our <Link to="/customer-service">Customer Service</Link> page
                    or email <a href="mailto:support@sichrplace.com">support@sichrplace.com</a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Resend-success state ───────────────────────────────────────────────────
  if (status === 'resend-success') {
    return (
      <div className="login-container">
        <div className="verify-wrap">
          <div className="verify-card">
            <div className="verify-icon-header">
              <i className="fas fa-paper-plane verify-icon" aria-hidden="true" />
              <h1 className="verify-title">Check Your Inbox</h1>
              <p className="verify-subtitle">A new verification link is on its way.</p>
            </div>
            <div className="verify-alert verify-alert--success" role="status">
              <i className="fas fa-check-circle" aria-hidden="true" />
              <span>
                If an account exists with this email, a new verification link has been sent.
                Please check your inbox (and spam folder).
              </span>
            </div>
            <Link to="/login" className="btn auth-primary-btn verify-cta-btn">
              Back to Sign In
            </Link>
          </div>

          <div className="verify-help-card">
            <h3 className="verify-help-title">Need Help?</h3>
            <div className="verify-help-list">
              <div className="verify-help-row">
                <i className="fas fa-headset verify-help-icon" aria-hidden="true" />
                <div className="verify-help-text">
                  <strong>Need assistance?</strong>
                  <p>
                    Visit our <Link to="/customer-service">Customer Service</Link> page
                    or email <a href="mailto:support@sichrplace.com">support@sichrplace.com</a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Error state (token invalid / expired / missing) ────────────────────────
  const isMissingToken = !token;
  // Use errorCode for precise internal differentiation; show safe generic messages externally.
  const errorMessage = errorCode === 'TOKEN_EXPIRED'
    ? 'This verification link has expired.'
    : errorCode === 'INVALID_TOKEN'
    ? 'This verification link is invalid or has already been used.'
    : isMissingToken
    ? 'Missing verification link. Please use the link sent to your email.'
    : 'This verification link is invalid or has expired.';

  return (
    <div className="login-container">
      <div className="verify-wrap">
        <div className="verify-card">
          <div className="verify-icon-header">
            <i className="fas fa-exclamation-triangle verify-icon verify-icon--error" aria-hidden="true" />
            <h1 className="verify-title">Verify Your Email</h1>
            <p className="verify-subtitle">Confirm your email address to activate your account.</p>
          </div>

          <div className="verify-status-error">
            <p>{errorMessage}</p>
            {!isMissingToken && (
              <p className="verify-error-hint">Request a new verification email below.</p>
            )}
          </div>

          {resendError && (
            <div className="verify-alert verify-alert--error" role="alert">
              <i className="fas fa-exclamation-circle" aria-hidden="true" />
              <span>{resendError}</span>
            </div>
          )}

          <form className="verify-resend-form" onSubmit={handleResend} noValidate>
            <div className="verify-input-group">
              <label htmlFor="verify-resend-email" className="form-label">
                Email Address
              </label>
              <input
                id="verify-resend-email"
                type="email"
                className="form-control verify-resend-input"
                placeholder="Enter your email address"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                autoComplete="email"
                required
                disabled={resendSubmitting}
              />
            </div>
            <button
              type="submit"
              className="btn auth-primary-btn verify-resend-button"
              disabled={resendSubmitting || !resendEmail.trim()}
            >
              {resendSubmitting
                ? <><i className="fas fa-spinner fa-spin" aria-hidden="true" /> Sending…</>
                : 'Send me a new link'
              }
            </button>
          </form>
        </div>

        <div className="verify-help-card">
          <h3 className="verify-help-title">Need Help?</h3>
          <div className="verify-help-list">
            <div className="verify-help-row">
              <i className="fas fa-headset verify-help-icon" aria-hidden="true" />
              <div className="verify-help-text">
                <strong>Need assistance?</strong>
                <p>
                  Visit our <Link to="/customer-service">Customer Service</Link> page
                  or email <a href="mailto:support@sichrplace.com">support@sichrplace.com</a>
                </p>
              </div>
            </div>
            <div className="verify-help-row">
              <i className="fas fa-clock verify-help-icon" aria-hidden="true" />
              <div className="verify-help-text">
                <strong>Verification links expire in 24 hours</strong>
                <p>Request a new one if yours has expired</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
