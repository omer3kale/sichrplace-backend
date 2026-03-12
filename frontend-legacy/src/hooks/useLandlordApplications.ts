// Endpoint (future): GET /api/landlords/{id}/applications
// DTO: com.sichrplace.backend.dto.BookingApplicationDto
// Mapping: id, apartmentTitle, tenantName, status, updatedAt match DTO fields exactly.
import { LANDLORD_APPLICATION_SUMMARIES } from '../data/landlordApplications';
import type { LandlordApplicationSummary } from '../data/landlordApplications';

export function useLandlordApplications(): LandlordApplicationSummary[] {
  return LANDLORD_APPLICATION_SUMMARIES;
}
