/**
 * adminAnalytics.ts — Static seed data aligned with analytics-dashboard.html.
 *
 * Backend contracts:
 *   GET /api/admin/analytics/kpis         → AdminAnalyticsKpi[]     (ADMIN only)
 *   GET /api/admin/analytics/top-cities   → AdminTopCity[]          (ADMIN only)
 *   GET /api/admin/analytics/search-terms → AdminSearchTerm[]       (ADMIN only)
 *   GET /api/admin/analytics/peak-times   → AdminPeakTime[]         (ADMIN only)
 *
 * Security notes:
 *   - All endpoints must be protected by role=ADMIN check on backend.
 *   - Return only aggregated/anonymised data; no user-identifying rows.
 *   - Pagination required when returning > 50 rows (backend responsibility).
 */

export interface AdminAnalyticsKpi {
  id: string;
  label: string;
  value: string | number;
  /** Positive = up, negative = down, undefined = no trend */
  trendPercent?: number;
  statusLevel?: 'ok' | 'warning' | 'critical';
}

export interface AdminTopCity {
  name: string;
  /** Share of search/listing activity 0-100 */
  popularityPercent: number;
  newListings: number;
  activeSearchers: number;
}

export interface AdminSearchTerm {
  query: string;
  count: number;
}

export interface AdminPeakTime {
  label: string; // e.g. "Mon 18:00–20:00"
  activityScore: number; // 0-100 relative index
}

// ---------------------------------------------------------------------------
// KPIs
// ---------------------------------------------------------------------------
export const ADMIN_ANALYTICS_KPIS: AdminAnalyticsKpi[] = [
  { id: 'active-users',    label: 'Active Users (30d)',    value: 2_610, trendPercent:  8,  statusLevel: 'ok' },
  { id: 'new-signups',     label: 'New Signups (7d)',       value: 143,   trendPercent:  3,  statusLevel: 'ok' },
  { id: 'conversion-rate', label: 'Viewing → Lease Rate',  value: '74%', trendPercent:  2,  statusLevel: 'ok' },
  { id: 'total-searches',  label: 'Total Searches (30d)',  value: 8_342, trendPercent:  12, statusLevel: 'ok' },
  { id: 'match-rate',      label: 'Match Success Rate',    value: '74%', trendPercent:  1,  statusLevel: 'ok' },
  { id: 'avg-response',    label: 'Avg Search Response',   value: '142 ms', trendPercent: -4, statusLevel: 'ok' },
];

// ---------------------------------------------------------------------------
// Top cities — no user-level PII, only aggregate signals
// ---------------------------------------------------------------------------
export const ADMIN_TOP_CITIES: AdminTopCity[] = [
  { name: 'Berlin',    popularityPercent: 38, newListings: 31, activeSearchers: 990 },
  { name: 'Munich',    popularityPercent: 27, newListings: 22, activeSearchers: 704 },
  { name: 'Hamburg',   popularityPercent: 18, newListings: 14, activeSearchers: 469 },
  { name: 'Frankfurt', popularityPercent: 11, newListings:  9, activeSearchers: 287 },
  { name: 'Cologne',   popularityPercent:  6, newListings:  5, activeSearchers: 156 },
];

// ---------------------------------------------------------------------------
// Popular search terms — no PII
// ---------------------------------------------------------------------------
export const ADMIN_SEARCH_TERMS: AdminSearchTerm[] = [
  { query: 'Berlin 2-Zimmer',      count: 412 },
  { query: 'Hamburg furnished',    count: 287 },
  { query: 'Munich under 1500',    count: 253 },
  { query: 'Cologne pet friendly', count: 198 },
  { query: 'Frankfurt WG',         count: 174 },
];

// ---------------------------------------------------------------------------
// Peak activity windows (aggregated, no user identity)
// ---------------------------------------------------------------------------
export const ADMIN_PEAK_TIMES: AdminPeakTime[] = [
  { label: 'Mon–Fri  08:00–10:00', activityScore: 72 },
  { label: 'Mon–Fri  12:00–14:00', activityScore: 85 },
  { label: 'Mon–Fri  18:00–21:00', activityScore: 100 },
  { label: 'Sat–Sun  10:00–13:00', activityScore: 91 },
  { label: 'Sat–Sun  15:00–18:00', activityScore: 78 },
];
