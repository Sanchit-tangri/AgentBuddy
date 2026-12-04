import { Router } from 'express';
import { z } from 'zod';
import {
  handleExplainTopic,
  handleReviewCode,
} from '../controllers/learnController';
import { learnRateLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validateRequest';

const explainSchema = z.object({
  topicId: z.string().trim().min(1, 'topicId is required'),
  language: z.string().trim().min(1, 'language is required'),
  level: z.enum(['beginner', 'intermediate', 'quick-syntax']).optional(),
  userId: z.string().trim().min(1).optional(),
});

const reviewSchema = z.object({
  topicId: z.string().trim().min(1, 'topicId is required'),
  language: z.string().trim().min(1, 'language is required'),
  userCode: z.string(),
  userId: z.string().trim().min(1).optional(),
});

const learnRouter = Router();

learnRouter.use('/learn', learnRateLimiter);
learnRouter.post('/learn/explain', validateBody(explainSchema), handleExplainTopic);
learnRouter.post('/learn/review', validateBody(reviewSchema), handleReviewCode);

export default learnRouter;
