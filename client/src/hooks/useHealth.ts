'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchHealthStatus } from '@/lib/api/health';
import type { HealthStatus } from '@/types/health';

interface UseHealthState {
  data: HealthStatus | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

/**
 * Polls or fetches the backend /api/health endpoint on mount.
 */
export function useHealth(): UseHealthState {
  const [data, setData] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchHealthStatus();
      setData(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach backend server';
      setError(message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}
