const WISHLIST_STORAGE_KEY = 'movieverse_wishlist_v1';
const HISTORY_STORAGE_KEY = 'movieverse_history_v1';
const MAX_HISTORY_ENTRIES = 50;

function readJsonArray(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArray(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadWishlist() {
  const raw = readJsonArray(WISHLIST_STORAGE_KEY);
  const seen = new Set();
  const normalized = [];

  for (const item of raw) {
    if (!item || typeof item.id !== 'number' || item.id <= 0 || seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    normalized.push({
      id: item.id,
      title: typeof item.title === 'string' ? item.title : 'Untitled',
      poster_path: item.poster_path ?? null,
      backdrop_path: item.backdrop_path ?? null,
      release_date: item.release_date ?? null,
      vote_average: typeof item.vote_average === 'number' ? item.vote_average : 0,
      overview: typeof item.overview === 'string' ? item.overview : '',
      addedAt: typeof item.addedAt === 'string' ? item.addedAt : new Date().toISOString(),
    });
  }

  return normalized;
}

export function saveWishlist(items) {
  writeJsonArray(WISHLIST_STORAGE_KEY, items);
}

export function toggleWishlistItem(currentList, movie) {
  if (!movie || typeof movie.id !== 'number' || movie.id <= 0) {
    return currentList;
  }

  const exists = currentList.some((item) => item.id === movie.id);
  if (exists) {
    return currentList.filter((item) => item.id !== movie.id);
  }

  const entry = {
    id: movie.id,
    title: movie.title ?? 'Untitled',
    poster_path: movie.poster_path ?? null,
    backdrop_path: movie.backdrop_path ?? null,
    release_date: movie.release_date ?? null,
    vote_average: typeof movie.vote_average === 'number' ? movie.vote_average : 0,
    overview: typeof movie.overview === 'string' ? movie.overview : '',
    addedAt: new Date().toISOString(),
  };

  return [entry, ...currentList];
}

export function loadHistory() {
  const raw = readJsonArray(HISTORY_STORAGE_KEY);
  const seen = new Set();
  const normalized = [];

  const sorted = [...raw].sort((a, b) => {
    const timeA = Date.parse(a?.viewedAt ?? '') || 0;
    const timeB = Date.parse(b?.viewedAt ?? '') || 0;
    return timeB - timeA;
  });

  for (const entry of sorted) {
    if (!entry || typeof entry.id !== 'number' || entry.id <= 0 || seen.has(entry.id)) {
      continue;
    }
    seen.add(entry.id);
    normalized.push({
      id: entry.id,
      viewedAt: typeof entry.viewedAt === 'string' ? entry.viewedAt : new Date().toISOString(),
    });
  }

  return normalized.slice(0, MAX_HISTORY_ENTRIES);
}

export function saveHistory(entries) {
  const minimal = entries.map(({ id, viewedAt }) => ({ id, viewedAt }));
  writeJsonArray(HISTORY_STORAGE_KEY, minimal);
}

export function recordHistoryEntry(currentHistory, movieId) {
  if (typeof movieId !== 'number' || movieId <= 0) {
    return currentHistory;
  }

  const filtered = currentHistory.filter((entry) => entry.id !== movieId);
  const next = [{ id: movieId, viewedAt: new Date().toISOString() }, ...filtered];
  return next.slice(0, MAX_HISTORY_ENTRIES);
}

export function removeHistoryEntry(currentHistory, movieId) {
  return currentHistory.filter((entry) => entry.id !== movieId);
}
