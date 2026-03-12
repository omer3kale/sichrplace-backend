import ForgotPasswordForm from './ForgotPasswordForm';

export default function ForgotPasswordLayout() {
  return (
    <div className="login-container">
      <div className="forgot-wrap">
        {/* Main card */}
        <div className="forgot-card">
          <div className="forgot-icon-header">
            <i className="fas fa-key forgot-key-icon" aria-hidden="true" />
            <h2 className="forgot-title">Reset Password</h2>
            <p className="forgot-subtitle">
              Enter your email address and we&apos;ll send you a reset link
            </p>
          </div>

          <ForgotPasswordForm />
        </div>

        {/* Help card */}
        <div className="forgot-help-card">
          <h3 className="forgot-help-title">Need Additional Help?</h3>
          <div className="forgot-help-list">
            <div className="forgot-help-item">
              <i className="fas fa-shield-alt forgot-help-icon" aria-hidden="true" />
              <div>
                <strong>Account Security</strong>
                <br />
                If you suspect unauthorized access, contact our security team immediately
              </div>
            </div>
            <div className="forgot-help-item">
              <i className="fas fa-envelope forgot-help-icon" aria-hidden="true" />
              <div>
                <strong>Contact Support</strong>
                <br />
                Email us at{' '}
                <a href="mailto:support@sichrplace.com" className="forgot-help-link">
                  support@sichrplace.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
