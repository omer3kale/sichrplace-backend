import type { ApplicantStatCard } from '../../data/applicantStats';

interface Props {
  stats: ApplicantStatCard[];
}

export default function ApplicantStatsCards({ stats }: Props) {
  return (
    <div className="dashboard-stats-cards">
      {stats.map((card) => (
        <div key={card.id} className="dashboard-stat-card">
          <i className={card.iconClass + ' dashboard-stat-icon'}></i>
          <div className="dashboard-stat-value">{card.value}</div>
          <div className="dashboard-stat-label">{card.label}</div>
        </div>
      ))}
    </div>
  );
}
