export interface AdminIncidentRow {
  id: string;
  severity: string;
  title: string;
  startedAt: string;
  status: string;
}

export const ADMIN_INCIDENTS: AdminIncidentRow[] = [
  { id: 'INC-001', severity: 'low', title: 'Elevated DB query latency', startedAt: '2026-03-07 14:22', status: 'resolved' },
  { id: 'INC-002', severity: 'medium', title: 'Cache eviction spike', startedAt: '2026-03-05 09:10', status: 'resolved' },
  { id: 'INC-003', severity: 'low', title: 'Email delivery delay (<5 min)', startedAt: '2026-03-03 18:45', status: 'resolved' },
];
