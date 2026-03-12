// GET /api/admin/performance/metrics  — PerformanceMetricDto[]
// GET /api/admin/performance/incidents — IncidentDto[]
import { ADMIN_PERFORMANCE_METRICS, type AdminPerformanceMetric } from '../data/adminPerformanceMetrics';
import { ADMIN_INCIDENTS, type AdminIncidentRow } from '../data/adminIncidents';

export function useAdminPerformance(): {
  metrics: AdminPerformanceMetric[];
  incidents: AdminIncidentRow[];
} {
  return { metrics: ADMIN_PERFORMANCE_METRICS, incidents: ADMIN_INCIDENTS };
}
