import { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminOverviewHeader from './AdminOverviewHeader';
import AdminStatsCards from './AdminStatsCards';
import AdminAnalyticsSection from './AdminAnalyticsSection';
import AdminGdprSection from './AdminGdprSection';
import AdminEmailManagementSection from './AdminEmailManagementSection';
import AdminPerformanceSection from './AdminPerformanceSection';
import AdminTrustSafetySection from './AdminTrustSafetySection';
import AdminPaymentsSection from './AdminPaymentsSection';

const SECTION_MAP: Record<string, string> = {
  users: 'Users',
  listings: 'Listings',
  settings: 'Settings',
};

export default function AdminDashboardLayout() {
  const [activeSection, setActiveSection] = useState('overview');

  const OVERVIEW_SHORTCUTS = [
    { key: 'analytics', icon: 'fa-chart-line', label: 'Analytics', desc: 'Traffic & conversion trends' },
    { key: 'trust', icon: 'fa-shield-halved', label: 'Trust & Safety', desc: 'Fraud flags & reports' },
    { key: 'payments', icon: 'fa-credit-card', label: 'Payments', desc: 'Revenue & transactions' },
    { key: 'gdpr', icon: 'fa-lock', label: 'GDPR', desc: 'Data requests & compliance' },
    { key: 'email', icon: 'fa-envelope', label: 'Email', desc: 'Campaign management' },
    { key: 'performance', icon: 'fa-gauge-high', label: 'Performance', desc: 'Uptime & response times' },
  ] as const;

  function renderSection() {
    switch (activeSection) {
      case 'overview':
        return (
          <section className="admin-section">
            <div className="admin-section-header">
              <h2 className="admin-section-title">Overview</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '14px', marginTop: '12px' }}>
              {OVERVIEW_SHORTCUTS.map(s => (
                <button key={s.key} className="admin-overview-shortcut" onClick={() => setActiveSection(s.key)}>
                  <i className={`fa-solid ${s.icon}`} />
                  <strong>{s.label}</strong>
                  <span>{s.desc}</span>
                </button>
              ))}
            </div>
          </section>
        );
      case 'analytics':
        return <AdminAnalyticsSection />;
      case 'trust':
        return <AdminTrustSafetySection />;
      case 'payments':
        return <AdminPaymentsSection />;
      case 'gdpr':
        return <AdminGdprSection />;
      case 'email':
        return <AdminEmailManagementSection />;
      case 'performance':
        return <AdminPerformanceSection />;
      case 'users':
      case 'listings':
      case 'settings':
        return (
          <section className="admin-section">
            <div className="admin-section-header">
              <h2 className="admin-section-title">{SECTION_MAP[activeSection]}</h2>
            </div>
            <p className="section-placeholder">
              {SECTION_MAP[activeSection]} management coming soon.
            </p>
          </section>
        );
      default:
        return null;
    }
  }

  return (
    <div className="admin-dashboard">
      <AdminSidebar activeSection={activeSection} onSelect={setActiveSection} />
      <div className="admin-dashboard-content">
        <AdminOverviewHeader />
        <AdminStatsCards />

        <div className="dashboard-info-cards">
          <div className="dashboard-card">
            <h3>New Renters (This Week)</h3>
            <p>14 new applicants registered and completed profile setup.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('users')}>View All</button>
          </div>
          <div className="dashboard-card">
            <h3>Apartment Checks</h3>
            <p>38 requested / 31 delivered this month.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('listings')}>View Queue</button>
          </div>
          <div className="dashboard-card">
            <h3>Trust &amp; Safety</h3>
            <p>3 fraud flags and 2 reported listings awaiting review.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('trust')}>Review</button>
          </div>
        </div>

        {renderSection()}
      </div>
    </div>
  );
}
