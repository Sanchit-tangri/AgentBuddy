import { apiFetch } from './client';
import type {
  LessonLevel,
  LessonResponse,
  ReviewResponse,
} from '@/types/learn';

export function requestLesson(
  topicId: string,
  language: string,
  level: LessonLevel
): Promise<LessonResponse> {
  return apiFetch<LessonResponse>('/api/learn/explain', {
    method: 'POST',
    body: JSON.stringify({ topicId, language, level }),
  });
}

export function submitCodeReview(
  topicId: string,
  language: string,
  userCode: string
): Promise<ReviewResponse> {
  return apiFetch<ReviewResponse>('/api/learn/review', {
    method: 'POST',
    body: JSON.stringify({ topicId, language, userCode }),
  });
}
