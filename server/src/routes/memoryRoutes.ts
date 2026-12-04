import { Router } from 'express';
import { z } from 'zod';
import {
  handleDeleteMemoryItem,
  handleGetMemory,
} from '../controllers/memoryController';
import { validateBody, validateQuery } from '../middleware/validateRequest';

const getMemoryQuerySchema = z.object({
  userId: z.string().trim().min(1).optional(),
});

const deleteMemoryItemSchema = z.object({
  userId: z.string().trim().min(1).optional(),
  category: z.enum([
    'completedTopics',
    'preferredLanguages',
    'strengths',
    'weaknesses',
    'recurringHabitsToFix',
  ]),
  value: z.string().trim().min(1, 'A non-empty value string is required.'),
});

const memoryRouter = Router();

memoryRouter.get('/memory', validateQuery(getMemoryQuerySchema), handleGetMemory);
memoryRouter.delete(
  '/memory/item',
  validateBody(deleteMemoryItemSchema),
  handleDeleteMemoryItem
);

export default memoryRouter;
