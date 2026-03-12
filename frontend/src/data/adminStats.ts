export interface AdminStatCard {
  id: string;
  label: string;
  value: number | string;
  iconClass: string;
}

export const ADMIN_STATS: AdminStatCard[] = [
  { id: 'active-listings', label: 'Active Listings', value: 142, iconClass: 'fas fa-building' },
  { id: 'total-users', label: 'Total Users', value: 1840, iconClass: 'fas fa-users' },
  { id: 'open-tickets', label: 'Open Tickets', value: 7, iconClass: 'fas fa-ticket-alt' },
  { id: 'revenue-month', label: 'Revenue (This Month)', value: '€12,450', iconClass: 'fas fa-euro-sign' },
  { id: 'fraud-flags', label: 'Fraud Flags', value: 3, iconClass: 'fas fa-flag' },
  { id: 'match-success', label: 'Match Success', value: '74%', iconClass: 'fas fa-check-circle' },
];
