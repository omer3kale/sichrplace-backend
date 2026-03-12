// GET /api/admin/stats — AdminStatsDto
import { ADMIN_STATS, type AdminStatCard } from '../data/adminStats';

export function useAdminStats(): AdminStatCard[] {
  return ADMIN_STATS;
}
