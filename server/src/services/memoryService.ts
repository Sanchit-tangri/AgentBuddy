import fs from 'fs/promises';
import path from 'path';
import { getPool } from '../db/pool';
import {
  LearnerLevel,
  LearnerProfile,
  MemoryItemCategory,
  MemoryPatch,
} from '../types/learner';

const MAX_TRAIT_ITEMS = 5;
const MAX_SUMMARY_WORDS = 100;
const DEFAULT_MEMORY_FILE = path.resolve(
  process.cwd(),
  '.cache',
  'learner-memory.json'
);

/**
 * Abstract persistence interface so file-based storage can be swapped for PostgreSQL in Phase 5.
 */
export interface ILearnerMemoryStore {
  get(userId: string): Promise<LearnerProfile | null>;
  set(userId: string, profile: LearnerProfile): Promise<void>;
}

export class FileJsonMemoryStore implements ILearnerMemoryStore {
  private readonly filePath: string;

  constructor(filePath: string = DEFAULT_MEMORY_FILE) {
    this.filePath = filePath;
  }

  private async readAll(): Promise<Record<string, LearnerProfile>> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(raw) as Record<string, LearnerProfile>;
    } catch {
      return {};
    }
  }

  private async writeAll(data: Record<string, LearnerProfile>): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  async get(userId: string): Promise<LearnerProfile | null> {
    const all = await this.readAll();
    return all[userId] ?? null;
  }

  async set(userId: string, profile: LearnerProfile): Promise<void> {
    const all = await this.readAll();
    all[userId] = profile;
    await this.writeAll(all);
  }
}

export class PostgresMemoryStore implements ILearnerMemoryStore {
  async get(userId: string): Promise<LearnerProfile | null> {
    const pool = getPool();
    if (!pool) return null;

    const res = await pool.query<{
      completed_topics: string[];
      preferred_languages: string[];
      strengths: string[];
      weaknesses: string[];
      recurring_habits_to_fix: string[];
      current_level: LearnerLevel;
      recent_summary: string;
    }>(
      `SELECT completed_topics, preferred_languages, strengths, weaknesses,
              recurring_habits_to_fix, current_level, recent_summary
       FROM learner_profiles WHERE user_id = $1`,
      [userId]
    );

    const row = res.rows[0];
    if (!row) return null;

    return {
      completedTopics: row.completed_topics,
      preferredLanguages: row.preferred_languages,
      strengths: row.strengths,
      weaknesses: row.weaknesses,
      recurringHabitsToFix: row.recurring_habits_to_fix,
      currentLevel: row.current_level,
      recentSummary: row.recent_summary,
    };
  }

  async set(userId: string, profile: LearnerProfile): Promise<void> {
    const pool = getPool();
    if (!pool) return;

    await pool.query(
      'INSERT INTO users (id) VALUES ($1) ON CONFLICT (id) DO NOTHING',
      [userId]
    );

    await pool.query(
      `INSERT INTO learner_profiles (
         user_id, completed_topics, preferred_languages, strengths,
         weaknesses, recurring_habits_to_fix, current_level, recent_summary, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         completed_topics = EXCLUDED.completed_topics,
         preferred_languages = EXCLUDED.preferred_languages,
         strengths = EXCLUDED.strengths,
         weaknesses = EXCLUDED.weaknesses,
         recurring_habits_to_fix = EXCLUDED.recurring_habits_to_fix,
         current_level = EXCLUDED.current_level,
         recent_summary = EXCLUDED.recent_summary,
         updated_at = NOW()`,
      [
        userId,
        profile.completedTopics,
        profile.preferredLanguages,
        profile.strengths,
        profile.weaknesses,
        profile.recurringHabitsToFix,
        profile.currentLevel,
        profile.recentSummary,
      ]
    );

    for (const topicId of profile.completedTopics) {
      await pool.query(
        `INSERT INTO progress (user_id, topic_id, xp)
         VALUES ($1, $2, 50)
         ON CONFLICT (user_id, topic_id) DO NOTHING`,
        [userId, topicId]
      );
    }
  }
}

const fileMemoryStore = new FileJsonMemoryStore();
const pgMemoryStore = new PostgresMemoryStore();

export const memoryStore: ILearnerMemoryStore = {
  get: (userId: string) =>
    getPool() ? pgMemoryStore.get(userId) : fileMemoryStore.get(userId),
  set: (userId: string, profile: LearnerProfile) =>
    getPool()
      ? pgMemoryStore.set(userId, profile)
      : fileMemoryStore.set(userId, profile),
};

function createDefaultProfile(): LearnerProfile {
  return {
    completedTopics: [],
    preferredLanguages: [],
    strengths: [],
    weaknesses: [],
    recurringHabitsToFix: [],
    currentLevel: 'beginner',
    recentSummary: 'New learner starting CS and Full-Stack fundamentals.',
  };
}

function mergeUnique(
  existing: string[],
  addition?: string,
  maxItems?: number
): string[] {
  const cleaned = addition?.trim();
  if (!cleaned) return existing;

  const filtered = existing.filter(
    (item) => item.toLowerCase() !== cleaned.toLowerCase()
  );
  const updated = [...filtered, cleaned];
  return maxItems ? updated.slice(-maxItems) : updated;
}

function removeItem(existing: string[], target?: string): string[] {
  const cleaned = target?.trim();
  if (!cleaned) return existing;
  return existing.filter(
    (item) => item.toLowerCase() !== cleaned.toLowerCase()
  );
}

function truncateWords(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return `${words.slice(0, maxWords).join(' ')}...`;
}

function computeLevel(completedCount: number): LearnerLevel {
  if (completedCount >= 8) return 'advanced';
  if (completedCount >= 4) return 'intermediate';
  return 'beginner';
}

export interface ProfileUpdateMeta {
  completedTopic?: string;
  language?: string;
  topicTitle?: string;
  passed?: boolean;
}

/**
 * Returns the learner's profile, creating a default one in memory if none exists yet.
 */
export async function getProfile(
  userId: string = 'default'
): Promise<LearnerProfile> {
  const existing = await memoryStore.get(userId);
  return existing ?? createDefaultProfile();
}

/**
 * Merges a piggybacked MemoryPatch (and optional submission metadata) into the learner's profile.
 * Deduplicates, caps trait arrays to 5 items, and persists to storage.
 */
export async function updateProfile(
  userId: string = 'default',
  memoryPatch?: MemoryPatch,
  meta?: ProfileUpdateMeta
): Promise<LearnerProfile> {
  const profile = await getProfile(userId);

  let strengths = mergeUnique(
    profile.strengths,
    memoryPatch?.newStrength,
    MAX_TRAIT_ITEMS
  );
  let weaknesses = removeItem(
    profile.weaknesses,
    memoryPatch?.resolvedWeakness
  );
  weaknesses = mergeUnique(
    weaknesses,
    memoryPatch?.newWeakness,
    MAX_TRAIT_ITEMS
  );
  const recurringHabitsToFix = mergeUnique(
    profile.recurringHabitsToFix,
    memoryPatch?.habitNote,
    MAX_TRAIT_ITEMS
  );

  const preferredLanguages = mergeUnique(
    profile.preferredLanguages,
    meta?.language
  );
  const completedTopics =
    meta?.passed && meta.completedTopic
      ? mergeUnique(profile.completedTopics, meta.completedTopic)
      : profile.completedTopics;

  const currentLevel = computeLevel(completedTopics.length);

  let summaryNote = profile.recentSummary;
  if (meta?.topicTitle) {
    const statusText = meta.passed ? 'passed' : 'practiced';
    const focus = memoryPatch?.newWeakness || memoryPatch?.habitNote;
    summaryNote = focus
      ? `Recently ${statusText} ${meta.topicTitle} (${meta.language ?? 'code'}); focus on: ${focus}.`
      : `Recently ${statusText} ${meta.topicTitle} (${meta.language ?? 'code'}).`;
  }

  const updated: LearnerProfile = {
    completedTopics,
    preferredLanguages,
    strengths,
    weaknesses,
    recurringHabitsToFix,
    currentLevel,
    recentSummary: truncateWords(summaryNote, MAX_SUMMARY_WORDS),
  };

  await memoryStore.set(userId, updated);
  return updated;
}

/**
 * Removes a single item from a list field on the learner's profile.
 */
export async function removeProfileItem(
  userId: string = 'default',
  category: MemoryItemCategory,
  value: string
): Promise<LearnerProfile> {
  const profile = await getProfile(userId);
  const updated: LearnerProfile = {
    ...profile,
    [category]: removeItem(profile[category], value),
  };
  await memoryStore.set(userId, updated);
  return updated;
}

/**
 * Formats the learner profile into a compact ~150-token rolling context block.
 */
export async function buildContextBlock(
  userId: string = 'default'
): Promise<string> {
  const p = await getProfile(userId);
  const fmt = (arr: string[]) => (arr.length > 0 ? arr.join(', ') : 'none');

  return [
    `[Learner Context]`,
    `Level: ${p.currentLevel} | Completed: ${fmt(p.completedTopics)} | Languages: ${fmt(p.preferredLanguages)}`,
    `Strengths: ${fmt(p.strengths)}`,
    `Weaknesses: ${fmt(p.weaknesses)}`,
    `Habits to fix: ${fmt(p.recurringHabitsToFix)}`,
    `Summary: ${p.recentSummary}`,
  ].join('\n');
}
