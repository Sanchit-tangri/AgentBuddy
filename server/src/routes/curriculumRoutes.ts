import { Router } from 'express';
import { handleGetCurriculum } from '../controllers/curriculumController';

const curriculumRouter = Router();

curriculumRouter.get('/curriculum', handleGetCurriculum);

export default curriculumRouter;
