export type LessonLevel = 'beginner' | 'intermediate' | 'quick-syntax';

export interface LessonCard {
  title: string;
  explanation: string;
  example: string;
  codeSnippet: string;
}

export interface McqQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonResponse {
  topicId: string;
  topicTitle: string;
  language: string;
  level: LessonLevel;
  gfgUrl: string;
  cards: LessonCard[];
  mcqs: McqQuestion[];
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
