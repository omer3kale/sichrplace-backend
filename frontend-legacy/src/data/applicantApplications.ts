// Field names mirror BookingApplicationDto exactly to prevent drift.
// Backend DTO: com.sichrplace.backend.dto.BookingApplicationDto
export interface ApplicantApplicationRow {
  id: string;
  apartmentTitle: string;
  apartmentCity: string;
  tenantName: string;
  preferredMoveInDate: string;
  preferredMoveOutDate: string;
  reason: string;
  habits: string;
  payer: string;
  status: string;
  updatedAt: string;
}

export const APPLICANT_APPLICATIONS: ApplicantApplicationRow[] = [
  {
    id: '1',
    apartmentTitle: 'Sunny 2-Room Flat',
    apartmentCity: 'Berlin',
    tenantName: 'Max Mustermann',
    preferredMoveInDate: '2026-04-01',
    preferredMoveOutDate: '2027-03-31',
    reason: 'Relocating for work',
    habits: 'Non-smoker, no pets',
    payer: 'Self',
    status: 'PENDING',
    updatedAt: '2026-03-01T10:00:00',
  },
  {
    id: '2',
    apartmentTitle: 'Modern Studio',
    apartmentCity: 'Hamburg',
    tenantName: 'Max Mustermann',
    preferredMoveInDate: '2026-05-01',
    preferredMoveOutDate: '2027-04-30',
    reason: 'University studies',
    habits: 'Quiet, works from home',
    payer: 'Parents',
    status: 'APPROVED',
    updatedAt: '2026-03-05T14:30:00',
  },
  {
    id: '3',
    apartmentTitle: 'Cosy WG Room',
    apartmentCity: 'Munich',
    tenantName: 'Max Mustermann',
    preferredMoveInDate: '2026-06-01',
    preferredMoveOutDate: '2026-12-31',
    reason: 'Short-term assignment',
    habits: 'Sports, tidy',
    payer: 'Self',
    status: 'DECLINED',
    updatedAt: '2026-02-28T09:15:00',
  },
];
