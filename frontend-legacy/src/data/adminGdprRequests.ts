// Aligned with backend DSAR DTO
export interface AdminGdprRequestRow {
  id: string;
  requestType: string;
  userId: string;
  createdAt: string;
  dueAt: string;
  status: string;
}

export const ADMIN_GDPR_REQUESTS: AdminGdprRequestRow[] = [
  { id: 'DSAR-001', requestType: 'Data Export', userId: 'USR-102', createdAt: '2026-02-10', dueAt: '2026-03-12', status: 'completed' },
  { id: 'DSAR-002', requestType: 'Deletion', userId: 'USR-087', createdAt: '2026-02-18', dueAt: '2026-03-20', status: 'pending' },
  { id: 'DSAR-003', requestType: 'Correction', userId: 'USR-203', createdAt: '2026-02-25', dueAt: '2026-03-27', status: 'in_review' },
  { id: 'DSAR-004', requestType: 'Data Export', userId: 'USR-311', createdAt: '2026-03-01', dueAt: '2026-04-01', status: 'pending' },
  { id: 'DSAR-005', requestType: 'Deletion', userId: 'USR-044', createdAt: '2026-03-05', dueAt: '2026-04-05', status: 'overdue' },
];
