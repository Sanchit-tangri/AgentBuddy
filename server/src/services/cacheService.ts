import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { getPool } from '../db/pool';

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

export class PostgresCacheStore implements ICacheStore {
  async get<T>(key: string): Promise<T | null> {
    const pool = getPool();
    if (!pool) return null;

    if (key.startsWith('lesson:')) {
      const res = await pool.query<{ content: string }>(
        'SELECT content FROM lesson_cache WHERE cache_key = $1',
        [key]
      );
      const raw = res.rows[0]?.content;
      if (!raw) return null;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return raw as unknown as T;
      }
    }

    if (key.startsWith('review:')) {
      const res = await pool.query<{ review_json: T }>(
        'SELECT review_json FROM code_submissions WHERE cache_key = $1',
        [key]
      );
      return res.rows[0]?.review_json ?? null;
    }

    return null;
  }

  async set<T>(key: string, value: T): Promise<void> {
    const pool = getPool();
    if (!pool) return;

    const parts = key.split(':');
    if (key.startsWith('lesson:') && parts.length >= 3) {
      const topicId = parts[parts.length - 2];
      const language = parts[parts.length - 1];
      const serialized =
        typeof value === 'string' ? value : JSON.stringify(value);
      await pool.query(
        `INSERT INTO lesson_cache (cache_key, topic_id, language, content)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (cache_key) DO UPDATE SET content = EXCLUDED.content`,
        [key, topicId, language, serialized]
      );
      return;
    }

    if (key.startsWith('review:') && parts.length >= 4) {
      const [, topicId, language, codeHash] = parts;
      const passed = Boolean((value as { passed?: boolean })?.passed);
      await pool.query(
        `INSERT INTO code_submissions (cache_key, user_id, topic_id, language, code_hash, passed, review_json)
         VALUES ($1, 'default', $2, $3, $4, $5, $6)
         ON CONFLICT (cache_key) DO NOTHING`,
        [key, topicId, language, codeHash, passed, JSON.stringify(value)]
      );
    }
  }
}

const fileCacheStore = new FileJsonCacheStore();
const pgCacheStore = new PostgresCacheStore();

export const cacheStore: ICacheStore = {
  get: <T>(key: string) =>
    getPool() ? pgCacheStore.get<T>(key) : fileCacheStore.get<T>(key),
  set: <T>(key: string, value: T) =>
    getPool() ? pgCacheStore.set<T>(key, value) : fileCacheStore.set<T>(key, value),
};

export function buildLessonCacheKey(topicId: string, language: string): string {
  return `lesson:v2:${topicId}:${language.toLowerCase()}`;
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
