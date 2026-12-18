import cors from 'cors';
import express from 'express';
import { config } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/healthRoutes.js';
import movieRoutes from './routes/movieRoutes.js';

const app = express();

app.use(
  cors({
    origin: config.clientOrigin,
    methods: ['GET', 'HEAD', 'OPTIONS'],
  }),
);
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api/movies', movieRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

