import { Track, Topic } from '../../types/curriculum.types';
import { csCoreTrack } from './csCore';
import { fullstackWebTrack } from './fullstackWeb';
import { systemDesignTrack } from './systemDesign';

export const CURRICULUM_TRACKS: Track[] = [
  csCoreTrack,
  fullstackWebTrack,
  systemDesignTrack,
];

/**
 * Finds a topic across all curriculum tracks by its unique ID.
 */
export function findTopicById(topicId: string): Topic | undefined {
  for (const track of CURRICULUM_TRACKS) {
    const found = track.topics.find((topic) => topic.id === topicId);
    if (found) return found;
  }
  return undefined;
}
