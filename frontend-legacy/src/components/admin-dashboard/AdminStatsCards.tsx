import { useAdminStats } from '../../hooks/useAdminStats';

export default function AdminStatsCards() {
  const stats = useAdminStats();

  return (
    <div className="admin-stats">
      {stats.map((card) => (
        <div key={card.id} className="admin-stat-card">
          <i className={`${card.iconClass} admin-stat-icon`}></i>
          <span className="admin-stat-value">{card.value}</span>
          <span className="admin-stat-label">{card.label}</span>
        </div>
      ))}
    </div>
  );
}
