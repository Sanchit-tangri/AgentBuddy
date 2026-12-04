import { apiFetch } from './client';
import type { HealthStatus } from '@/types/health';

/**
 * Fetches the backend service health snapshot.
 */
export function fetchHealthStatus(): Promise<HealthStatus> {
  return apiFetch<HealthStatus>('/api/health', {
    cache: 'no-store',
  });
}
