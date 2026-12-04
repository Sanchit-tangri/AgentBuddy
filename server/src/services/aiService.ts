import OpenAI from 'openai';
import { ModelTier, Topic } from '../types/curriculum.types';
import {
  CodeReviewResult,
  LessonLevel,
  LessonResponse,
  ReviewResponse,
} from '../types/learn.types';
import {
  buildLessonCacheKey,
  buildReviewCacheKey,
  cacheStore,
  validateCodeSubmission,
} from './cacheService';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

const DEFAULT_MODELS: Record<ModelTier, string> = {
  fast: 'nvidia/nemotron-3.5-bolt-e4b',
  coding: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
  architect: 'nvidia/nemotron-3-ultra-550b-a55b',
};

function resolveModel(tier: ModelTier): string {
  const envMap: Record<ModelTier, string | undefined> = {
    fast: process.env.MODEL_FAST,
    coding: process.env.MODEL_CODING,
    architect: process.env.MODEL_ARCHITECT,
  };
  return envMap[tier] || DEFAULT_MODELS[tier];
}

function getClient(): OpenAI {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey || apiKey === 'your_nvidia_nim_api_key_here') {
    throw new Error('NVIDIA_API_KEY is not configured on the server.');
  }

  return new OpenAI({
    apiKey,
    baseURL: process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1',
  });
}

/**
 * Routes a prompt to the specified NVIDIA NIM model tier with strict token caps.
 */
export async function askNemotron(
  tier: ModelTier,
  systemPrompt: string,
  userPrompt: string,
  maxTokens: number
): Promise<string> {
  const client = getClient();
  const model = resolveModel(tier);

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: maxTokens,
    temperature: 0.2,
  });

  const content = completion.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('Empty response received from NVIDIA NIM.');
  }

  return content;
}

/**
 * Explains a topic from scratch with syntax breakdown, real-world analogy, and GeeksforGeeks reference.
 * Cached by (topicId + language).
 */
export async function teachTopic(
  topic: Topic,
  language: string,
  level: LessonLevel = 'beginner'
): Promise<LessonResponse> {
  const cacheKey = buildLessonCacheKey(topic.id, language);
  const cachedContent = await cacheStore.get<string>(cacheKey);

  if (cachedContent) {
    return {
      topicId: topic.id,
      topicTitle: topic.title,
      language,
      level,
      gfgUrl: topic.gfgUrl,
      content: cachedContent,
      cached: true,
    };
  }

  const tier: ModelTier = level === 'quick-syntax' ? 'fast' : 'coding';

  const systemPrompt =
    'You are a concise Staff CS & Full-Stack Mentor. Explain clearly with zero fluff. ' +
    'Include: 1) Core Concept from scratch, 2) Exact Syntax Breakdown with a minimal code snippet, ' +
    '3) One Real-World Analogy, 4) Reference link provided.';

  const userPrompt =
    `Topic: ${topic.title}\n` +
    `Summary: ${topic.summary}\n` +
    `Language/Framework: ${language}\n` +
    `Level: ${level}\n` +
    `Verified GeeksforGeeks Reference: ${topic.gfgUrl}`;

  const content = await askNemotron(tier, systemPrompt, userPrompt, 800);
  await cacheStore.set(cacheKey, content);

  return {
    topicId: topic.id,
    topicTitle: topic.title,
    language,
    level,
    gfgUrl: topic.gfgUrl,
    content,
    cached: false,
  };
}

function parseReviewJson(raw: string): CodeReviewResult {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as Partial<CodeReviewResult>;

  return {
    passed: Boolean(parsed.passed),
    bugs: Array.isArray(parsed.bugs) ? parsed.bugs.map(String) : [],
    syntaxFeedback: String(parsed.syntaxFeedback ?? ''),
    cleanCodeSuggestion: String(parsed.cleanCodeSuggestion ?? ''),
    seniorHabits: Array.isArray(parsed.seniorHabits)
      ? parsed.seniorHabits.map(String)
      : [],
    refactoredCode: String(parsed.refactoredCode ?? ''),
  };
}

/**
 * Reviews user code against a topic's problem statement using the coding tier.
 * Pre-validates locally and caches by (topicId + language + sha256(userCode)).
 */
export async function reviewCode(
  topic: Topic,
  language: string,
  userCode: string,
  problemStatement: string
): Promise<ReviewResponse> {
  const starterCode = topic.starterCode[language];
  const validation = validateCodeSubmission(userCode, starterCode);
  if (!validation.valid) {
    throw new ValidationError(validation.reason || 'Invalid code submission.');
  }

  const cacheKey = buildReviewCacheKey(topic.id, language, userCode);
  const cachedReview = await cacheStore.get<CodeReviewResult>(cacheKey);

  if (cachedReview) {
    return {
      topicId: topic.id,
      language,
      cached: true,
      ...cachedReview,
    };
  }

  const systemPrompt =
    'You are a strict Senior Code Reviewer. Return ONLY valid JSON with exact keys: ' +
    'passed (boolean), bugs (string[]), syntaxFeedback (string), cleanCodeSuggestion (string), ' +
    'seniorHabits (string[]), refactoredCode (string). No markdown fences or extra prose.';

  const userPrompt =
    `Topic: ${topic.title} (${language})\n` +
    `Problem: ${problemStatement}\n` +
    `Submitted Code:\n${userCode}`;

  const raw = await askNemotron('coding', systemPrompt, userPrompt, 1200);
  const result = parseReviewJson(raw);
  await cacheStore.set(cacheKey, result);

  return {
    topicId: topic.id,
    language,
    cached: false,
    ...result,
  };
}
