/**
 * LoginForm — controlled form wired to useAuth.
 *
 * Dark launch behaviour:
 *   When isDarkLaunched === true the form renders a notice banner and the
 *   submit button is disabled. No credentials are submitted.
 *
 * Error surfaces:
 *   - Field-level: email format validated client-side before submit.
 *   - Server-level: error from useAuth is shown in the alert banner below
 *     the form heading.
 */

import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function LoginForm() {
  const { login, status, error, isDarkLaunched } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const isSubmitting = status === 'submitting';

  function validateEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFieldError(null);

    if (!email.trim() || !password) {
      setFieldError('Please fill in all fields.');
      return;
    }
    if (!validateEmail(email)) {
      setFieldError('Please enter a valid email address.');
      return;
    }

    await login({ email: email.trim().toLowerCase(), password, rememberMe });
  }

  return (
    <div className="login-card">
      {/* Top accent bar rendered via CSS ::before on .login-card */}

      <div className="sichrplace-logo">
        <img
          src="img/SichrPlaceLogo_944x944.jpg"
          alt="SichrPlace"
          style={{ height: 44, width: 'auto', verticalAlign: 'middle', marginRight: 10 }}
        />
        <span style={{ verticalAlign: 'middle' }}>
          <span style={{ color: 'var(--primary)', fontFamily: 'var(--heading-font)', fontWeight: 700 }}>
            SichrPlace
          </span>
        </span>
      </div>

      <div className="logo-section">
        <p>Sign into your SichrPlace account to access dashboards and features.</p>
      </div>

      {/* Dark-launch notice */}
      {isDarkLaunched && (
        <div className="alert alert-info" role="status">
          Login will be enabled soon. Demo dashboards use test accounts only.
        </div>
      )}

      {/* Server / auth error */}
      {!isDarkLaunched && (error || fieldError) && (
        <div className="alert alert-error" role="alert">
          {fieldError ?? error}
        </div>
      )}

      {/* Success redirect hint */}
      {status === 'authenticated' && (
        <div className="alert alert-success" role="status">
          Signed in successfully. Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            className="form-control"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={isSubmitting || isDarkLaunched}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            name="password"
            className="form-control"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={isSubmitting || isDarkLaunched}
            required
          />
        </div>

        <div className="form-options">
          <div className="checkbox-group">
            <input
              type="checkbox"
              id="login-remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={isSubmitting || isDarkLaunched}
            />
            <label htmlFor="login-remember">Remember me</label>
          </div>
          <Link to="/forgot-password" className="forgot-password">Forgot password?</Link>
        </div>

        <button
          type="submit"
          className="btn"
          disabled={isSubmitting || isDarkLaunched}
        >
          {isSubmitting && <span className="spinner" aria-hidden="true" />}
          <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
        </button>
      </form>

      <div className="auth-card-footer">
        <p>
          Don&apos;t have an account?{' '}
          <Link to="/register">Create account</Link>
        </p>
        <p style={{ fontSize: '0.75rem', marginTop: '1rem' }}>
          &copy; {new Date().getFullYear()} SichrPlace. Secure apartment viewing platform.
        </p>
      </div>
    </div>
  );
}
