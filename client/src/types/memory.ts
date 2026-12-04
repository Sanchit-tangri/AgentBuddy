export type LearnerLevel = 'beginner' | 'intermediate' | 'advanced';

export interface LearnerProfile {
  completedTopics: string[];
  preferredLanguages: string[];
  strengths: string[];
  weaknesses: string[];
  recurringHabitsToFix: string[];
  currentLevel: LearnerLevel;
  recentSummary: string;
}

export type MemoryItemCategory =
  | 'completedTopics'
  | 'preferredLanguages'
  | 'strengths'
  | 'weaknesses'
  | 'recurringHabitsToFix';

export interface MemoryResponse {
  userId: string;
  profile: LearnerProfile;
  contextBlock?: string;
}
