import { Request, Response } from 'express';
import { getHealthStatus } from '../services/health.service';

/**
 * Handles GET /api/health requests.
 */
export function handleGetHealth(_req: Request, res: Response): void {
  const health = getHealthStatus();
  res.status(200).json(health);
}
