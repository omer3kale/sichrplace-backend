// Security: /api/admin/gdpr/ endpoints must be ADMIN-role only.
// DSAR responses must never expose raw PII beyond what is required for fulfilment.
// "Process" action must be backend-enforced; confirmation dialog required before deletion DSARs.
import { useAdminGdpr } from '../../hooks/useAdminGdpr';

const STATUS_CLASS: Record<string, string> = {
  completed: 'admin-gdpr-status--ok',
  pending: 'admin-gdpr-status--warning',
  in_review: 'admin-gdpr-status--warning',
  overdue: 'admin-gdpr-status--critical',
};

/** Returns true when dueAt is within the next 3 days and not yet completed. */
function isNearDeadline(dueAt: string, status: string): boolean {
  if (status === 'completed') return false;
  const due = new Date(dueAt).getTime();
  const now = Date.now();
  const threeDays = 3 * 24 * 60 * 60 * 1000;
  return due > now && due - now <= threeDays;
}

export default function AdminGdprSection() {
  const { stats, requests } = useAdminGdpr();

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2 className="admin-section-title">
          <i className="fas fa-shield-alt"></i> GDPR / Data Requests
        </h2>
        <button className="admin-action-btn">
          <i className="fas fa-download"></i> Download Report
        </button>
      </div>

      <div className="admin-gdpr-stats">
        {stats.map((s) => (
          <div
            key={s.id}
            className={`admin-gdpr-stat-card${s.statusLevel ? ` admin-gdpr-stat--${s.statusLevel}` : ''}`}
          >
            <span className="admin-stat-value">{s.value}</span>
            <span className="admin-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr className="admin-table-header">
              <th>Request ID</th>
              <th>Type</th>
              <th>User ID</th>
              <th>Created</th>
              <th>Due</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((row) => {
              const nearDeadline = isNearDeadline(row.dueAt, row.status);
              return (
                <tr
                  key={row.id}
                  className={`admin-table-row${row.status === 'overdue' ? ' admin-gdpr-row--overdue' : ''}${nearDeadline ? ' admin-gdpr-row--near-deadline' : ''}`}
                >
                  <td>{row.id}</td>
                  <td>{row.requestType}</td>
                  <td>{row.userId}</td>
                  <td>{row.createdAt}</td>
                  <td>
                    {row.dueAt}
                    {nearDeadline && (
                      <span className="admin-gdpr-deadline-warning" title="Due within 3 days">
                        {' '}⚠
                      </span>
                    )}
                  </td>
                  <td>
                    <span className={`admin-gdpr-status ${STATUS_CLASS[row.status] ?? ''}`}>
                      {row.status}
                    </span>
                  </td>
                  <td>
                    <button className="admin-table-btn">Process</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
