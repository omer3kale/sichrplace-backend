export default function AdminOverviewHeader() {
  return (
    <div className="admin-overview-header">
      <div>
        <h1 className="admin-overview-title">Admin Dashboard</h1>
        <p className="admin-overview-subtitle">SichrPlace platform management</p>
      </div>
      <div className="admin-overview-actions">
        <span className="admin-env-badge">Staging</span>
        <button className="admin-action-btn">
          <i className="fas fa-file-export"></i> Export Report
        </button>
        <button className="admin-action-btn admin-action-btn--secondary">
          <i className="fas fa-list-alt"></i> View Logs
        </button>
      </div>
    </div>
  );
}
