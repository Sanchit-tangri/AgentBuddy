import { Router } from 'express';
import {
  handleDeleteMemoryItem,
  handleGetMemory,
} from '../controllers/memoryController';

const memoryRouter = Router();

memoryRouter.get('/memory', handleGetMemory);
memoryRouter.delete('/memory/item', handleDeleteMemoryItem);

export default memoryRouter;
