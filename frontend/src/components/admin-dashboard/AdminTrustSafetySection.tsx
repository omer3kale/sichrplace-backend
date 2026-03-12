// Security: Ban/suspend actions must be enforced by the backend.
// Confirmation dialog required before any destructive action (ban, suspend).
// Frontend only displays state; backend must validate role=ADMIN on every mutation.
import { useTrustAndSafety } from '../../hooks/useTrustAndSafety';

const STATUS_CLASS: Record<string, string> = {
  open: 'admin-gdpr-status--warning',
  under_review: 'admin-gdpr-status--warning',
  resolved: 'admin-gdpr-status--ok',
  dismissed: '',
};

export default function AdminTrustSafetySection() {
  const reports = useTrustAndSafety();

  // Computed summary stats
  const total = reports.length;
  const openCount = reports.filter((r) => r.status === 'open').length;
  const underReview = reports.filter((r) => r.status === 'under_review').length;
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;
  const openTotal = openCount + underReview;

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2 className="admin-section-title">
          <i className="fas fa-exclamation-triangle"></i> Trust &amp; Safety
        </h2>
        <button className="admin-action-btn">
          <i className="fas fa-flag"></i> Review Queue ({openTotal})
        </button>
      </div>
      <p className="admin-section-subtitle">
        Reported listings, user reports, and scam suspicion queue.
      </p>

      {/* Summary cards */}
      <div className="admin-trust-summary">
        <div className="admin-perf-card">
          <span className="admin-stat-value">{total}</span>
          <span className="admin-stat-label">Total Reports</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value">{openCount}</span>
          <span className="admin-stat-label">Open</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value">{underReview}</span>
          <span className="admin-stat-label">Under Review</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value">{resolvedCount}</span>
          <span className="admin-stat-label">Resolved</span>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr className="admin-table-header">
              <th>Report ID</th>
              <th>Type</th>
              <th>Target</th>
              <th>Reason</th>
              <th>Reported By</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((row) => (
              <tr key={row.id} className="admin-table-row">
                <td>{row.id}</td>
                <td>
                  <span className="admin-trust-type-pill">
                    <i className={row.reportType === 'listing' ? 'fas fa-building' : 'fas fa-user'}></i>{' '}
                    {row.reportType}
                  </span>
                </td>
                <td>
                  <span title={row.targetId}>{row.targetDescription}</span>
                </td>
                <td style={{ maxWidth: '240px', whiteSpace: 'normal', fontSize: '0.82rem' }}>
                  {row.reason}
                </td>
                <td>{row.reportedByUserId}</td>
                <td>{row.createdAt}</td>
                <td>
                  <span className={`admin-gdpr-status ${STATUS_CLASS[row.status] ?? ''}`}>
                    {row.status.replace('_', ' ')}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: '6px' }}>
                  <button className="admin-table-btn">Review</button>
                  <button className="admin-table-btn admin-table-btn--danger">Dismiss</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
