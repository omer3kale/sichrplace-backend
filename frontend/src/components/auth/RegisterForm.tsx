import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import * as authService from '../../services/authService';
import { AuthError } from '../../services/authErrors';

type AccountType = 'APPLICANT' | 'LANDLORD' | '';

export default function RegisterForm() {
  const [accountType, setAccountType] = useState<AccountType>('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(false);

  function handleAccountTypeClick(type: 'APPLICANT' | 'LANDLORD') {
    setAccountType((prev) => (prev === type ? '' : type));
  }

  function getPasswordStrength(pw: string): 'weak' | 'fair' | 'good' | 'strong' | null {
    if (!pw) return null;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return (['weak', 'fair', 'good', 'strong'] as const)[score - 1] ?? 'weak';
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!accountType) {
      setError('Please select an account type.');
      return;
    }
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setError('You must accept the Terms of Service and Privacy Policy to register.');
      return;
    }

    setSubmitting(true);
    try {
      await authService.register({
        email: email.trim().toLowerCase(),
        password,
        name: fullName.trim(),
        role: accountType === 'APPLICANT' ? 'TENANT' : 'LANDLORD',
        termsAccepted: true,
      });
      setRegistered(true);
    } catch (err) {
      if (err instanceof AuthError) {
        switch (err.code) {
          case 'DUPLICATE_EMAIL':
            setError('An account with this email already exists.');
            break;
          case 'RATE_LIMITED':
            setError('Too many attempts. Please wait a moment and try again.');
            break;
          case 'NETWORK_ERROR':
            setError('A network error occurred. Please check your connection.');
            break;
          default:
            setError('Registration is not yet available. Please check back soon.');
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const strength = getPasswordStrength(password);

  if (registered) {
    return (
      <div className="signup-card">
        <div className="forgot-success" style={{ paddingTop: '1rem' }}>
          <i className="fas fa-check-circle forgot-success-icon" aria-hidden="true" />
          <h3 className="forgot-success-title">Account Created!</h3>
          <p className="forgot-success-body">
            Welcome to SichrPlace. You can now{' '}
            <Link to="/login">sign in</Link> to your account.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="signup-card">
      <div className="sichrplace-logo" style={{ fontSize: '1.35rem' }}>
        <img
          src="img/SichrPlaceLogo_944x944.jpg"
          alt="SichrPlace"
          style={{ height: '33px', width: 'auto', verticalAlign: 'middle', marginRight: '8px' }}
        />
        <span style={{ verticalAlign: 'middle' }}>
          <span style={{ color: 'var(--primary)', fontFamily: 'var(--heading-font)', fontWeight: 700 }}>
            SichrPlace
          </span>
        </span>
      </div>
      <div className="logo-section">
        <h1>Create Account</h1>
        <p>Join the most trusted apartment rental platform</p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Account type */}
        <div className="form-group">
          <label>Account Type</label>
          <div className="account-type-selection">
            <button
              type="button"
              className={`account-type${accountType === 'APPLICANT' ? ' selected' : ''}`}
              onClick={() => handleAccountTypeClick('APPLICANT')}
            >
              <i className="fas fa-user" aria-hidden="true" />
              <h3>Tenant</h3>
              <p>Looking for apartments</p>
            </button>
            <button
              type="button"
              className={`account-type${accountType === 'LANDLORD' ? ' selected' : ''}`}
              onClick={() => handleAccountTypeClick('LANDLORD')}
            >
              <i className="fas fa-building" aria-hidden="true" />
              <h3>Landlord</h3>
              <p>Listing properties</p>
            </button>
          </div>
          <p className="register-type-hint">Click the same option again to deselect</p>
        </div>

        {/* Full name */}
        <div className="form-group">
          <label htmlFor="reg-fullName">Full Name</label>
          <input
            id="reg-fullName"
            type="text"
            className="form-control"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            disabled={submitting}
            required
          />
        </div>

        {/* Email */}
        <div className="form-group">
          <label htmlFor="reg-email">Email Address</label>
          <input
            id="reg-email"
            type="email"
            className="form-control"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={submitting}
            required
          />
        </div>

        {/* Password */}
        <div className="form-group">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            className="form-control"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            disabled={submitting}
            required
          />
          {password && (
            <div className="password-strength">
              <div className={`strength-bar strength-${strength}`} />
            </div>
          )}
          <p className="password-help">
            At least 8 characters with mix of letters, numbers and symbols
          </p>
        </div>

        {/* Confirm password */}
        <div className="form-group">
          <label htmlFor="reg-confirmPassword">Confirm Password</label>
          <input
            id="reg-confirmPassword"
            type="password"
            className="form-control"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            disabled={submitting}
            required
          />
        </div>

        <button type="submit" className="btn" disabled={submitting}>
          {submitting && <span className="spinner" aria-hidden="true" />}
          <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
        </button>

        {/* Terms & Privacy consent — must be accepted before submitting */}
        <div className="form-group" style={{ marginTop: '0.75rem' }}>
          <label
            style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', cursor: 'pointer', fontWeight: 'normal', fontSize: '0.875rem' }}
          >
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              disabled={submitting}
              style={{ marginTop: '2px', flexShrink: 0 }}
              aria-required="true"
            />
            <span>
              I have read and agree to the{' '}
              <Link to="/terms-of-service" target="_blank" rel="noopener noreferrer">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </Link>.
            </span>
          </label>
        </div>
      </form>

      <div className="login-link">
        Already have an account? <Link to="/login">Sign In</Link>
      </div>
    </div>
  );
}
