import { apiFetch } from './client';
import type { MemoryItemCategory, MemoryResponse } from '@/types/memory';

export function fetchMemory(): Promise<MemoryResponse> {
  return apiFetch<MemoryResponse>('/api/memory', {
    cache: 'no-store',
  });
}

export function deleteMemoryItem(
  category: MemoryItemCategory,
  value: string
): Promise<MemoryResponse> {
  return apiFetch<MemoryResponse>('/api/memory/item', {
    method: 'DELETE',
    body: JSON.stringify({ category, value }),
  });
}
