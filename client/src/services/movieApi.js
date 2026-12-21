const DEFAULT_API_BASE_URL = 'http://localhost:5000/api';
const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '');

const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const DEFAULT_RETRY_WINDOW_MS = 90_000;
const DEFAULT_INITIAL_RETRY_DELAY_MS = 2000;
const DEFAULT_MAX_RETRY_DELAY_MS = 10_000;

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

function createAbortError() {
  return new DOMException('The operation was aborted.', 'AbortError');
}

function waitWithAbort(delayMs, signal) {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timerId);
      reject(createAbortError());
    };

    const timerId = setTimeout(() => {
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
      resolve();
    }, delayMs);

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

async function safeParseJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function requestPayload(endpoint, { signal, retry } = {}) {
  const maxWindowMs = retry?.maxWindowMs ?? DEFAULT_RETRY_WINDOW_MS;
  const initialDelayMs = retry?.initialDelayMs ?? DEFAULT_INITIAL_RETRY_DELAY_MS;
  const maxDelayMs = retry?.maxDelayMs ?? DEFAULT_MAX_RETRY_DELAY_MS;

  const deadline = Date.now() + maxWindowMs;
  let nextDelayMs = initialDelayMs;

  while (true) {
    if (signal?.aborted) {
      throw createAbortError();
    }

    let response;
    let networkError = null;

    try {
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal,
      });
    } catch (err) {
      if (err?.name === 'AbortError' || signal?.aborted) {
        throw err?.name === 'AbortError' ? err : createAbortError();
      }
      networkError = err;
    }

    const isRetryableHttp = Boolean(response && RETRYABLE_STATUSES.has(response.status));

    if (!networkError && !isRetryableHttp) {
      const payload = await safeParseJson(response);
      if (!payload) {
        throw new Error('Received an unexpected response from the MovieVerse server.');
      }
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || 'Unable to fetch movie data right now.');
      }
      return payload;
    }

    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      if (networkError) {
        throw new Error(
          'Unable to reach the MovieVerse server. It may still be starting up—please try again in a moment.',
        );
      }
      const payload = await safeParseJson(response);
      throw new Error(
        payload?.message ||
          'The MovieVerse server is waking up or temporarily unavailable. Please try again in a moment.',
      );
    }

    const delayMs = Math.min(nextDelayMs, remainingMs);
    await waitWithAbort(delayMs, signal);
    nextDelayMs = Math.min(nextDelayMs * 2, maxDelayMs);
  }
}

async function requestJson(endpoint, options) {
  const payload = await requestPayload(endpoint, options);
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

export async function discoverMovies({ genre = '', category = '', page = 1 } = {}, options) {
  const params = new URLSearchParams();
  if (genre) {
    params.set('genre', genre);
  }
  if (category) {
    params.set('category', category);
  }
  if (page && page > 1) {
    params.set('page', String(page));
  }

  const queryString = params.toString();
  const endpoint = queryString ? `/movies/discover?${queryString}` : '/movies/discover';
  const payload = await requestPayload(endpoint, options);

  return {
    movies: Array.isArray(payload.data) ? payload.data : [],
    meta: payload.meta ?? {
      page,
      totalPages: 1,
      totalResults: Array.isArray(payload.data) ? payload.data.length : 0,
      genre: genre || null,
      category: category || null,
    },
  };
}
