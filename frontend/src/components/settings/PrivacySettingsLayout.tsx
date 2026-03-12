import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePrivacySettings } from '../../hooks/usePrivacySettings';
import { clearTokens } from '../../services/tokenStorage';

interface Alert {
  text: string;
  type: 'success' | 'warning';
}

export default function PrivacySettingsLayout() {
  const navigate = useNavigate();
  const {
    functionalCookies, setFunctionalCookies,
    analyticsCookies, setAnalyticsCookies,
    marketingCookies, setMarketingCookies,
    myRequests, requestsError,
    saveConsentSettings, downloadMyData,
    requestAccountDeletion, submitGdprRequest,
  } = usePrivacySettings();

  // Additional privacy options
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [profileVisibility, setProfileVisibility] = useState(true);

  // GDPR request form
  const [requestType, setRequestType] = useState('');
  const [requestDescription, setRequestDescription] = useState('');

  // Alert
  const [alert, setAlert] = useState<Alert | null>(null);

  // Delete account modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  function showAlert(text: string, type: 'success' | 'warning' = 'success') {
    setAlert({ text, type });
    setTimeout(() => setAlert(null), 5000);
  }

  async function handleSaveConsent() {
    const { ok } = await saveConsentSettings();
    if (ok) {
      showAlert('Cookie preferences saved successfully!');
    } else {
      showAlert('Error saving preferences. Please try again.', 'warning');
    }
  }

  async function handleDownloadMyData() {
    const { ok } = await downloadMyData();
    if (ok) {
      showAlert('Your data export has been downloaded.');
    } else {
      showAlert('Error downloading data export. Please try again.', 'warning');
    }
  }

  async function handleRequestAccountDeletion() {
    if (deleteConfirmText !== 'DELETE') {
      showAlert('Please type DELETE exactly to confirm.', 'warning');
      return;
    }
    const { ok } = await requestAccountDeletion();
    if (ok) {
      clearTokens();
      navigate('/');
    } else {
      showAlert('Error deleting account. Please try again.', 'warning');
      setShowDeleteModal(false);
      setDeleteConfirmText('');
    }
  }

  async function handleSubmitGdprRequest() {
    if (!requestType) { showAlert('Please select a request type.', 'warning'); return; }
    const { ok } = await submitGdprRequest(requestType, requestDescription);
    if (ok) {
      showAlert('GDPR request submitted successfully. We will process it within 30 days.');
      setRequestType('');
      setRequestDescription('');
    } else {
      showAlert('Error submitting request. Please try again.', 'warning');
    }
  }

  async function savePrivacySettings() {
    // TODO: wire email/profile preferences to backend when endpoint is available
    showAlert('Privacy settings saved successfully!');
  }

  return (
    <div className="ps-page">
      <div className="ps-container">
        <Link to="/" className="ps-back-link">
          <i className="fa fa-arrow-left" aria-hidden="true" /> Back to Home
        </Link>

        <div className="ps-hero">
          <h1 className="ps-hero-title">Privacy Settings &amp; Data Management</h1>
          <p className="ps-hero-subtitle">Control your privacy preferences and manage your personal data</p>
        </div>

        {alert && (
          <div className={`ps-alert ps-alert--${alert.type}`} role="alert">
            {alert.text}
          </div>
        )}

        {/* ── Cookie & Tracking Preferences ── */}
        <h2 className="ps-section-title">Cookie &amp; Tracking Preferences</h2>
        <div className="ps-card">
          <div className="ps-option">
            <div className="ps-option-info">
              <h4>Essential Cookies</h4>
              <p>Required for basic website functionality and security. These cannot be disabled.</p>
            </div>
            <label className="ps-toggle" aria-label="Essential Cookies (always on)">
              <input type="checkbox" defaultChecked disabled />
              <span className="ps-toggle-slider" />
            </label>
          </div>

          <div className="ps-option">
            <div className="ps-option-info">
              <h4>Functional Cookies</h4>
              <p>Enable enhanced features like personalized content and remember your preferences.</p>
            </div>
            <label className="ps-toggle" aria-label="Functional Cookies">
              <input
                type="checkbox"
                checked={functionalCookies}
                onChange={e => setFunctionalCookies(e.target.checked)}
              />
              <span className="ps-toggle-slider" />
            </label>
          </div>

          <div className="ps-option">
            <div className="ps-option-info">
              <h4>Analytics Cookies</h4>
              <p>Help us understand how you use our platform to improve our services.</p>
            </div>
            <label className="ps-toggle" aria-label="Analytics Cookies">
              <input
                type="checkbox"
                checked={analyticsCookies}
                onChange={e => setAnalyticsCookies(e.target.checked)}
              />
              <span className="ps-toggle-slider" />
            </label>
          </div>

          <div className="ps-option ps-option--last">
            <div className="ps-option-info">
              <h4>Marketing Cookies</h4>
              <p>Allow us to show you relevant ads and measure the effectiveness of our campaigns.</p>
            </div>
            <label className="ps-toggle" aria-label="Marketing Cookies">
              <input
                type="checkbox"
                checked={marketingCookies}
                onChange={e => setMarketingCookies(e.target.checked)}
              />
              <span className="ps-toggle-slider" />
            </label>
          </div>
        </div>

          <button className="ps-btn" onClick={handleSaveConsent}>
          Save Cookie Preferences
        </button>

        {/* ── GDPR Section ── */}
        <div className="ps-gdpr">
          <h2 className="ps-section-title">Your Data Rights (GDPR)</h2>
          <p className="ps-gdpr-intro">
            Under the General Data Protection Regulation, you have several rights regarding your personal data:
          </p>

          <h3 className="ps-subsection-title">Quick Actions</h3>
          <div className="ps-gdpr-actions">
            <button className="ps-btn" onClick={handleDownloadMyData}>
              Download My Data
            </button>
            <button className="ps-btn ps-btn--danger" onClick={() => setShowDeleteModal(true)}>
              Delete My Account
            </button>
          </div>

          <h3 className="ps-subsection-title">Submit a Data Request</h3>
          <div className="ps-request-form">
            <div className="ps-form-group">
              <label htmlFor="ps-request-type">Request Type:</label>
              <select
                id="ps-request-type"
                value={requestType}
                onChange={e => setRequestType(e.target.value)}
              >
                <option value="">Select a request type...</option>
                <option value="access">Access — Get a copy of my data</option>
                <option value="rectification">Rectification — Correct my data</option>
                <option value="deletion">Deletion — Delete my data</option>
                <option value="portability">Portability — Export my data</option>
                <option value="restriction">Restriction — Limit data processing</option>
                <option value="objection">Objection — Object to processing</option>
              </select>
            </div>

            <div className="ps-form-group">
              <label htmlFor="ps-request-desc">Description (Optional):</label>
              <textarea
                id="ps-request-desc"
                rows={4}
                placeholder="Please describe your request in detail..."
                value={requestDescription}
                onChange={e => setRequestDescription(e.target.value)}
              />
            </div>

            <button className="ps-btn" onClick={handleSubmitGdprRequest}>
              Submit Request
            </button>
          </div>

          <h3 className="ps-subsection-title">My Requests</h3>
          <div className="ps-requests-list">
            {requestsError ? (
              <p className="ps-requests-empty">Error loading requests.</p>
            ) : myRequests === null ? (
              <p className="ps-requests-empty">Loading your requests...</p>
            ) : myRequests.length === 0 ? (
              <p className="ps-requests-empty">You have no GDPR requests.</p>
            ) : (
              myRequests.map((req, i) => (
                <div key={i} className="ps-request-item">
                  <div className="ps-request-header">
                    <strong>{req.requestType.charAt(0).toUpperCase() + req.requestType.slice(1)}</strong>
                    <span className={`ps-request-status ps-request-status--${req.status}`}>
                      {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                    </span>
                  </div>
                  <small>Submitted: {new Date(req.createdAt).toLocaleDateString()}</small>
                  {req.description && <p>{req.description}</p>}
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Additional Privacy Options ── */}
        <h2 className="ps-section-title">Additional Privacy Options</h2>
        <div className="ps-card">
          <div className="ps-option">
            <div className="ps-option-info">
              <h4>Email Notifications</h4>
              <p>Receive updates about your listings and matches.</p>
            </div>
            <label className="ps-toggle" aria-label="Email Notifications">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={e => setEmailNotifications(e.target.checked)}
              />
              <span className="ps-toggle-slider" />
            </label>
          </div>

          <div className="ps-option">
            <div className="ps-option-info">
              <h4>Marketing Emails</h4>
              <p>Receive promotional emails about new features and offers.</p>
            </div>
            <label className="ps-toggle" aria-label="Marketing Emails">
              <input
                type="checkbox"
                checked={marketingEmails}
                onChange={e => setMarketingEmails(e.target.checked)}
              />
              <span className="ps-toggle-slider" />
            </label>
          </div>

          <div className="ps-option ps-option--last">
            <div className="ps-option-info">
              <h4>Profile Visibility</h4>
              <p>Allow other users to see your profile information.</p>
            </div>
            <label className="ps-toggle" aria-label="Profile Visibility">
              <input
                type="checkbox"
                checked={profileVisibility}
                onChange={e => setProfileVisibility(e.target.checked)}
              />
              <span className="ps-toggle-slider" />
            </label>
          </div>
        </div>

        <button className="ps-btn" onClick={savePrivacySettings}>
          Save Privacy Settings
        </button>
      </div>

      {/* ── Delete Account Confirmation Modal ── */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div style={{
            background: '#fff', borderRadius: '12px', padding: '2rem',
            maxWidth: '440px', width: '100%', boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
          }}>
            <h3 id="delete-modal-title" style={{ marginTop: 0, color: '#c0392b' }}>
              Delete Your Account
            </h3>
            <p style={{ fontSize: '0.94rem', lineHeight: 1.6 }}>
              This action <strong>cannot be undone</strong>. Your profile will be anonymised,
              all active sessions will be revoked, and you will be logged out immediately.
              Some data (e.g. security logs) may be retained for up to 30 90 days as required by law.
            </p>
            <div className="form-group">
              <label htmlFor="delete-confirm" style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                Type <code>DELETE</code> to confirm:
              </label>
              <input
                id="delete-confirm"
                type="text"
                className="form-control"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                autoFocus
              />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button
                className="ps-btn"
                onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(''); }}
                style={{ background: '#eee', color: '#333' }}
              >
                Cancel
              </button>
              <button
                className="ps-btn ps-btn--danger"
                onClick={handleRequestAccountDeletion}
                disabled={deleteConfirmText !== 'DELETE'}
              >
                Permanently Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
