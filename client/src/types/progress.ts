export type RankTitle = 'Novice' | 'Apprentice' | 'Builder' | 'Senior';

export interface ProgressState {
  xp: number;
  completedTopicIds: string[];
  completedQuizIds?: string[];
}
