// GET /api/admin/trust-safety/reports — TrustSafetyReportDto[]
import { ADMIN_TRUST_SAFETY_REPORTS, type AdminTrustSafetyReport } from '../data/adminTrustSafety';

export function useTrustAndSafety(): AdminTrustSafetyReport[] {
  return ADMIN_TRUST_SAFETY_REPORTS;
}
