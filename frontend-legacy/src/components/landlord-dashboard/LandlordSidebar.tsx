interface LandlordSidebarProps {
  activeSection: string;
  onSelect: (section: string) => void;
}

const NAV_ITEMS = [
  { id: 'profile',         label: 'Profile',           icon: 'fa fa-user' },
  { id: 'listings',        label: 'Listed Apartments',  icon: 'fa fa-building' },
  { id: 'applicants',      label: 'Applicants',         icon: 'fa fa-users' },
  { id: 'viewingRequests', label: 'Viewing Requests',   icon: 'fa fa-calendar-check' },
  { id: 'messages',        label: 'Messages',           icon: 'fa fa-comments' },
  { id: 'payments',        label: 'Payments',           icon: 'fa fa-credit-card' },
];

export default function LandlordSidebar({ activeSection, onSelect }: LandlordSidebarProps) {
  return (
    <aside className="landlord-sidebar">
      <nav className="landlord-sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href="#"
            className={`landlord-sidebar-link${activeSection === item.id ? ' active' : ''}`}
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
