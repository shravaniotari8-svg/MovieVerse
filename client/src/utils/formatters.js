export function formatReleaseYear(releaseDate) {
  if (!releaseDate || typeof releaseDate !== 'string') {
    return 'TBA';
  }
  const year = releaseDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : 'TBA';
}

export function formatReleaseDate(releaseDate) {
  if (!releaseDate || typeof releaseDate !== 'string') {
    return 'Release date unavailable';
  }
  const parsed = new Date(`${releaseDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return releaseDate;
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function formatRating(voteAverage) {
  if (typeof voteAverage !== 'number' || Number.isNaN(voteAverage) || voteAverage <= 0) {
    return 'NR';
  }
  return voteAverage.toFixed(1);
}

export function formatRuntime(runtime) {
  if (typeof runtime !== 'number' || Number.isNaN(runtime) || runtime <= 0) {
    return null;
  }
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  if (hours === 0) {
    return `${minutes}m`;
  }
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

export function formatViewedAt(isoTimestamp) {
  if (!isoTimestamp || typeof isoTimestamp !== 'string') {
    return 'Viewed recently';
  }
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return 'Viewed recently';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}
