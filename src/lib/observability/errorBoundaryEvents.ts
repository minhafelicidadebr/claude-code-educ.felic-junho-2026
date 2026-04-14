// ============================================
// ERROR BOUNDARY EVENTS — Capture & report UI crashes
// JSON_04: OBSERVABILITY_AND_TELEMETRY
// ============================================

import { logger } from './logger';
import { metrics } from './metrics';

interface ErrorReport {
  componentStack?: string;
  error: string;
  route: string;
  userId?: string;
  timestamp: string;
}

const ERROR_REPORTS: ErrorReport[] = [];

export function captureComponentError(
  error: Error,
  componentStack?: string,
  userId?: string
) {
  const report: ErrorReport = {
    error: error.message,
    componentStack: componentStack?.slice(0, 500),
    route: window.location.pathname,
    userId,
    timestamp: new Date().toISOString(),
  };

  ERROR_REPORTS.push(report);
  if (ERROR_REPORTS.length > 50) ERROR_REPORTS.shift();

  logger.error('ui', 'component_crash', {
    error: error.message,
    route: report.route,
    stack: error.stack?.slice(0, 300),
  });

  metrics.increment('ui.crash', { route: report.route });
}

export function captureUnhandledRejection(reason: unknown) {
  const msg = reason instanceof Error ? reason.message : String(reason);
  logger.error('runtime', 'unhandled_rejection', { message: msg });
  metrics.increment('runtime.unhandled_rejection');
}

export function getRecentErrors(): ErrorReport[] {
  return [...ERROR_REPORTS];
}

/**
 * Install global error handlers (call once at app init)
 */
export function installGlobalErrorHandlers() {
  window.addEventListener('unhandledrejection', (event) => {
    captureUnhandledRejection(event.reason);
  });

  window.addEventListener('error', (event) => {
    logger.error('runtime', 'global_error', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
    });
    metrics.increment('runtime.global_error');
  });
}
