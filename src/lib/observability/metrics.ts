// ============================================
// PLATFORM METRICS — Client-side telemetry
// JSON_04: OBSERVABILITY_AND_TELEMETRY
// ============================================

interface MetricPoint {
  name: string;
  value: number;
  tags: Record<string, string>;
  timestamp: number;
}

const METRICS: MetricPoint[] = [];
const COUNTERS: Map<string, number> = new Map();
const HISTOGRAMS: Map<string, number[]> = new Map();

export const metrics = {
  /** Increment a counter */
  increment(name: string, tags: Record<string, string> = {}, delta = 1) {
    const key = `${name}:${JSON.stringify(tags)}`;
    COUNTERS.set(key, (COUNTERS.get(key) || 0) + delta);
    METRICS.push({ name, value: delta, tags, timestamp: Date.now() });
  },

  /** Record a histogram value (e.g. latency) */
  histogram(name: string, value: number, tags: Record<string, string> = {}) {
    const key = `${name}:${JSON.stringify(tags)}`;
    const arr = HISTOGRAMS.get(key) || [];
    arr.push(value);
    if (arr.length > 1000) arr.shift();
    HISTOGRAMS.set(key, arr);
    METRICS.push({ name, value, tags, timestamp: Date.now() });
  },

  /** Get p50/p95/p99 for a histogram */
  percentiles(name: string, tags: Record<string, string> = {}) {
    const key = `${name}:${JSON.stringify(tags)}`;
    const arr = HISTOGRAMS.get(key) || [];
    if (arr.length === 0) return { p50: 0, p95: 0, p99: 0 };
    const sorted = [...arr].sort((a, b) => a - b);
    return {
      p50: sorted[Math.floor(sorted.length * 0.5)] || 0,
      p95: sorted[Math.floor(sorted.length * 0.95)] || 0,
      p99: sorted[Math.floor(sorted.length * 0.99)] || 0,
    };
  },

  /** Get counter value */
  getCounter(name: string, tags: Record<string, string> = {}) {
    const key = `${name}:${JSON.stringify(tags)}`;
    return COUNTERS.get(key) || 0;
  },

  /** Snapshot all metrics (for admin dashboard) */
  snapshot() {
    return {
      counters: Object.fromEntries(COUNTERS),
      histogramSummaries: Object.fromEntries(
        Array.from(HISTOGRAMS.entries()).map(([k, v]) => [k, {
          count: v.length,
          avg: v.reduce((a, b) => a + b, 0) / (v.length || 1),
          min: Math.min(...v),
          max: Math.max(...v),
        }])
      ),
      recentMetrics: METRICS.slice(-50),
    };
  },
};
