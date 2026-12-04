import { Request, Response } from 'express';
import { getCurriculumTracks } from '../services/curriculumService';

/**
 * Handles GET /api/curriculum
 */
export function handleGetCurriculum(_req: Request, res: Response): void {
  const tracks = getCurriculumTracks();
  res.status(200).json({ tracks });
}
