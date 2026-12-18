import cors from 'cors';
import express from 'express';
import { config } from './config/env.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/healthRoutes.js';
import movieRoutes from './routes/movieRoutes.js';

const app = express();

app.set('trust proxy', 1);

app.use(
  cors({
    origin(requestOrigin, callback) {
      if (!requestOrigin || config.allowedOrigins.includes(requestOrigin)) {
        return callback(null, true);
      }
      return callback(new AppError('Origin not allowed by CORS policy.', 403));
    },
    methods: ['GET', 'HEAD', 'OPTIONS'],
  }),
);
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api/movies', movieRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
