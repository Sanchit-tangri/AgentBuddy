'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ProgressState, RankTitle } from '@/types/progress';

const STORAGE_KEY = 'axiom_study_progress_v1';

const DEFAULT_PROGRESS: ProgressState = {
  xp: 0,
  completedTopicIds: [],
  completedQuizIds: [],
};

function computeRank(xp: number): {
  rank: RankTitle;
  nextThreshold: number;
  percent: number;
} {
  if (xp >= 500) {
    return { rank: 'Senior', nextThreshold: 500, percent: 100 };
  }
  if (xp >= 250) {
    return {
      rank: 'Builder',
      nextThreshold: 500,
      percent: Math.round(((xp - 250) / 250) * 100),
    };
  }
  if (xp >= 100) {
    return {
      rank: 'Apprentice',
      nextThreshold: 250,
      percent: Math.round(((xp - 100) / 150) * 100),
    };
  }
  return {
    rank: 'Novice',
    nextThreshold: 100,
    percent: Math.round((xp / 100) * 100),
  };
}

/**
 * Manages learner XP, rank, and completed topic IDs in localStorage.
 */
export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(DEFAULT_PROGRESS);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        setProgress({
          xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
          completedTopicIds: Array.isArray(parsed.completedTopicIds)
            ? parsed.completedTopicIds
            : [],
          completedQuizIds: Array.isArray(parsed.completedQuizIds)
            ? parsed.completedQuizIds
            : [],
        });
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const persist = useCallback((next: ProgressState) => {
    setProgress(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const awardTopicPass = useCallback(
    (topicId: string): { xpEarned: number; firstTime: boolean } => {
      const firstTime = !progress.completedTopicIds.includes(topicId);
      const xpEarned = firstTime ? 50 : 10;
      const next: ProgressState = {
        ...progress,
        xp: progress.xp + xpEarned,
        completedTopicIds: firstTime
          ? [...progress.completedTopicIds, topicId]
          : progress.completedTopicIds,
      };
      persist(next);
      return { xpEarned, firstTime };
    },
    [persist, progress]
  );

  const awardQuizBonus = useCallback(
    (topicId: string, score: number, total: number): number => {
      const completedQuizzes = progress.completedQuizIds ?? [];
      if (completedQuizzes.includes(topicId) || score < Math.ceil(total / 2)) {
        return 0;
      }
      const xpEarned = 20;
      persist({
        ...progress,
        xp: progress.xp + xpEarned,
        completedQuizIds: [...completedQuizzes, topicId],
      });
      return xpEarned;
    },
    [persist, progress]
  );

  const { rank, nextThreshold, percent } = computeRank(progress.xp);

  return {
    xp: progress.xp,
    completedTopicIds: progress.completedTopicIds,
    rank,
    nextThreshold,
    percent,
    awardTopicPass,
    awardQuizBonus,
  };
}
