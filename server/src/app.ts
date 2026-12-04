import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import healthRouter from './routes/health.routes';
import curriculumRouter from './routes/curriculumRoutes';
import learnRouter from './routes/learnRoutes';
import memoryRouter from './routes/memoryRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

app.use(helmet());
app.use(
  cors({
    origin: clientUrl,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json());

app.use('/api', healthRouter);
app.use('/api', curriculumRouter);
app.use('/api', learnRouter);
app.use('/api', memoryRouter);

app.use(errorHandler);

export default app;
