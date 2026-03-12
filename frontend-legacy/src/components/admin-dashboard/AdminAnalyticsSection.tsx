import { useAdminAnalytics } from '../../hooks/useAdminAnalytics';

function TrendBadge({ trendPercent }: { trendPercent?: number }) {
  if (trendPercent === undefined) return null;
  const up = trendPercent >= 0;
  return (
    <span
      className={`admin-trend-badge ${up ? 'admin-trend-badge--up' : 'admin-trend-badge--down'}`}
      aria-label={`Trend: ${up ? 'up' : 'down'} ${Math.abs(trendPercent)}%`}
    >
      <i className={`fas fa-arrow-${up ? 'up' : 'down'}`} aria-hidden="true" />
      {' '}{Math.abs(trendPercent)}%
    </span>
  );
}

export default function AdminAnalyticsSection() {
  const { kpis, topCities, searchTerms, peakTimes, error } = useAdminAnalytics();

  if (error) {
    return (
      <section className="admin-section">
        <p className="admin-error-msg">{error}</p>
      </section>
    );
  }

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2 className="admin-section-title">
          <i className="fas fa-chart-line"></i> Analytics
        </h2>
        <p className="admin-section-subtitle">Search activity and demand signals</p>
      </div>

      {/* KPI row */}
      <div className="admin-analytics-kpis-row">
        {kpis.map((kpi) => (
          <div key={kpi.id} className="admin-analytics-kpi">
            <span className="admin-stat-value">
              {typeof kpi.value === 'number' ? kpi.value.toLocaleString() : kpi.value}
            </span>
            <span className="admin-stat-label">{kpi.label}</span>
            <TrendBadge trendPercent={kpi.trendPercent} />
          </div>
        ))}
      </div>

      <div className="admin-analytics-grid">
        {/* Chart placeholder */}
        <div className="admin-analytics-card">
          <div className="admin-chart-placeholder">
            <i className="fas fa-chart-area"></i>
            <span>Search Activity — Last 30 Days</span>
          </div>
        </div>

        {/* Popular search terms */}
        <div className="admin-analytics-card">
          <h3 className="admin-analytics-card-title">Popular Search Terms</h3>
          <ul className="admin-popular-list">
            {searchTerms.map((t) => (
              <li key={t.query} className="admin-popular-item">
                <span>{t.query}</span>
                <span className="admin-popular-count">{t.count.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Top cities */}
        <div className="admin-analytics-card">
          <h3 className="admin-analytics-card-title">Top Locations</h3>
          <ul className="admin-popular-list">
            {topCities.map((city) => (
              <li key={city.name} className="admin-popular-item">
                <span>{city.name}</span>
                <div className="admin-location-bar-wrap">
                  <div
                    className="admin-location-bar"
                    style={{ width: `${city.popularityPercent}%` }}
                  />
                  <span className="admin-popular-count">{city.popularityPercent}%</span>
                </div>
                <span className="admin-city-meta">
                  {city.newListings} new listings · {city.activeSearchers.toLocaleString()} searching
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Peak activity windows */}
        <div className="admin-analytics-card">
          <h3 className="admin-analytics-card-title">Peak Activity Windows</h3>
          <ul className="admin-popular-list">
            {peakTimes.map((pt) => (
              <li key={pt.label} className="admin-popular-item admin-popular-item--bar">
                <span>{pt.label}</span>
                <div className="admin-location-bar-wrap">
                  <div
                    className="admin-location-bar admin-location-bar--accent"
                    style={{ width: `${pt.activityScore}%` }}
                  />
                  <span className="admin-popular-count">{pt.activityScore}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
