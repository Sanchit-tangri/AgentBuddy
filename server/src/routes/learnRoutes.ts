import { Router } from 'express';
import {
  handleExplainTopic,
  handleReviewCode,
} from '../controllers/learnController';

const learnRouter = Router();

learnRouter.post('/learn/explain', handleExplainTopic);
learnRouter.post('/learn/review', handleReviewCode);

export default learnRouter;
