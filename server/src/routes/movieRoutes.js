import { Router } from 'express';
import {
  getMovieDetails,
  getTrendingMovies,
  searchMoviesHandler,
} from '../controllers/movieController.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

const moviesRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 60,
});

router.use(moviesRateLimiter);

router.get('/trending', getTrendingMovies);
router.get('/search', searchMoviesHandler);
router.get('/:id', getMovieDetails);

export default router;
