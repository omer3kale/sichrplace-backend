// Endpoint (future): GET /api/applicants/{id}/applications
// DTO: com.sichrplace.backend.dto.BookingApplicationDto
// Mapping: all fields are used directly; no drift from DTO field names.
import { APPLICANT_APPLICATIONS } from '../data/applicantApplications';
import type { ApplicantApplicationRow } from '../data/applicantApplications';

export function useApplicantApplications(): ApplicantApplicationRow[] {
  // TODO: replace with fetch(`${import.meta.env.VITE_API_BASE_URL}/api/applicants/{id}/applications`)
  return APPLICANT_APPLICATIONS;
}
