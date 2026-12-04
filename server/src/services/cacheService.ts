import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

/**
 * Abstract cache interface so file-based storage can be swapped for PostgreSQL in Phase 5.
 */
export interface ICacheStore {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
}

const DEFAULT_CACHE_FILE = path.resolve(process.cwd(), '.cache', 'ai-cache.json');

export class FileJsonCacheStore implements ICacheStore {
  private readonly filePath: string;

  constructor(filePath: string = DEFAULT_CACHE_FILE) {
    this.filePath = filePath;
  }

  private async readStore(): Promise<Record<string, unknown>> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  private async writeStore(data: Record<string, unknown>): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  async get<T>(key: string): Promise<T | null> {
    const store = await this.readStore();
    return (store[key] as T | undefined) ?? null;
  }

  async set<T>(key: string, value: T): Promise<void> {
    const store = await this.readStore();
    store[key] = value;
    await this.writeStore(store);
  }
}

export const cacheStore: ICacheStore = new FileJsonCacheStore();

export function buildLessonCacheKey(topicId: string, language: string): string {
  return `lesson:${topicId}:${language.toLowerCase()}`;
}

export function hashCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim()).digest('hex');
}

export function buildReviewCacheKey(
  topicId: string,
  language: string,
  userCode: string
): string {
  return `review:${topicId}:${language.toLowerCase()}:${hashCode(userCode)}`;
}

export interface SubmissionValidationResult {
  valid: boolean;
  reason?: string;
}

/**
 * Local pre-validation to prevent wasting AI tokens on empty, trivial, or unchanged starter code.
 */
export function validateCodeSubmission(
  userCode: string,
  starterCode?: string
): SubmissionValidationResult {
  const trimmed = userCode.trim();

  if (!trimmed) {
    return { valid: false, reason: 'Submission is empty. Write your solution first.' };
  }

  if (trimmed.length < 15) {
    return {
      valid: false,
      reason: 'Submission is too short (<15 characters). Write a meaningful attempt before requesting a review.',
    };
  }

  if (starterCode && trimmed === starterCode.trim()) {
    return {
      valid: false,
      reason: 'Code is unchanged from the starter template. Modify the code before submitting.',
    };
  }

  return { valid: true };
}
