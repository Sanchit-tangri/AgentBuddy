'use client';

import { useCallback, useEffect, useState } from 'react';
import { deleteMemoryItem, fetchMemory } from '@/lib/api/memory';
import type { LearnerProfile, MemoryItemCategory } from '@/types/memory';

/**
 * Fetches and manages the learner's rolling AI memory profile.
 */
export function useLearnerMemory() {
  const [profile, setProfile] = useState<LearnerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshMemory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchMemory();
      setProfile(res.profile);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load learner memory.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMemory();
  }, [refreshMemory]);

  const removeItem = useCallback(
    async (category: MemoryItemCategory, value: string) => {
      try {
        const res = await deleteMemoryItem(category, value);
        setProfile(res.profile);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to remove memory item.'
        );
      }
    },
    []
  );

  return { profile, loading, error, refreshMemory, removeItem };
}
