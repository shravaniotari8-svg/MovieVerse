export const MAX_DISCOVER_PAGE = 20;

export const DISCOVER_GENRES = Object.freeze({
  action: {
    slug: 'action',
    label: 'Action',
    tmdbGenreIds: '28',
  },
  thriller: {
    slug: 'thriller',
    label: 'Thriller',
    tmdbGenreIds: '53',
  },
  'psychological-thriller': {
    slug: 'psychological-thriller',
    label: 'Psychological Thriller',
    tmdbGenreIds: '53,9648',
  },
  horror: {
    slug: 'horror',
    label: 'Horror',
    tmdbGenreIds: '27',
  },
  comedy: {
    slug: 'comedy',
    label: 'Comedy',
    tmdbGenreIds: '35',
  },
  'rom-coms': {
    slug: 'rom-coms',
    label: 'Rom-Coms',
    tmdbGenreIds: '10749,35',
  },
  'sci-fi': {
    slug: 'sci-fi',
    label: 'Sci-Fi',
    tmdbGenreIds: '878',
  },
  fantasy: {
    slug: 'fantasy',
    label: 'Fantasy',
    tmdbGenreIds: '14',
  },
  animation: {
    slug: 'animation',
    label: 'Animation',
    tmdbGenreIds: '16',
  },
  mystery: {
    slug: 'mystery',
    label: 'Mystery',
    tmdbGenreIds: '9648',
  },
  drama: {
    slug: 'drama',
    label: 'Drama',
    tmdbGenreIds: '18',
  },
  adventure: {
    slug: 'adventure',
    label: 'Adventure',
    tmdbGenreIds: '12',
  },
});

export const CATEGORY_THRESHOLDS = Object.freeze({
  defaultMinVotes: 100,
  topRatedMinVotes: 500,
  underratedMinRating: 7.0,
  underratedMinVotes: 120,
  underratedMaxVotes: 1500,
  latestMonthsLookback: 18,
  latestMinVotes: 15,
  classicsMaxReleaseDate: '1999-12-31',
  classicsMinVotes: 300,
});

function formatIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function monthsAgoIsoDate(months) {
  const date = new Date();
  date.setUTCMonth(date.getUTCMonth() - months);
  return formatIsoDate(date);
}

export const DISCOVER_CATEGORIES = Object.freeze({
  'top-rated': {
    slug: 'top-rated',
    label: 'Top Rated',
    buildParams() {
      return {
        sort_by: 'vote_average.desc',
        'vote_count.gte': CATEGORY_THRESHOLDS.topRatedMinVotes,
      };
    },
  },
  underrated: {
    slug: 'underrated',
    label: 'Underrated Gems',
    buildParams() {
      return {
        sort_by: 'vote_average.desc',
        'vote_average.gte': CATEGORY_THRESHOLDS.underratedMinRating,
        'vote_count.gte': CATEGORY_THRESHOLDS.underratedMinVotes,
        'vote_count.lte': CATEGORY_THRESHOLDS.underratedMaxVotes,
      };
    },
  },
  latest: {
    slug: 'latest',
    label: 'Latest Releases',
    buildParams() {
      return {
        sort_by: 'primary_release_date.desc',
        'primary_release_date.gte': monthsAgoIsoDate(CATEGORY_THRESHOLDS.latestMonthsLookback),
        'primary_release_date.lte': formatIsoDate(new Date()),
        'vote_count.gte': CATEGORY_THRESHOLDS.latestMinVotes,
      };
    },
  },
  classics: {
    slug: 'classics',
    label: 'Classics',
    buildParams() {
      return {
        sort_by: 'vote_average.desc',
        'primary_release_date.lte': CATEGORY_THRESHOLDS.classicsMaxReleaseDate,
        'vote_count.gte': CATEGORY_THRESHOLDS.classicsMinVotes,
      };
    },
  },
});
