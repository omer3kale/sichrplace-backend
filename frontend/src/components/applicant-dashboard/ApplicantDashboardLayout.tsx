import { useState } from 'react';
import ApplicantSidebar from './ApplicantSidebar';
import ApplicantStatsCards from './ApplicantStatsCards';
import ApplicantApplicationsTable from './ApplicantApplicationsTable';
import ApplicantMessagesWidget from './ApplicantMessagesWidget';
import ApplicantTasksWidget from './ApplicantTasksWidget';
import ApplicantProfileSection from './ApplicantProfileSection';
import { useApplicantApplications } from '../../hooks/useApplicantApplications';
import { useApplicantMessages } from '../../hooks/useApplicantMessages';
import { useApplicantTasks } from '../../hooks/useApplicantTasks';
import type { ApplicantStatCard } from '../../data/applicantStats';

export default function ApplicantDashboardLayout() {
  const [activeSection, setActiveSection] = useState('profile');

  const { data: applications, loading: applicationsLoading, error: applicationsError } = useApplicantApplications();
  const { data: messages,     loading: messagesLoading,     error: messagesError }     = useApplicantMessages();
  const tasks = useApplicantTasks();

  const stats: ApplicantStatCard[] = [
    { id: 'total',    label: 'Total Applications', value: applications.length,                                              iconClass: 'fa fa-file-alt' },
    { id: 'active',   label: 'Active',             value: applications.filter(a => a.status === 'PENDING').length,          iconClass: 'fa fa-spinner' },
    { id: 'approved', label: 'Approved',           value: applications.filter(a => a.status === 'APPROVED').length,         iconClass: 'fa fa-check-circle' },
    { id: 'declined', label: 'Declined',           value: applications.filter(a => a.status === 'DECLINED').length,         iconClass: 'fa fa-times-circle' },
  ];

  function renderSection() {
    switch (activeSection) {
      case 'profile':
        return <ApplicantProfileSection />;
      case 'applications':
        if (applicationsError) return <p className="section-error">Failed to load applications. Please try again.</p>;
        if (applicationsLoading) return <p className="section-loading"><i className="fa fa-spinner fa-spin" /> Loading applications…</p>;
        return <ApplicantApplicationsTable applications={applications} />;
      case 'messages':
        if (messagesError) return <p className="section-error">Failed to load messages. Please try again.</p>;
        if (messagesLoading) return <p className="section-loading"><i className="fa fa-spinner fa-spin" /> Loading messages…</p>;
        return <ApplicantMessagesWidget messages={messages} />;
      case 'tenantScreening':
        return (
          <div className="dashboard-section">
            <h2><i className="fa fa-shield-alt"></i> Tenant Qualifying</h2>
            <p className="section-placeholder">
              Complete your tenant qualifying score to improve your application success rate.
            </p>
            <ApplicantTasksWidget tasks={tasks} />
          </div>
        );
      case 'smartMatching':
        return (
          <div className="dashboard-section">
            <h2><i className="fa fa-star"></i> Smart Matching</h2>
            <p className="section-placeholder">
              Smart matching will recommend apartments based on your profile preferences.
            </p>
          </div>
        );
      case 'wishlist':
        return (
          <div className="dashboard-section">
            <h2><i className="fa fa-heart"></i> Wishlist</h2>
            <p className="section-placeholder">Your saved apartments will appear here.</p>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="dashboard-main-layout">
      <ApplicantSidebar activeSection={activeSection} onSelect={setActiveSection} />
      <div className="dashboard-content">
        <div className="dashboard-overview-header">
          <h1 className="dashboard-title">My Dashboard</h1>
          <span className="dashboard-subtitle">Welcome back, Max</span>
        </div>

        {/* Summary stat cards always visible */}
        <ApplicantStatsCards stats={stats} />

        {/* Top info cards (always visible, like the legacy 3-card strip) */}
        <div className="dashboard-info-cards">
          <div className="dashboard-card">
            <h3><i className="fa fa-home"></i> Booking Requests</h3>
            <p>Track the status of your apartment applications and viewings here.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('applications')}>
              View Applications
            </button>
          </div>
          <div className="dashboard-card">
            <h3><i className="fa fa-bell"></i> Notifications</h3>
            <p>Stay up to date with the latest updates and messages from landlords.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('messages')}>
              Open Messages
            </button>
          </div>
          <div className="dashboard-card">
            <h3><i className="fa fa-user-check"></i> Profile Completion</h3>
            <p>Complete your profile to increase your chances of finding a home.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('profile')}>
              Edit Profile
            </button>
          </div>
        </div>

        {/* Dynamic section content */}
        {renderSection()}
      </div>
    </div>
  );
}
