export type LearnerLevel = 'beginner' | 'intermediate' | 'advanced';

export interface LearnerProfile {
  completedTopics: string[];
  preferredLanguages: string[];
  /** Max 5 items */
  strengths: string[];
  /** Max 5 items */
  weaknesses: string[];
  /** Max 5 items */
  recurringHabitsToFix: string[];
  currentLevel: LearnerLevel;
  /** Max 100 words */
  recentSummary: string;
}

export interface MemoryPatch {
  newStrength?: string;
  newWeakness?: string;
  resolvedWeakness?: string;
  habitNote?: string;
}

export type MemoryItemCategory =
  | 'completedTopics'
  | 'preferredLanguages'
  | 'strengths'
  | 'weaknesses'
  | 'recurringHabitsToFix';
