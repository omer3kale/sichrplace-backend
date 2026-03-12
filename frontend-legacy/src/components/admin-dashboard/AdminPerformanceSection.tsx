// Security: /api/admin/performance/ endpoints must be ADMIN-role only.
// "Flush Cache" is a demo action — backend must add confirmation + audit log before enabling.
import { useAdminPerformance } from '../../hooks/useAdminPerformance';

const STATUS_CLASS: Record<string, string> = {
  ok: 'admin-perf-status--ok',
  warning: 'admin-perf-status--warning',
  critical: 'admin-perf-status--critical',
};

const SEVERITY_CLASS: Record<string, string> = {
  low: 'admin-incident-severity--low',
  medium: 'admin-incident-severity--medium',
  high: 'admin-incident-severity--high',
};

const CATEGORY_LABEL: Record<string, string> = {
  cache: 'Cache',
  database: 'Database',
  system: 'System',
};

function TrendBadge({ trendPercent }: { trendPercent?: number }) {
  if (trendPercent === undefined) return null;
  const up = trendPercent >= 0;
  return (
    <span
      className={`admin-trend-badge ${up ? 'admin-trend-badge--up' : 'admin-trend-badge--down'}`}
      aria-label={`${up ? 'Up' : 'Down'} ${Math.abs(trendPercent)}%`}
    >
      <i className={`fas fa-arrow-${up ? 'up' : 'down'}`} aria-hidden="true" />
      {' '}{Math.abs(trendPercent)}%
    </span>
  );
}

export default function AdminPerformanceSection() {
  const { metrics, incidents } = useAdminPerformance();

  // Group metrics by category
  const grouped = metrics.reduce<Record<string, typeof metrics>>((acc, m) => {
    const key = m.category ?? 'system';
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2 className="admin-section-title">
          <i className="fas fa-server"></i> Performance
        </h2>
        <div className="admin-overview-actions">
          <button className="admin-action-btn" aria-label="Refresh metrics">
            <i className="fas fa-sync-alt"></i> Refresh
          </button>
          {/* Demo only — destructive action requires backend confirmation + audit log */}
          <button
            className="admin-action-btn admin-action-btn--danger"
            disabled
            title="Demo — backend action not enabled"
            aria-label="Flush cache (disabled in demo)"
          >
            <i className="fas fa-trash-alt"></i> Flush Cache
          </button>
        </div>
      </div>

      {(['cache', 'database', 'system'] as const).map((cat) => {
        const group = grouped[cat];
        if (!group?.length) return null;
        return (
          <div key={cat} className="admin-perf-category">
            <h3 className="admin-perf-category-title">{CATEGORY_LABEL[cat]}</h3>
            <div className="admin-performance-metrics">
              {group.map((m) => (
                <div key={m.id} className="admin-perf-card">
                  <span className="admin-stat-value">
                    {m.currentValue}
                    {m.unit && <small>{m.unit}</small>}
                  </span>
                  <span className="admin-stat-label">{m.metricName}</span>
                  <div className="admin-perf-card-footer">
                    {m.statusLevel && (
                      <span className={`admin-perf-status ${STATUS_CLASS[m.statusLevel]}`}>
                        {m.statusLevel}
                      </span>
                    )}
                    <TrendBadge trendPercent={m.trendPercent} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      <h3 className="admin-incidents-title">Recent Incidents</h3>
      <ul className="admin-incidents-list">
        {incidents.map((inc) => (
          <li key={inc.id} className="admin-incident-row">
            <span className={`admin-incident-severity ${SEVERITY_CLASS[inc.severity] ?? ''}`}>
              {inc.severity}
            </span>
            <span className="admin-incident-title">{inc.title}</span>
            <span className="admin-incident-time">{inc.startedAt}</span>
            <span className="admin-incident-status">{inc.status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
