import { AppError } from '../middleware/errorHandler.js';
import {
  fetchMovieDetails,
  fetchTrendingMovies,
  searchMovies,
} from '../services/tmdbService.js';

const MAX_SEARCH_QUERY_LENGTH = 100;
const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;

export async function getTrendingMovies(_req, res, next) {
  try {
    const movies = await fetchTrendingMovies();
    res.status(200).json({
      success: true,
      data: movies,
    });
  } catch (err) {
    next(err);
  }
}

export async function searchMoviesHandler(req, res, next) {
  try {
    const rawQuery = req.query.query;
    if (typeof rawQuery !== 'string') {
      throw new AppError('Search query parameter is required.', 400);
    }

    const query = rawQuery.trim();
    if (!query) {
      throw new AppError('Search query cannot be empty.', 400);
    }

    if (query.length > MAX_SEARCH_QUERY_LENGTH) {
      throw new AppError(
        `Search query must not exceed ${MAX_SEARCH_QUERY_LENGTH} characters.`,
        400,
      );
    }

    const movies = await searchMovies(query);
    res.status(200).json({
      success: true,
      data: movies,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMovieDetails(req, res, next) {
  try {
    const rawId = req.params.id;
    if (typeof rawId !== 'string' || !POSITIVE_INT_PATTERN.test(rawId)) {
      throw new AppError('Movie ID must be a positive integer.', 400);
    }

    const movieId = Number(rawId);
    if (!Number.isSafeInteger(movieId) || movieId <= 0) {
      throw new AppError('Movie ID must be a positive integer.', 400);
    }

    const movie = await fetchMovieDetails(movieId);
    res.status(200).json({
      success: true,
      data: movie,
    });
  } catch (err) {
    next(err);
  }
}
