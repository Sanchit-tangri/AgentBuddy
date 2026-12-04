export type LessonLevel = 'beginner' | 'intermediate' | 'quick-syntax';

export interface LessonResponse {
  topicId: string;
  topicTitle: string;
  language: string;
  level: LessonLevel;
  gfgUrl: string;
  content: string;
  cached: boolean;
}

export interface MemoryPatch {
  newStrength?: string;
  newWeakness?: string;
  resolvedWeakness?: string;
  habitNote?: string;
}

export interface ReviewResponse {
  topicId: string;
  language: string;
  cached: boolean;
  passed: boolean;
  bugs: string[];
  syntaxFeedback: string;
  cleanCodeSuggestion: string;
  seniorHabits: string[];
  refactoredCode: string;
  memoryPatch?: MemoryPatch;
}
