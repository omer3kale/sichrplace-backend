interface ApplicantSidebarProps {
  activeSection: string;
  onSelect: (section: string) => void;
}

const NAV_ITEMS = [
  { id: 'profile',          label: 'Profile',          icon: 'fa fa-user' },
  { id: 'applications',     label: 'My Applications',  icon: 'fa fa-home' },
  { id: 'smartMatching',    label: 'Smart Matching',   icon: 'fa fa-star' },
  { id: 'tenantScreening',  label: 'Tenant Qualifying', icon: 'fa fa-shield-alt' },
  { id: 'wishlist',         label: 'Wishlist',         icon: 'fa fa-heart' },
  { id: 'messages',         label: 'Messages',         icon: 'fa fa-comments' },
];

export default function ApplicantSidebar({ activeSection, onSelect }: ApplicantSidebarProps) {
  return (
    <aside className="dashboard-sidebar">
      <nav className="dashboard-sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href="#"
            className={`dashboard-sidebar-link${activeSection === item.id ? ' active' : ''}`}
            onClick={(e) => { e.preventDefault(); onSelect(item.id); }}
          >
            <i className={item.icon}></i>
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
}
