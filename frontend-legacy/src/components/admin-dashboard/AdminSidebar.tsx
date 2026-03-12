const NAV_ITEMS = [
  { key: 'overview',     label: 'Overview',        icon: 'fas fa-tachometer-alt' },
  { key: 'users',        label: 'Users',            icon: 'fas fa-users' },
  { key: 'listings',     label: 'Listings',         icon: 'fas fa-building' },
  { key: 'analytics',   label: 'Analytics',        icon: 'fas fa-chart-line' },
  { key: 'trust',        label: 'Trust & Safety',   icon: 'fas fa-exclamation-triangle' },
  { key: 'payments',     label: 'Payments',         icon: 'fas fa-euro-sign' },
  { key: 'gdpr',         label: 'GDPR',             icon: 'fas fa-shield-alt' },
  { key: 'email',        label: 'Email',            icon: 'fas fa-envelope' },
  { key: 'performance',  label: 'Performance',      icon: 'fas fa-server' },
  { key: 'settings',     label: 'Settings',         icon: 'fas fa-cog' },
];

interface Props {
  activeSection: string;
  onSelect: (section: string) => void;
}

export default function AdminSidebar({ activeSection, onSelect }: Props) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <i className="fas fa-user-shield"></i>
        <span>Admin Panel</span>
      </div>
      <nav className="admin-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={`admin-nav-item${activeSection === item.key ? ' admin-nav-item--active' : ''}`}
            onClick={() => onSelect(item.key)}
          >
            <i className={item.icon}></i>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
