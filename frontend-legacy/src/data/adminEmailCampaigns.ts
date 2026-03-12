// Aligned with backend email job DTO
export interface AdminEmailCampaignRow {
  id: string;
  name: string;
  segmentName: string;
  sentCount: number;
  openRatePercent: number;
  bounceRatePercent: number;
  lastRunAt: string;
  status: string;
}

export const ADMIN_EMAIL_CAMPAIGNS: AdminEmailCampaignRow[] = [
  {
    id: 'CAM-001',
    name: 'Viewing Request Confirmation',
    segmentName: 'All Applicants',
    sentCount: 1240,
    openRatePercent: 68,
    bounceRatePercent: 1.2,
    lastRunAt: '2026-03-08',
    status: 'active',
  },
  {
    id: 'CAM-002',
    name: 'Viewing + Payment Email',
    segmentName: 'Confirmed Viewers',
    sentCount: 870,
    openRatePercent: 74,
    bounceRatePercent: 0.8,
    lastRunAt: '2026-03-07',
    status: 'active',
  },
  {
    id: 'CAM-003',
    name: 'Viewing Results Ready',
    segmentName: 'Post-Viewing',
    sentCount: 640,
    openRatePercent: 81,
    bounceRatePercent: 0.5,
    lastRunAt: '2026-03-06',
    status: 'active',
  },
  {
    id: 'CAM-004',
    name: 'Monthly Newsletter',
    segmentName: 'All Users',
    sentCount: 3200,
    openRatePercent: 42,
    bounceRatePercent: 2.1,
    lastRunAt: '2026-03-01',
    status: 'paused',
  },
];
