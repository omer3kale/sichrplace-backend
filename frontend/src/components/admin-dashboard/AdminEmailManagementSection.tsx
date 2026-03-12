// Security: /api/admin/email/ endpoints must be ADMIN-role only and rate-limited.
// No API keys or SMTP credentials must appear in frontend code or responses.
// Campaign actions are demo-only — backend rate-limiting and audit logging required before enabling.
import { useAdminEmailCampaigns } from '../../hooks/useAdminEmailCampaigns';

const STATUS_CLASS: Record<string, string> = {
  active: 'admin-email-status--active',
  paused: 'admin-email-status--paused',
  draft: 'admin-email-status--draft',
};

export default function AdminEmailManagementSection() {
  const campaigns = useAdminEmailCampaigns();

  // Aggregate stats computed from seed data
  const totalSent = campaigns.reduce((sum, c) => sum + c.sentCount, 0);
  const avgOpenRate =
    campaigns.length > 0
      ? (campaigns.reduce((sum, c) => sum + c.openRatePercent, 0) / campaigns.length).toFixed(1)
      : '—';
  const avgBounce =
    campaigns.length > 0
      ? (campaigns.reduce((sum, c) => sum + c.bounceRatePercent, 0) / campaigns.length).toFixed(2)
      : '—';

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2 className="admin-section-title">
          <i className="fas fa-envelope"></i> Email Management
        </h2>
        {/* Demo — no live sending wired */}
        <button
          className="admin-action-btn"
          disabled
          title="Demo — campaign creation not implemented"
          aria-label="New campaign (disabled in demo)"
        >
          <i className="fas fa-plus"></i> New Campaign
        </button>
      </div>
      <p className="admin-section-subtitle">
        Transactional flows and notification campaigns
      </p>

      {/* Aggregate stats */}
      <div className="admin-email-stats-row">
        <div className="admin-perf-card">
          <span className="admin-stat-value">{totalSent.toLocaleString()}</span>
          <span className="admin-stat-label">Total Sent</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value">{avgOpenRate}%</span>
          <span className="admin-stat-label">Avg Open Rate</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value">{avgBounce}%</span>
          <span className="admin-stat-label">Avg Bounce Rate</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value">{campaigns.length}</span>
          <span className="admin-stat-label">Active Campaigns</span>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table admin-email-table">
          <thead>
            <tr className="admin-table-header">
              <th>Campaign</th>
              <th>Segment</th>
              <th>Sent</th>
              <th>Open Rate</th>
              <th>Bounce Rate</th>
              <th>Last Run</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((row) => (
              <tr key={row.id} className="admin-table-row admin-email-row">
                <td>{row.name}</td>
                <td>{row.segmentName}</td>
                <td>{row.sentCount.toLocaleString()}</td>
                <td>{row.openRatePercent}%</td>
                <td>{row.bounceRatePercent}%</td>
                <td>{row.lastRunAt}</td>
                <td>
                  <span className={`admin-email-status ${STATUS_CLASS[row.status] ?? ''}`}>
                    {row.status}
                  </span>
                </td>
                <td>
                  {/* Demo — edit requires backend campaign endpoint */}
                  <button
                    className="admin-table-btn"
                    disabled
                    title="Demo — not implemented"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
