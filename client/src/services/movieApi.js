const DEFAULT_API_BASE_URL = 'http://localhost:5000/api';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '');

const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

function buildImageUrl(baseUrl, imagePath) {
  if (!imagePath || typeof imagePath !== 'string') {
    return null;
  }
  const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${baseUrl}${normalizedPath}`;
}

export function getPosterUrl(posterPath) {
  return buildImageUrl(TMDB_POSTER_BASE, posterPath);
}

export function getBackdropUrl(backdropPath) {
  return buildImageUrl(TMDB_BACKDROP_BASE, backdropPath);
}

async function requestJson(endpoint, { signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new Error('Unable to reach the MovieVerse server. Please verify the backend is running.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Received an unexpected response from the MovieVerse server.');
  }

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || 'Unable to fetch movie data right now.');
  }

  return payload.data;
}

export function getTrendingMovies(options) {
  return requestJson('/movies/trending', options);
}

export function searchMovies(query, options) {
  const encodedQuery = encodeURIComponent(query);
  return requestJson(`/movies/search?query=${encodedQuery}`, options);
}

export function getMovieDetails(movieId, options) {
  return requestJson(`/movies/${encodeURIComponent(movieId)}`, options);
}
