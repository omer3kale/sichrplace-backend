/**
 * useAdminAnalytics — data hook for the Analytics section.
 *
 * Currently returns static seed data.
 *
 * REAL implementation (replace mock body):
 *   const [kpis, setKpis] = useState<AdminAnalyticsKpi[]>([]);
 *   useEffect(() => {
 *     authFetch('/api/admin/analytics/kpis')
 *       .then(r => r.ok ? r.json() : Promise.reject(r))
 *       .then(data => setKpis(data))
 *       .catch(() => setError('Unable to load analytics. Please try again later.'));
 *     // repeat for cities, terms, peakTimes
 *   }, []);
 *
 * Security:
 *   - All /api/admin/… endpoints must be protected by role=ADMIN on the backend.
 *   - Never surface raw user-level rows; only aggregated metrics.
 *   - Use authFetch for automatic token refresh; on TOKEN_REVOKED redirect to /login.
 */
import {
  ADMIN_ANALYTICS_KPIS,
  ADMIN_TOP_CITIES,
  ADMIN_SEARCH_TERMS,
  ADMIN_PEAK_TIMES,
  type AdminAnalyticsKpi,
  type AdminTopCity,
  type AdminSearchTerm,
  type AdminPeakTime,
} from '../data/adminAnalytics';

export interface AdminAnalyticsData {
  kpis: AdminAnalyticsKpi[];
  topCities: AdminTopCity[];
  searchTerms: AdminSearchTerm[];
  peakTimes: AdminPeakTime[];
  /** Safe, generic error message — never a raw server error */
  error: string | null;
}

export function useAdminAnalytics(): AdminAnalyticsData {
  // TODO: replace with authFetch calls when backend is live.
  return {
    kpis: ADMIN_ANALYTICS_KPIS,
    topCities: ADMIN_TOP_CITIES,
    searchTerms: ADMIN_SEARCH_TERMS,
    peakTimes: ADMIN_PEAK_TIMES,
    error: null,
  };
}
