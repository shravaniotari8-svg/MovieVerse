export const DISCOVER_GENRES = [
  { slug: 'action', label: 'Action' },
  { slug: 'thriller', label: 'Thriller' },
  { slug: 'psychological-thriller', label: 'Psychological Thriller' },
  { slug: 'horror', label: 'Horror' },
  { slug: 'comedy', label: 'Comedy' },
  { slug: 'rom-coms', label: 'Rom-Coms' },
  { slug: 'sci-fi', label: 'Sci-Fi' },
  { slug: 'fantasy', label: 'Fantasy' },
  { slug: 'animation', label: 'Animation' },
  { slug: 'mystery', label: 'Mystery' },
  { slug: 'drama', label: 'Drama' },
  { slug: 'adventure', label: 'Adventure' },
];

export const DISCOVER_CATEGORIES = [
  { slug: '', label: 'All Movies' },
  { slug: 'top-rated', label: 'Top Rated' },
  { slug: 'underrated', label: 'Underrated Gems' },
  { slug: 'latest', label: 'Latest Releases' },
  { slug: 'classics', label: 'Classics' },
];

const GENRE_MAP = new Map(DISCOVER_GENRES.map((g) => [g.slug, g.label]));
const CATEGORY_MAP = new Map(
  DISCOVER_CATEGORIES.filter((c) => Boolean(c.slug)).map((c) => [c.slug, c.label]),
);

export function isSupportedGenreSlug(slug) {
  return typeof slug === 'string' && GENRE_MAP.has(slug);
}

export function isSupportedCategorySlug(slug) {
  return typeof slug === 'string' && CATEGORY_MAP.has(slug);
}

export function getGenreLabel(slug) {
  return GENRE_MAP.get(slug) || '';
}

export function getCategoryLabel(slug) {
  return CATEGORY_MAP.get(slug) || '';
}

export function formatDiscoverHeading(genreSlug, categorySlug) {
  const genreLabel = getGenreLabel(genreSlug);
  const categoryLabel = getCategoryLabel(categorySlug);

  if (genreLabel && categoryLabel) {
    return `${genreLabel} — ${categoryLabel}`;
  }
  if (genreLabel) {
    return genreLabel;
  }
  if (categoryLabel) {
    return categoryLabel;
  }
  return 'Discover Movies';
}
