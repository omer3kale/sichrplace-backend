export interface AdminGdprStatCard {
  id: string;
  label: string;
  value: number | string;
  statusLevel?: 'ok' | 'warning' | 'critical';
}

export const ADMIN_GDPR_STATS: AdminGdprStatCard[] = [
  { id: 'compliance-score', label: 'Compliance Score', value: '92%', statusLevel: 'ok' },
  { id: 'total-requests', label: 'Total GDPR Requests', value: 38, statusLevel: 'ok' },
  { id: 'pending-requests', label: 'Pending Requests', value: 5, statusLevel: 'warning' },
  { id: 'completed-month', label: 'Completed This Month', value: 12, statusLevel: 'ok' },
  { id: 'deletion-requests', label: 'User Deletion Requests', value: 4, statusLevel: 'warning' },
];
