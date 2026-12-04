export type ModelTier = 'fast' | 'coding' | 'architect';

export interface Topic {
  id: string;
  trackId: string;
  title: string;
  summary: string;
  gfgUrl: string;
  problemStatement: string;
  supportedLanguages: string[];
  starterCode: Record<string, string>;
  locked?: boolean;
}

export interface Track {
  id: string;
  title: string;
  description: string;
  recommendedTier: ModelTier;
  locked?: boolean;
  topics: Topic[];
}

export interface CurriculumResponse {
  tracks: Track[];
}
