// Field names mirror ApartmentDto exactly to prevent drift.
// Backend DTO: com.sichrplace.backend.dto.ApartmentDto
export interface LandlordListingRow {
  id: string;
  title: string;
  city: string;
  status: string;
  totalRent: number;
  rooms: number;
  size: number;
  applicationsCount: number;
  updatedAt: string;
}

export const LANDLORD_LISTINGS: LandlordListingRow[] = [
  {
    id: '101',
    title: 'Bright 2-Room Flat, Mitte',
    city: 'Berlin',
    status: 'ACTIVE',
    totalRent: 1250,
    rooms: 2,
    size: 62,
    applicationsCount: 5,
    updatedAt: '2026-03-01T09:00:00Z',
  },
  {
    id: '102',
    title: 'Modern Studio near Alster',
    city: 'Hamburg',
    status: 'ACTIVE',
    totalRent: 890,
    rooms: 1,
    size: 38,
    applicationsCount: 4,
    updatedAt: '2026-03-03T14:30:00Z',
  },
  {
    id: '103',
    title: 'Spacious 3-Room Family Apartment',
    city: 'Munich',
    status: 'PAUSED',
    totalRent: 1750,
    rooms: 3,
    size: 95,
    applicationsCount: 2,
    updatedAt: '2026-02-20T11:15:00Z',
  },
  {
    id: '104',
    title: 'Cozy WG Room in Altstadt',
    city: 'Cologne',
    status: 'ACTIVE',
    totalRent: 650,
    rooms: 1,
    size: 22,
    applicationsCount: 1,
    updatedAt: '2026-03-07T16:00:00Z',
  },
];
