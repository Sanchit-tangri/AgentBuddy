import { MemoryPatch } from './learner';

export type LessonLevel = 'beginner' | 'intermediate' | 'quick-syntax';

export interface ExplainRequestBody {
  topicId: string;
  language: string;
  level?: LessonLevel;
  userId?: string;
}

export interface LessonResponse {
  topicId: string;
  topicTitle: string;
  language: string;
  level: LessonLevel;
  gfgUrl: string;
  content: string;
  cached: boolean;
}

export interface ReviewRequestBody {
  topicId: string;
  language: string;
  userCode: string;
  userId?: string;
}

export interface CodeReviewResult {
  passed: boolean;
  bugs: string[];
  syntaxFeedback: string;
  cleanCodeSuggestion: string;
  seniorHabits: string[];
  refactoredCode: string;
  memoryPatch?: MemoryPatch;
}

export interface ReviewResponse extends CodeReviewResult {
  topicId: string;
  language: string;
  cached: boolean;
}
