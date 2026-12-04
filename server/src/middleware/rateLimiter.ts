import rateLimit from 'express-rate-limit';

/**
 * Protects NVIDIA NIM quota by limiting /api/learn/* requests per IP.
 */
export const learnRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many AI requests. Please wait a minute before trying again.',
  },
});
