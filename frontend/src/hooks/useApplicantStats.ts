// Endpoint (future): GET /api/applicants/{id}/stats (derived from booking applications)
import { APPLICANT_STATS } from '../data/applicantStats';
import type { ApplicantStatCard } from '../data/applicantStats';

export function useApplicantStats(): ApplicantStatCard[] {
  return APPLICANT_STATS;
}
