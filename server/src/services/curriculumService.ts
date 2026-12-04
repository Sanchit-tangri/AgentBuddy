import { CURRICULUM_TRACKS, findTopicById } from '../data/curriculum';
import { Topic, Track } from '../types/curriculum.types';

/**
 * Returns all curriculum tracks (CS Core, Full-Stack Web, and locked System Design stub).
 */
export function getCurriculumTracks(): Track[] {
  return CURRICULUM_TRACKS;
}

/**
 * Looks up a single topic by ID.
 */
export function getTopicById(topicId: string): Topic | undefined {
  return findTopicById(topicId);
}
