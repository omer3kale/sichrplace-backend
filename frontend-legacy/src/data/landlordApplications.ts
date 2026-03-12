// Field names mirror BookingApplicationDto exactly to prevent drift.
// Backend DTO: com.sichrplace.backend.dto.BookingApplicationDto
export interface LandlordApplicationSummary {
  id: string;
  apartmentTitle: string;
  tenantName: string;
  status: string;
  updatedAt: string;
}

export const LANDLORD_APPLICATION_SUMMARIES: LandlordApplicationSummary[] = [
  { id: '1', apartmentTitle: 'Bright 2-Room Flat, Mitte',         tenantName: 'Anna Schulz',    status: 'PENDING',  updatedAt: '2026-03-08T10:00:00' },
  { id: '2', apartmentTitle: 'Bright 2-Room Flat, Mitte',         tenantName: 'Luca Fischer',   status: 'PENDING',  updatedAt: '2026-03-07T15:20:00' },
  { id: '3', apartmentTitle: 'Modern Studio near Alster',         tenantName: 'Maria Gomez',    status: 'APPROVED', updatedAt: '2026-03-05T09:30:00' },
  { id: '4', apartmentTitle: 'Spacious 3-Room Family Apartment',  tenantName: 'Thomas Berger',  status: 'DECLINED', updatedAt: '2026-02-28T13:00:00' },
  { id: '5', apartmentTitle: 'Cozy WG Room in Altstadt',          tenantName: 'Sophie Klein',   status: 'PENDING',  updatedAt: '2026-03-08T08:45:00' },
];
