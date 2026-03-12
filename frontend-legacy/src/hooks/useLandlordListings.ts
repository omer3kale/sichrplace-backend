// Endpoint (future): GET /api/landlords/{id}/listings
// DTO: com.sichrplace.backend.dto.ApartmentDto
// Mapping: id, title, city, status, totalRent, rooms, size, updatedAt match DTO fields exactly.
import { LANDLORD_LISTINGS } from '../data/landlordListings';
import type { LandlordListingRow } from '../data/landlordListings';

export function useLandlordListings(): LandlordListingRow[] {
  return LANDLORD_LISTINGS;
}
