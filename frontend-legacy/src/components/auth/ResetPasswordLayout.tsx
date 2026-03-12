import ResetPasswordForm from './ResetPasswordForm';

export default function ResetPasswordLayout() {
  return (
    <div className="login-container">
      <div className="reset-wrap">
        {/* Main card */}
        <div className="reset-card">
          <div className="reset-icon-header">
            <i className="fas fa-lock reset-icon" aria-hidden="true" />
            <h1 className="reset-title">Reset Password</h1>
            <p className="reset-subtitle">
              Enter a new password for your SichrPlace account
            </p>
          </div>

          <ResetPasswordForm />
        </div>

        {/* Security notice card */}
        <div className="reset-help-card">
          <div className="reset-security-row">
            <i className="fas fa-shield-alt reset-security-icon" aria-hidden="true" />
            <div className="reset-security-text">
              <strong>Security Notice</strong>
              <p>
                This password reset link can only be used once and expires in 1 hour.
                After resetting your password, you will be signed out of all other
                devices. If this link has expired,{' '}
                <a href="/forgot-password">request a new one</a>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
