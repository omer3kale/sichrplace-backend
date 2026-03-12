import type { BookingRequest } from '../types/domain';

// GET /api/booking-requests — BookingRequestDto[]
export const MOCK_BOOKING_REQUESTS: BookingRequest[] = [
  {
    id: 'BR-001',
    apartmentId: 'APT-101',
    applicantId: 'USR-001',
    preferredMoveInDate: '2026-04-01',
    preferredMoveOutDate: '2027-03-31',
    stayDurationFlexible: true,
    adults: 1,
    children: 0,
    pets: false,
    reasonForStay: 'Work relocation to Berlin.',
    payerType: 'self',
    payerDetails: '',
    status: 'pending',
  },
];
