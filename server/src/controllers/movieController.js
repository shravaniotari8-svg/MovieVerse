import {
  DISCOVER_CATEGORIES,
  DISCOVER_GENRES,
  MAX_DISCOVER_PAGE,
} from '../config/discoverConfig.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  fetchDiscoverMovies,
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

export async function getDiscoverMovies(req, res, next) {
  try {
    let genre = null;
    if (req.query.genre !== undefined) {
      if (typeof req.query.genre !== 'string') {
        throw new AppError('Invalid genre parameter.', 400);
      }
      const normalizedGenre = req.query.genre.trim().toLowerCase();
      if (!normalizedGenre || !Object.hasOwn(DISCOVER_GENRES, normalizedGenre)) {
        throw new AppError('Unsupported genre parameter.', 400);
      }
      genre = normalizedGenre;
    }

    let category = null;
    if (req.query.category !== undefined) {
      if (typeof req.query.category !== 'string') {
        throw new AppError('Invalid category parameter.', 400);
      }
      const normalizedCategory = req.query.category.trim().toLowerCase();
      if (!normalizedCategory || !Object.hasOwn(DISCOVER_CATEGORIES, normalizedCategory)) {
        throw new AppError('Unsupported category parameter.', 400);
      }
      category = normalizedCategory;
    }

    let page = 1;
    if (req.query.page !== undefined) {
      if (typeof req.query.page !== 'string' || !POSITIVE_INT_PATTERN.test(req.query.page)) {
        throw new AppError(`Page must be an integer between 1 and ${MAX_DISCOVER_PAGE}.`, 400);
      }
      const parsedPage = Number(req.query.page);
      if (!Number.isSafeInteger(parsedPage) || parsedPage < 1 || parsedPage > MAX_DISCOVER_PAGE) {
        throw new AppError(`Page must be an integer between 1 and ${MAX_DISCOVER_PAGE}.`, 400);
      }
      page = parsedPage;
    }

    const { movies, meta } = await fetchDiscoverMovies({ genre, category, page });
    res.status(200).json({
      success: true,
      data: movies,
      meta,
    });
  } catch (err) {
    next(err);
  }
}
