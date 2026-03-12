export interface AdminTrustSafetyReport {
  id: string;
  reportType: 'listing' | 'user';
  targetId: string;
  targetDescription: string;
  reason: string;
  reportedByUserId: string;
  createdAt: string;
  status: 'open' | 'under_review' | 'resolved' | 'dismissed';
}

// GET /api/admin/trust-safety/reports — TrustSafetyReportDto[]
export const ADMIN_TRUST_SAFETY_REPORTS: AdminTrustSafetyReport[] = [
  {
    id: 'TSR-001',
    reportType: 'listing',
    targetId: 'APT-887',
    targetDescription: 'Berlin Mitte 2-room apartment',
    reason: 'Suspected fraudulent listing — price too low, no real photos.',
    reportedByUserId: 'USR-042',
    createdAt: '2026-03-07',
    status: 'under_review',
  },
  {
    id: 'TSR-002',
    reportType: 'user',
    targetId: 'USR-198',
    targetDescription: 'Landlord account: Karl Fischer',
    reason: 'Requesting payments outside platform.',
    reportedByUserId: 'USR-015',
    createdAt: '2026-03-06',
    status: 'open',
  },
  {
    id: 'TSR-003',
    reportType: 'listing',
    targetId: 'APT-331',
    targetDescription: 'Hamburg shared room',
    reason: 'Duplicate listing for the same property.',
    reportedByUserId: 'USR-077',
    createdAt: '2026-03-05',
    status: 'resolved',
  },
];
