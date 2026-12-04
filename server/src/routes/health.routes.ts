import { Router } from 'express';
import { handleGetHealth } from '../controllers/health.controller';

const healthRouter = Router();

healthRouter.get('/health', handleGetHealth);

export default healthRouter;
