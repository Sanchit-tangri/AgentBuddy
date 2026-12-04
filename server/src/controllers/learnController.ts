import { Request, Response } from 'express';
import { getTopicById } from '../services/curriculumService';
import { reviewCode, teachTopic, ValidationError } from '../services/aiService';
import { ExplainRequestBody, ReviewRequestBody } from '../types/learn.types';

function validateTopicAndLanguage(topicId?: string, language?: string) {
  if (!topicId || !language) {
    return { error: 'Both topicId and language are required.', status: 400 };
  }

  const topic = getTopicById(topicId);
  if (!topic) {
    return { error: `Topic "${topicId}" not found.`, status: 404 };
  }

  if (topic.locked) {
    return { error: `Topic "${topic.title}" is currently locked.`, status: 403 };
  }

  if (!topic.supportedLanguages.includes(language)) {
    return {
      error: `Language "${language}" is not supported for "${topic.title}". Supported: ${topic.supportedLanguages.join(', ')}`,
      status: 400,
    };
  }

  return { topic };
}

/**
 * Handles POST /api/learn/explain
 */
export async function handleExplainTopic(
  req: Request<unknown, unknown, Partial<ExplainRequestBody>>,
  res: Response
): Promise<void> {
  const { topicId, language, level = 'beginner', userId = 'default' } =
    req.body ?? {};
  const check = validateTopicAndLanguage(topicId, language);

  if (check.error || !check.topic) {
    res.status(check.status ?? 400).json({ error: check.error });
    return;
  }

  try {
    const lesson = await teachTopic(check.topic, language!, level, userId);
    res.status(200).json(lesson);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate lesson.';
    res.status(502).json({ error: message });
  }
}

/**
 * Handles POST /api/learn/review
 */
export async function handleReviewCode(
  req: Request<unknown, unknown, Partial<ReviewRequestBody>>,
  res: Response
): Promise<void> {
  const { topicId, language, userCode, userId = 'default' } = req.body ?? {};
  const check = validateTopicAndLanguage(topicId, language);

  if (check.error || !check.topic) {
    res.status(check.status ?? 400).json({ error: check.error });
    return;
  }

  if (typeof userCode !== 'string') {
    res.status(400).json({ error: 'userCode must be a string.' });
    return;
  }

  try {
    const review = await reviewCode(
      check.topic,
      language!,
      userCode,
      check.topic.problemStatement,
      userId
    );
    res.status(200).json(review);
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : 'Failed to review code.';
    res.status(502).json({ error: message });
  }
}
