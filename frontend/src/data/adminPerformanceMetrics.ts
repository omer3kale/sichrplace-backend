// Aligned with backend SystemMetricDto
export interface AdminPerformanceMetric {
  id: string;
  metricName: string;
  currentValue: number;
  unit: string;
  statusLevel?: 'ok' | 'warning' | 'critical';
  /** Positive = increased vs previous snapshot, negative = decreased */
  trendPercent?: number;
  category?: 'cache' | 'database' | 'system';
}

// GET /api/admin/performance/metrics — SystemMetricDto[] (ADMIN only)
export const ADMIN_PERFORMANCE_METRICS: AdminPerformanceMetric[] = [
  { id: 'cache-hit-rate',  metricName: 'Cache Hit Rate',       currentValue: 94,  unit: '%',  statusLevel: 'ok',      trendPercent:  2, category: 'cache' },
  { id: 'avg-query-time',  metricName: 'Avg DB Query Time',    currentValue: 28,  unit: 'ms', statusLevel: 'ok',      trendPercent: -3, category: 'database' },
  { id: 'slow-queries',    metricName: 'Slow Queries (24h)',   currentValue: 3,   unit: '',   statusLevel: 'warning', trendPercent:  2, category: 'database' },
  { id: 'uptime',          metricName: 'System Uptime',        currentValue: 720, unit: 'hrs', statusLevel: 'ok',                        category: 'system' },
  { id: 'error-rate',      metricName: 'Error Rate',           currentValue: 0.4, unit: '%',  statusLevel: 'ok',      trendPercent: -1, category: 'system' },
  { id: 'memory-usage',    metricName: 'Memory Usage',         currentValue: 71,  unit: '%',  statusLevel: 'warning', trendPercent:  5, category: 'system' },
];

