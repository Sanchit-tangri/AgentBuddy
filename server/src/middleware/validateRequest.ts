import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';

/**
 * Validates req.body against a Zod schema, returning 400 on failure.
 */
export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map(
        (issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`
      );
      res.status(400).json({
        error: issues[0] ?? 'Invalid request body.',
        details: issues,
      });
      return;
    }
    req.body = result.data;
    next();
  };
}

/**
 * Validates req.query against a Zod schema, returning 400 on failure.
 */
export function validateQuery<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const issues = result.error.issues.map(
        (issue) => `${issue.path.join('.') || 'query'}: ${issue.message}`
      );
      res.status(400).json({
        error: issues[0] ?? 'Invalid query parameters.',
        details: issues,
      });
      return;
    }
    next();
  };
}
