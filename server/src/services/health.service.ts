import { HealthStatus } from '../types/health.types';

/**
 * Returns the current health snapshot of the backend service.
 */
export function getHealthStatus(): HealthStatus {
  return {
    status: 'ok',
    service: 'learning-app-server',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  };
}
