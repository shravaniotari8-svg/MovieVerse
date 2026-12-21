import {
  CATEGORY_THRESHOLDS,
  DISCOVER_CATEGORIES,
  DISCOVER_GENRES,
  MAX_DISCOVER_PAGE,
} from '../config/discoverConfig.js';
import { config } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

function getAccessToken() {
  const token = process.env.TMDB_ACCESS_TOKEN?.trim();
  if (!token) {
    throw new AppError('TMDB integration is not configured on the server.', 503);
  }
  return token;
}

function mapMovieSummary(movie) {
  return {
    id: movie.id,
    title: movie.title ?? '',
    overview: movie.overview ?? '',
    poster_path: movie.poster_path ?? null,
    backdrop_path: movie.backdrop_path ?? null,
    release_date: movie.release_date ?? null,
    vote_average: movie.vote_average ?? 0,
    vote_count: movie.vote_count ?? 0,
    genre_ids: Array.isArray(movie.genre_ids) ? movie.genre_ids : [],
    popularity: movie.popularity ?? 0,
  };
}

function mapMovieDetails(movie) {
  return {
    id: movie.id,
    title: movie.title ?? '',
    tagline: movie.tagline ?? '',
    overview: movie.overview ?? '',
    poster_path: movie.poster_path ?? null,
    backdrop_path: movie.backdrop_path ?? null,
    release_date: movie.release_date ?? null,
    runtime: movie.runtime ?? null,
    vote_average: movie.vote_average ?? 0,
    vote_count: movie.vote_count ?? 0,
    popularity: movie.popularity ?? 0,
    status: movie.status ?? null,
    genres: Array.isArray(movie.genres)
      ? movie.genres.map(({ id, name }) => ({ id, name }))
      : [],
    original_language: movie.original_language ?? null,
    budget: movie.budget ?? 0,
    revenue: movie.revenue ?? 0,
    homepage: movie.homepage || null,
  };
}

/**
 * Centralized TMDB v3 HTTP client using native fetch with timeout and error normalization.
 */
async function tmdbRequest(endpoint, queryParams = {}) {
  const token = getAccessToken();

  const url = new URL(`${config.tmdbBaseUrl}${endpoint}`);
  for (const [key, value] of Object.entries(queryParams)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(config.tmdbTimeoutMs),
    });
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new AppError('Upstream movie service request timed out.', 504);
    }
    throw new AppError('Unable to reach the upstream movie service.', 502);
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new AppError('Unable to authenticate with the upstream movie service.', 502);
    }
    if (response.status === 404) {
      throw new AppError('Movie not found.', 404);
    }
    if (response.status === 429) {
      throw new AppError('Upstream movie service rate limit exceeded. Please try again later.', 429);
    }
    throw new AppError('Unable to fetch data from the upstream movie service.', 502);
  }

  try {
    return await response.json();
  } catch {
    throw new AppError('Received an invalid response from the upstream movie service.', 502);
  }
}

export async function fetchTrendingMovies() {
  const data = await tmdbRequest('/trending/movie/week', {
    language: 'en-US',
    page: 1,
  });
  const results = Array.isArray(data?.results) ? data.results : [];
  return results.map(mapMovieSummary);
}

export async function searchMovies(query) {
  const data = await tmdbRequest('/search/movie', {
    query,
    include_adult: false,
    language: 'en-US',
    page: 1,
  });
  const results = Array.isArray(data?.results) ? data.results : [];
  return results.map(mapMovieSummary);
}

export async function fetchMovieDetails(movieId) {
  const data = await tmdbRequest(`/movie/${movieId}`, {
    language: 'en-US',
  });
  return mapMovieDetails(data);
}

function underratedScore(movie) {
  const rating = typeof movie.vote_average === 'number' ? movie.vote_average : 0;
  const popularity = typeof movie.popularity === 'number' ? movie.popularity : 0;
  return rating - Math.log10(Math.max(popularity, 1)) * 0.45;
}

export async function fetchDiscoverMovies({ genre = null, category = null, page = 1 } = {}) {
  const categoryParams = category
    ? DISCOVER_CATEGORIES[category].buildParams()
    : {
        sort_by: 'popularity.desc',
        'vote_count.gte': CATEGORY_THRESHOLDS.defaultMinVotes,
      };

  const queryParams = {
    include_adult: false,
    include_video: false,
    language: 'en-US',
    page,
    ...categoryParams,
  };

  if (genre) {
    queryParams.with_genres = DISCOVER_GENRES[genre].tmdbGenreIds;
  }

  const data = await tmdbRequest('/discover/movie', queryParams);
  const rawResults = Array.isArray(data?.results) ? data.results : [];
  let movies = rawResults.map(mapMovieSummary);

  if (category === 'latest') {
    const today = new Date().toISOString().slice(0, 10);
    movies = movies.filter(
      (movie) => Boolean(movie.release_date) && movie.release_date <= today,
    );
  } else if (category === 'classics') {
    movies = movies.filter(
      (movie) =>
        Boolean(movie.release_date) &&
        movie.release_date <= CATEGORY_THRESHOLDS.classicsMaxReleaseDate,
    );
  } else if (category === 'underrated') {
    movies = [...movies].sort((a, b) => underratedScore(b) - underratedScore(a));
  }

  const rawTotalPages = typeof data?.total_pages === 'number' ? data.total_pages : 1;
  const totalPages = Math.max(1, Math.min(rawTotalPages, MAX_DISCOVER_PAGE));

  return {
    movies,
    meta: {
      page,
      totalPages,
      totalResults: typeof data?.total_results === 'number' ? data.total_results : movies.length,
      genre,
      category,
    },
  };
}
