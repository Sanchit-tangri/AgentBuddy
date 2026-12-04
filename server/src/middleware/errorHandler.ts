import { NextFunction, Request, Response } from 'express';

export class UpstreamAiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 503
  ) {
    super(message);
    this.name = 'UpstreamAiError';
  }
}

/**
 * Centralized Express error-handling middleware.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof UpstreamAiError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  const message =
    err instanceof Error ? err.message : 'An unexpected server error occurred.';
  console.error('[server:error]', message);
  res.status(500).json({ error: 'Internal server error.' });
}
