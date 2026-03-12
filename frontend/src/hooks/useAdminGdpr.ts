// GET /api/admin/gdpr/stats   — AdminGdprStatDto
// GET /api/admin/gdpr/requests — DsarRequestDto[]
import { ADMIN_GDPR_STATS, type AdminGdprStatCard } from '../data/adminGdprStats';
import { ADMIN_GDPR_REQUESTS, type AdminGdprRequestRow } from '../data/adminGdprRequests';

export function useAdminGdpr(): {
  stats: AdminGdprStatCard[];
  requests: AdminGdprRequestRow[];
} {
  return { stats: ADMIN_GDPR_STATS, requests: ADMIN_GDPR_REQUESTS };
}
