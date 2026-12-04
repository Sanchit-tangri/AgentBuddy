import { apiFetch } from './client';
import type { CurriculumResponse } from '@/types/curriculum';

export function fetchCurriculum(): Promise<CurriculumResponse> {
  return apiFetch<CurriculumResponse>('/api/curriculum', {
    cache: 'no-store',
  });
}
