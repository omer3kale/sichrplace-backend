import { useState } from 'react';
import LandlordSidebar from './LandlordSidebar';
import LandlordStatsCards from './LandlordStatsCards';
import LandlordListingsTable from './LandlordListingsTable';
import LandlordApplicationsWidget from './LandlordApplicationsWidget';
import LandlordMessagesWidget from './LandlordMessagesWidget';
import LandlordTasksWidget from './LandlordTasksWidget';
import LandlordProfileSection from './LandlordProfileSection';
import { useLandlordListings } from '../../hooks/useLandlordListings';
import { useLandlordApplications } from '../../hooks/useLandlordApplications';
import { useLandlordMessages } from '../../hooks/useLandlordMessages';
import { useLandlordTasks } from '../../hooks/useLandlordTasks';
import type { LandlordStatCard } from '../../data/landlordStats';

export default function LandlordDashboardLayout() {
  const [activeSection, setActiveSection] = useState('profile');

  const { data: listings,     loading: listingsLoading,     error: listingsError }     = useLandlordListings();
  const { data: applications, loading: applicationsLoading, error: applicationsError } = useLandlordApplications();
  const { data: messages,     loading: messagesLoading,     error: messagesError }     = useLandlordMessages();
  const tasks = useLandlordTasks();

  const stats: LandlordStatCard[] = [
    { id: 'listings',     label: 'Active Listings',    value: listings.filter(l => l.status === 'ACTIVE').length, iconClass: 'fa fa-building' },
    { id: 'applications', label: 'Total Applications', value: applications.length,                                iconClass: 'fa fa-users' },
    { id: 'viewings',     label: 'Upcoming Viewings',  value: '—',                                               iconClass: 'fa fa-calendar-check' },
    { id: 'tenants',      label: 'Active Tenants',     value: listings.filter(l => l.status === 'ACTIVE').length, iconClass: 'fa fa-user-check' },
  ];

  function renderSection() {
    switch (activeSection) {
      case 'profile':
        return <LandlordProfileSection />;
      case 'listings':
        if (listingsError) return <p className="section-error">Failed to load listings. Please try again.</p>;
        if (listingsLoading) return <p className="section-loading"><i className="fa fa-spinner fa-spin" /> Loading listings…</p>;
        return <LandlordListingsTable listings={listings} />;
      case 'applicants':
        if (applicationsError) return <p className="section-error">Failed to load applications. Please try again.</p>;
        if (applicationsLoading) return <p className="section-loading"><i className="fa fa-spinner fa-spin" /> Loading applications…</p>;
        return <LandlordApplicationsWidget applications={applications} />;
      case 'messages':
        if (messagesError) return <p className="section-error">Failed to load messages. Please try again.</p>;
        if (messagesLoading) return <p className="section-loading"><i className="fa fa-spinner fa-spin" /> Loading messages…</p>;
        return <LandlordMessagesWidget messages={messages} />;
      case 'viewingRequests':
        return (
          <div className="landlord-widget">
            <div className="landlord-widget-header">
              <h2><i className="fa fa-calendar-check"></i> Viewing Requests</h2>
            </div>
            <div className="landlord-widget-body">
              <p className="section-placeholder">
                Viewing request management will be wired to the backend viewing API.
              </p>
              <LandlordTasksWidget tasks={tasks} />
            </div>
          </div>
        );
      case 'payments':
        return (
          <div className="landlord-widget">
            <div className="landlord-widget-header">
              <h2><i className="fa fa-credit-card"></i> Payment Management</h2>
            </div>
            <div className="landlord-widget-body">
              <div className="landlord-payment-cards">
                <div className="landlord-payment-card">
                  <h3>Monthly Revenue</h3>
                  <div className="landlord-payment-amount">EUR 3,450</div>
                  <p className="landlord-payment-period">March 2026</p>
                </div>
                <div className="landlord-payment-card">
                  <h3>Pending Payments</h3>
                  <div className="landlord-payment-amount">EUR 850</div>
                  <p className="landlord-payment-period">2 tenants</p>
                </div>
                <div className="landlord-payment-card">
                  <h3>Total Earnings</h3>
                  <div className="landlord-payment-amount">EUR 28,760</div>
                  <p className="landlord-payment-period">This year</p>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="landlord-dashboard">
      <LandlordSidebar activeSection={activeSection} onSelect={setActiveSection} />
      <div className="landlord-dashboard-content">
        <div className="dashboard-overview-header">
          <h1 className="dashboard-title">Landlord Dashboard</h1>
          <span className="dashboard-subtitle">Manage your listings and tenants</span>
        </div>

        <LandlordStatsCards stats={stats} />

        <div className="dashboard-info-cards">
          <div className="dashboard-card">
            <h3><i className="fa fa-building"></i> Listed Apartments</h3>
            <p>Manage your current apartment listings and create new offers.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('listings')}>
              View Listings
            </button>
          </div>
          <div className="dashboard-card">
            <h3><i className="fa fa-calendar-check"></i> Viewing Requests</h3>
            <p>Review and respond to apartment viewing requests from applicants.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('viewingRequests')}>
              View Requests
            </button>
          </div>
          <div className="dashboard-card">
            <h3><i className="fa fa-comments"></i> Messages</h3>
            <p>Communicate with applicants and manage your conversations.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('messages')}>
              Open Messages
            </button>
          </div>
          <div className="dashboard-card">
            <h3><i className="fa fa-handshake"></i> Viewing and Contract</h3>
            <p>When you and the renter agree to a viewing, generate a digital contract.</p>
            <button className="dashboard-card-btn" onClick={() => setActiveSection('viewingRequests')}>
              Proceed to Viewing
            </button>
          </div>
        </div>

        {renderSection()}
      </div>
    </div>
  );
}
