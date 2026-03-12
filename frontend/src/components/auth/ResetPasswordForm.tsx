import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as authService from '../../services/authService';
import { AuthError } from '../../services/authErrors';

interface Strength {
  score: number;
  label: string;
  modifier: string; // CSS modifier class
}

function calcStrength(pw: string): Strength {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score, label: 'Very weak', modifier: 'weak' };
  if (score === 2) return { score, label: 'Weak', modifier: 'weak' };
  if (score === 3) return { score, label: 'Fair', modifier: 'fair' };
  if (score === 4) return { score, label: 'Good', modifier: 'good' };
  return { score, label: 'Strong', modifier: 'strong' };
}

export default function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const strength = calcStrength(newPassword);

  const requirements = [
    { label: 'At least 8 characters', met: newPassword.length >= 8 },
    { label: 'Contains lowercase letter', met: /[a-z]/.test(newPassword) },
    { label: 'Contains uppercase letter', met: /[A-Z]/.test(newPassword) },
    { label: 'Contains a number', met: /[0-9]/.test(newPassword) },
    { label: 'Contains special character', met: /[^A-Za-z0-9]/.test(newPassword) },
  ];

  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError('This reset link is invalid or has expired. Please request a new one.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await authService.resetPassword(token, newPassword);
      setSuccess(true);
    } catch (err) {
      // Never expose the token or whether it was valid — generic message only.
      if (err instanceof AuthError && err.code === 'TOKEN_EXPIRED') {
        setError('This reset link is invalid or has expired. Please request a new one.');
      } else {
        setError('Something went wrong. Please try again or request a new reset link.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="reset-invalid">
        <i className="fas fa-exclamation-triangle reset-invalid-icon" aria-hidden="true" />
        <h2 className="reset-invalid-title">Invalid Reset Link</h2>
        <p className="reset-invalid-body">
          This link is missing a reset token. Please request a new one.
        </p>
        <Link to="/forgot-password" className="btn auth-primary-btn">
          Request New Link
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="reset-success">
        <i className="fas fa-check-circle reset-success-icon" aria-hidden="true" />
        <h2 className="reset-success-title">Password Reset Successful</h2>
        <p className="reset-success-body">
          Your password has been successfully updated. You can now sign in with your new password.
        </p>
        <Link to="/login" className="btn auth-primary-btn">
          Continue to Sign In
        </Link>
      </div>
    );
  }

  return (
    <form className="reset-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="auth-error-banner" role="alert">
          <i className="fas fa-exclamation-circle" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* New Password */}
      <div className="form-group">
        <label htmlFor="reset-new-password" className="form-label">
          New Password
        </label>
        <div className="reset-input-wrap">
          <input
            id="reset-new-password"
            type={showNew ? 'text' : 'password'}
            className="form-control"
            placeholder="Enter your new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            required
            disabled={submitting}
          />
          <button
            type="button"
            className="reset-toggle-btn"
            onClick={() => setShowNew((v) => !v)}
            aria-label={showNew ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            <i className={showNew ? 'fas fa-eye-slash' : 'fas fa-eye'} aria-hidden="true" />
          </button>
        </div>

        {/* Strength bar */}
        {newPassword.length > 0 && (
          <div className="reset-strength">
            <div className="reset-strength-bar">
              <div
                className={`reset-strength-fill reset-strength-fill--${strength.modifier}`}
                style={{ width: `${(strength.score / 5) * 100}%` }}
              />
            </div>
            <span className={`reset-strength-label reset-strength-label--${strength.modifier}`}>
              {strength.label}
            </span>
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div className="form-group">
        <label htmlFor="reset-confirm-password" className="form-label">
          Confirm New Password
        </label>
        <div className="reset-input-wrap">
          <input
            id="reset-confirm-password"
            type={showConfirm ? 'text' : 'password'}
            className="form-control"
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
            disabled={submitting}
          />
          <button
            type="button"
            className="reset-toggle-btn"
            onClick={() => setShowConfirm((v) => !v)}
            aria-label={showConfirm ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            <i className={showConfirm ? 'fas fa-eye-slash' : 'fas fa-eye'} aria-hidden="true" />
          </button>
        </div>
        {passwordsMatch && (
          <p className="reset-match-hint reset-match-hint--ok">Passwords match</p>
        )}
        {passwordsMismatch && (
          <p className="reset-match-hint reset-match-hint--err">Passwords do not match</p>
        )}
      </div>

      {/* Requirements */}
      {newPassword.length > 0 && (
        <div className="reset-requirements">
          <p className="reset-requirements-label">Password requirements:</p>
          <ul>
            {requirements.map((req) => (
              <li key={req.label} className={`reset-req-item${req.met ? ' reset-req-item--met' : ''}`}>
                <i
                  className={req.met ? 'fas fa-check reset-req-icon reset-req-icon--met' : 'fas fa-times reset-req-icon'}
                  aria-hidden="true"
                />
                {req.label}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="submit"
        className="btn auth-primary-btn w-full"
        disabled={submitting || !newPassword || !confirmPassword}
      >
        {submitting && <span className="spinner" aria-hidden="true" />}
        <span>{submitting ? 'Resetting...' : 'Reset Password'}</span>
      </button>

      <div className="reset-back-link">
        <Link to="/login">Back to Sign In</Link>
      </div>
    </form>
  );
}
