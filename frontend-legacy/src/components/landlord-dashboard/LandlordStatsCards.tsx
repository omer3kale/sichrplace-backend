import type { LandlordStatCard } from '../../data/landlordStats';

interface Props {
  stats: LandlordStatCard[];
}

export default function LandlordStatsCards({ stats }: Props) {
  return (
    <div className="landlord-stats">
      {stats.map((card) => (
        <div key={card.id} className="landlord-stat-card">
          <i className={card.iconClass + ' landlord-stat-icon'}></i>
          <div className="landlord-stat-value">{card.value}</div>
          <div className="landlord-stat-label">{card.label}</div>
        </div>
      ))}
    </div>
  );
}
