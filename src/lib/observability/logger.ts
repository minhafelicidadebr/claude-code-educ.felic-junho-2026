// ============================================
// PLATFORM LOGGER — Structured observability
// JSON_04: OBSERVABILITY_AND_TELEMETRY
// ============================================

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  domain: string;
  event: string;
  message?: string;
  metadata?: Record<string, unknown>;
  userId?: string;
  timestamp: string;
  duration_ms?: number;
}

const LOG_BUFFER: LogEntry[] = [];
const MAX_BUFFER = 100;

function createEntry(
  level: LogLevel,
  domain: string,
  event: string,
  metadata?: Record<string, unknown>
): LogEntry {
  return {
    level,
    domain,
    event,
    metadata,
    timestamp: new Date().toISOString(),
  };
}

function emit(entry: LogEntry) {
  LOG_BUFFER.push(entry);
  if (LOG_BUFFER.length > MAX_BUFFER) LOG_BUFFER.shift();

  const prefix = `[${entry.domain}:${entry.event}]`;
  switch (entry.level) {
    case 'error': console.error(prefix, entry.metadata || ''); break;
    case 'warn': console.warn(prefix, entry.metadata || ''); break;
    case 'info': console.info(prefix, entry.metadata || ''); break;
    default: console.debug(prefix, entry.metadata || '');
  }
}

export const logger = {
  debug: (domain: string, event: string, meta?: Record<string, unknown>) =>
    emit(createEntry('debug', domain, event, meta)),

  info: (domain: string, event: string, meta?: Record<string, unknown>) =>
    emit(createEntry('info', domain, event, meta)),

  warn: (domain: string, event: string, meta?: Record<string, unknown>) =>
    emit(createEntry('warn', domain, event, meta)),

  error: (domain: string, event: string, meta?: Record<string, unknown>) =>
    emit(createEntry('error', domain, event, meta)),

  /** Measure async operation duration */
  async timed<T>(domain: string, event: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = Math.round(performance.now() - start);
      emit({ ...createEntry('info', domain, event, { duration_ms: duration }), duration_ms: duration });
      return result;
    } catch (err) {
      const duration = Math.round(performance.now() - start);
      emit({ ...createEntry('error', domain, `${event}_failed`, { duration_ms: duration, error: String(err) }), duration_ms: duration });
      throw err;
    }
  },

  /** Get recent log buffer for debugging */
  getBuffer: () => [...LOG_BUFFER],

  /** Flush buffer (for admin dashboards) */
  flush: () => {
    const entries = [...LOG_BUFFER];
    LOG_BUFFER.length = 0;
    return entries;
  },
};
