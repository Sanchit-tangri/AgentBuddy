import OpenAI from 'openai';
import { ModelTier, Topic } from '../types/curriculum.types';
import {
  CodeReviewResult,
  LessonCard,
  LessonLevel,
  LessonResponse,
  McqQuestion,
  ReviewResponse,
  StructuredLessonPayload,
} from '../types/learn.types';
import {
  buildLessonCacheKey,
  buildReviewCacheKey,
  cacheStore,
  validateCodeSubmission,
} from './cacheService';
import { buildContextBlock, updateProfile } from './memoryService';
import { MemoryPatch } from '../types/learner';
import { UpstreamAiError } from '../middleware/errorHandler';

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
    timeout: 25000,
    maxRetries: 1,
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

  try {
    const extraParams =
      tier !== 'architect'
        ? { chat_template_kwargs: { enable_thinking: false } }
        : {};

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.2,
      ...extraParams,
    } as OpenAI.Chat.ChatCompletionCreateParamsNonStreaming);

    const message = completion.choices[0]?.message as
      | { content?: string | null; reasoning_content?: string | null }
      | undefined;
    const content = (message?.content || message?.reasoning_content)?.trim();
    if (!content) {
      throw new UpstreamAiError('Empty response received from NVIDIA NIM.', 502);
    }

    return content;
  } catch (err) {
    if (err instanceof UpstreamAiError) throw err;

    const status = (err as { status?: number })?.status;
    if (status === 429) {
      throw new UpstreamAiError(
        'NVIDIA NIM rate limit reached (429). Please retry in a few seconds.',
        429
      );
    }
    const name = err instanceof Error ? err.name : '';
    if (name.includes('Timeout') || name === 'AbortError') {
      throw new UpstreamAiError(
        'NVIDIA NIM request timed out. Please try again.',
        504
      );
    }

    throw new UpstreamAiError(
      'AI mentor service is temporarily unavailable. Please retry shortly.',
      503
    );
  }
}

function parseJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new UpstreamAiError(
      'AI response did not contain valid JSON. Please retry.',
      502
    );
  }

  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as Record<
      string,
      unknown
    >;
  } catch {
    throw new UpstreamAiError(
      'AI returned malformed JSON. Please retry.',
      502
    );
  }
}

function parseLessonJson(raw: string): StructuredLessonPayload {
  const parsed = parseJsonObject(raw) as {
    cards?: Partial<LessonCard>[];
    mcqs?: Partial<McqQuestion>[];
  };

  const cards: LessonCard[] = Array.isArray(parsed.cards)
    ? parsed.cards.map((c) => ({
        title: String(c.title ?? 'Concept'),
        explanation: String(c.explanation ?? ''),
        example: String(c.example ?? ''),
        codeSnippet: String(c.codeSnippet ?? ''),
      }))
    : [];

  const mcqs: McqQuestion[] = Array.isArray(parsed.mcqs)
    ? parsed.mcqs.map((q) => ({
        question: String(q.question ?? ''),
        options: Array.isArray(q.options) ? q.options.map(String).slice(0, 4) : [],
        correctIndex:
          typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < 4
            ? q.correctIndex
            : 0,
        explanation: String(q.explanation ?? ''),
      }))
    : [];

  if (cards.length === 0 || mcqs.length === 0) {
    throw new UpstreamAiError(
      'AI returned an incomplete lesson deck. Please retry.',
      502
    );
  }

  return { cards, mcqs };
}

/**
 * Generates Mimo-style bite-sized lesson cards (concept + example + snippet) and MCQ quiz cards.
 * Cached by (topicId + language).
 */
export async function teachTopic(
  topic: Topic,
  language: string,
  level: LessonLevel = 'beginner',
  userId: string = 'default'
): Promise<LessonResponse> {
  const cacheKey = buildLessonCacheKey(topic.id, language);
  const cachedPayload =
    await cacheStore.get<StructuredLessonPayload>(cacheKey);

  if (cachedPayload && Array.isArray(cachedPayload.cards)) {
    return {
      topicId: topic.id,
      topicTitle: topic.title,
      language,
      level,
      gfgUrl: topic.gfgUrl,
      cards: cachedPayload.cards,
      mcqs: cachedPayload.mcqs,
      cached: true,
    };
  }

  const tier: ModelTier = level === 'quick-syntax' ? 'fast' : 'coding';
  const contextBlock = await buildContextBlock(userId);

  const systemPrompt =
    'You are a Mimo-style Staff CS & Full-Stack Mentor. Return ONLY valid JSON with exact keys: ' +
    'cards (array of 3-4 bite-sized learning cards, each with { title, explanation, example, codeSnippet }), ' +
    'mcqs (array of 3 multiple-choice quiz cards, each with { question, options (4 strings), correctIndex (0-3), explanation }). ' +
    'Keep each card concise (2-4 sentences + short 3-8 line snippet). No markdown fences or extra prose.';

  const userPrompt =
    `${contextBlock}\n\n` +
    `Topic: ${topic.title}\n` +
    `Summary: ${topic.summary}\n` +
    `Challenge Goal: ${topic.problemStatement}\n` +
    `Language/Framework: ${language}\n` +
    `Level: ${level}`;

  const raw = await askNemotron(tier, systemPrompt, userPrompt, 1200);
  const payload = parseLessonJson(raw);
  await cacheStore.set(cacheKey, payload);

  return {
    topicId: topic.id,
    topicTitle: topic.title,
    language,
    level,
    gfgUrl: topic.gfgUrl,
    cards: payload.cards,
    mcqs: payload.mcqs,
    cached: false,
  };
}

function parseMemoryPatch(raw: unknown): MemoryPatch | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const patch: MemoryPatch = {};

  if (typeof obj.newStrength === 'string' && obj.newStrength.trim()) {
    patch.newStrength = obj.newStrength.trim();
  }
  if (typeof obj.newWeakness === 'string' && obj.newWeakness.trim()) {
    patch.newWeakness = obj.newWeakness.trim();
  }
  if (typeof obj.resolvedWeakness === 'string' && obj.resolvedWeakness.trim()) {
    patch.resolvedWeakness = obj.resolvedWeakness.trim();
  }
  if (typeof obj.habitNote === 'string' && obj.habitNote.trim()) {
    patch.habitNote = obj.habitNote.trim();
  }

  return Object.keys(patch).length > 0 ? patch : undefined;
}

function parseReviewJson(raw: string): CodeReviewResult {
  const parsed = parseJsonObject(raw) as Partial<CodeReviewResult>;

  return {
    passed: Boolean(parsed.passed),
    bugs: Array.isArray(parsed.bugs) ? parsed.bugs.map(String) : [],
    syntaxFeedback: String(parsed.syntaxFeedback ?? ''),
    cleanCodeSuggestion: String(parsed.cleanCodeSuggestion ?? ''),
    seniorHabits: Array.isArray(parsed.seniorHabits)
      ? parsed.seniorHabits.map(String)
      : [],
    refactoredCode: String(parsed.refactoredCode ?? ''),
    memoryPatch: parseMemoryPatch(parsed.memoryPatch),
  };
}

/**
 * Reviews user code against a topic's problem statement using the coding tier.
 * Pre-validates locally, injects rolling learner context, piggybacks memoryPatch,
 * and caches by (topicId + language + sha256(userCode)).
 */
export async function reviewCode(
  topic: Topic,
  language: string,
  userCode: string,
  problemStatement: string,
  userId: string = 'default'
): Promise<ReviewResponse> {
  const starterCode = topic.starterCode[language];
  const validation = validateCodeSubmission(userCode, starterCode);
  if (!validation.valid) {
    throw new ValidationError(validation.reason || 'Invalid code submission.');
  }

  const cacheKey = buildReviewCacheKey(topic.id, language, userCode);
  const cachedReview = await cacheStore.get<CodeReviewResult>(cacheKey);

  if (cachedReview) {
    await updateProfile(userId, cachedReview.memoryPatch, {
      completedTopic: topic.id,
      language,
      topicTitle: topic.title,
      passed: cachedReview.passed,
    });
    return {
      topicId: topic.id,
      language,
      cached: true,
      ...cachedReview,
    };
  }

  const contextBlock = await buildContextBlock(userId);

  const systemPrompt =
    'You are a strict Senior Code Reviewer. Watch for repeated mistakes from Learner Context. ' +
    'Return ONLY valid JSON with exact keys: passed (boolean), bugs (string[]), syntaxFeedback (string), ' +
    'cleanCodeSuggestion (string), seniorHabits (string[]), refactoredCode (string), ' +
    'memoryPatch (optional object with { newStrength?, newWeakness?, resolvedWeakness?, habitNote? }). ' +
    'No markdown fences or extra prose.';

  const userPrompt =
    `${contextBlock}\n\n` +
    `Topic: ${topic.title} (${language})\n` +
    `Problem: ${problemStatement}\n` +
    `Submitted Code:\n${userCode}`;

  const raw = await askNemotron('coding', systemPrompt, userPrompt, 1200);
  const result = parseReviewJson(raw);
  await cacheStore.set(cacheKey, result);
  await updateProfile(userId, result.memoryPatch, {
    completedTopic: topic.id,
    language,
    topicTitle: topic.title,
    passed: result.passed,
  });

  return {
    topicId: topic.id,
    language,
    cached: false,
    ...result,
  };
}
