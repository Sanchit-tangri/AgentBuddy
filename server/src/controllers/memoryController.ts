import { Request, Response } from 'express';
import {
  buildContextBlock,
  getProfile,
  removeProfileItem,
} from '../services/memoryService';
import { MemoryItemCategory } from '../types/learner';

const VALID_CATEGORIES: MemoryItemCategory[] = [
  'completedTopics',
  'preferredLanguages',
  'strengths',
  'weaknesses',
  'recurringHabitsToFix',
];

/**
 * Handles GET /api/memory
 */
export async function handleGetMemory(
  req: Request,
  res: Response
): Promise<void> {
  const userId =
    typeof req.query.userId === 'string' && req.query.userId.trim()
      ? req.query.userId.trim()
      : 'default';

  const [profile, contextBlock] = await Promise.all([
    getProfile(userId),
    buildContextBlock(userId),
  ]);

  res.status(200).json({ userId, profile, contextBlock });
}

interface DeleteMemoryItemBody {
  userId?: string;
  category?: string;
  value?: string;
}

/**
 * Handles DELETE /api/memory/item
 */
export async function handleDeleteMemoryItem(
  req: Request<unknown, unknown, DeleteMemoryItemBody>,
  res: Response
): Promise<void> {
  const { userId = 'default', category, value } = req.body ?? {};

  if (!category || !VALID_CATEGORIES.includes(category as MemoryItemCategory)) {
    res.status(400).json({
      error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
    });
    return;
  }

  if (!value || typeof value !== 'string' || !value.trim()) {
    res.status(400).json({ error: 'A non-empty value string is required.' });
    return;
  }

  const profile = await removeProfileItem(
    userId,
    category as MemoryItemCategory,
    value
  );

  res.status(200).json({ userId, profile });
}
