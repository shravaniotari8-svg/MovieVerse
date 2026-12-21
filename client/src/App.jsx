import { useEffect, useMemo, useRef, useState } from 'react';
import DiscoverControls from './components/DiscoverControls.jsx';
import HeroSection from './components/HeroSection.jsx';
import HistoryView from './components/HistoryView.jsx';
import MovieDetails from './components/MovieDetails.jsx';
import MovieGrid from './components/MovieGrid.jsx';
import Navbar from './components/Navbar.jsx';
import {
  EmptyCollectionState,
  EmptySearchState,
  ErrorState,
  HeroSkeleton,
  MovieDetailsSkeleton,
  MovieGridSkeleton,
} from './components/StateFeedback.jsx';
import WishlistView from './components/WishlistView.jsx';
import {
  discoverMovies,
  getMovieDetails,
  getTrendingMovies,
  searchMovies,
} from './services/movieApi.js';
import {
  formatDiscoverHeading,
  isSupportedCategorySlug,
  isSupportedGenreSlug,
} from './utils/discoverOptions.js';
import {
  loadHistory,
  loadWishlist,
  recordHistoryEntry,
  removeHistoryEntry,
  saveHistory,
  saveWishlist,
  toggleWishlistItem,
} from './utils/storage.js';

function parseRouteFromLocation() {
  const hash = window.location.hash || '#/';
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const state = window.history.state || {};

  if (pathPart === '/wishlist') {
    return {
      view: 'wishlist',
      query: '',
      genre: '',
      category: '',
      movieId: null,
      returnView: 'home',
      returnQuery: '',
      returnGenre: '',
      returnCategory: '',
    };
  }

  if (pathPart === '/history') {
    return {
      view: 'history',
      query: '',
      genre: '',
      category: '',
      movieId: null,
      returnView: 'home',
      returnQuery: '',
      returnGenre: '',
      returnCategory: '',
    };
  }

  if (pathPart === '/search') {
    const params = new URLSearchParams(queryPart);
    const q = (params.get('q') || '').trim();
    if (q) {
      return {
        view: 'search',
        query: q,
        genre: '',
        category: '',
        movieId: null,
        returnView: 'home',
        returnQuery: '',
        returnGenre: '',
        returnCategory: '',
      };
    }
  }

  if (pathPart === '/discover') {
    const params = new URLSearchParams(queryPart);
    const rawGenre = (params.get('genre') || '').trim().toLowerCase();
    const rawCategory = (params.get('category') || '').trim().toLowerCase();
    return {
      view: 'discover',
      query: '',
      genre: isSupportedGenreSlug(rawGenre) ? rawGenre : '',
      category: isSupportedCategorySlug(rawCategory) ? rawCategory : '',
      movieId: null,
      returnView: 'home',
      returnQuery: '',
      returnGenre: '',
      returnCategory: '',
    };
  }

  const movieMatch = pathPart.match(/^\/movie\/([1-9]\d*)$/);
  if (movieMatch) {
    return {
      view: 'details',
      query: state.returnQuery || '',
      genre: state.returnGenre || '',
      category: state.returnCategory || '',
      movieId: Number(movieMatch[1]),
      returnView: state.returnView || 'home',
      returnQuery: state.returnQuery || '',
      returnGenre: state.returnGenre || '',
      returnCategory: state.returnCategory || '',
    };
  }

  return {
    view: 'home',
    query: '',
    genre: '',
    category: '',
    movieId: null,
    returnView: 'home',
    returnQuery: '',
    returnGenre: '',
    returnCategory: '',
  };
}

function buildHashForRoute(route) {
  switch (route.view) {
    case 'wishlist':
      return '#/wishlist';
    case 'history':
      return '#/history';
    case 'search':
      return `#/search?q=${encodeURIComponent(route.query)}`;
    case 'discover': {
      const params = new URLSearchParams();
      if (route.genre) {
        params.set('genre', route.genre);
      }
      if (route.category) {
        params.set('category', route.category);
      }
      const qs = params.toString();
      return qs ? `#/discover?${qs}` : '#/discover';
    }
    case 'details':
      return `#/movie/${route.movieId}`;
    default:
      return '#/';
  }
}

function getBackLabel(returnView) {
  switch (returnView) {
    case 'search':
      return 'Back to Search Results';
    case 'discover':
      return 'Back to Discovery';
    case 'wishlist':
      return 'Back to Wishlist';
    case 'history':
      return 'Back to History';
    default:
      return 'Back to Home';
  }
}

export default function App() {
  const [route, setRoute] = useState(() => parseRouteFromLocation());

  const [trendingMovies, setTrendingMovies] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState(null);
  const [trendingAttempt, setTrendingAttempt] = useState(0);

  const [discoverState, setDiscoverState] = useState({
    key: '',
    movies: [],
    page: 1,
    totalPages: 1,
    totalResults: 0,
  });
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const [discoverError, setDiscoverError] = useState(null);
  const [discoverAttempt, setDiscoverAttempt] = useState(0);
  const [discoverLoadingMore, setDiscoverLoadingMore] = useState(false);
  const [discoverLoadMoreError, setDiscoverLoadMoreError] = useState(null);
  const lastDiscoverLoadedRef = useRef({ key: '', attempt: 0 });
  const loadMoreControllerRef = useRef(null);

  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [searchAttempt, setSearchAttempt] = useState(0);

  const [movieDetails, setMovieDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);
  const [detailsAttempt, setDetailsAttempt] = useState(0);

  const [wishlist, setWishlist] = useState(() => loadWishlist());
  const [historyEntries, setHistoryEntries] = useState(() => loadHistory());
  const [movieCache, setMovieCache] = useState({});
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [historyHydrateAttempt, setHistoryHydrateAttempt] = useState(0);

  useEffect(() => {
    saveWishlist(wishlist);
  }, [wishlist]);

  useEffect(() => {
    saveHistory(historyEntries);
  }, [historyEntries]);

  useEffect(() => {
    function handlePopState() {
      setRoute(parseRouteFromLocation());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTrending() {
      setTrendingLoading(true);
      setTrendingError(null);
      try {
        const data = await getTrendingMovies({ signal: controller.signal });
        setTrendingMovies(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setTrendingError(err.message || 'Unable to load trending movies.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setTrendingLoading(false);
        }
      }
    }

    loadTrending();
    return () => controller.abort();
  }, [trendingAttempt]);

  useEffect(() => {
    if (route.view !== 'discover') {
      return undefined;
    }

    const targetKey = `${route.genre}|${route.category}`;

    if (loadMoreControllerRef.current) {
      loadMoreControllerRef.current.abort();
      loadMoreControllerRef.current = null;
    }
    setDiscoverLoadingMore(false);
    setDiscoverLoadMoreError(null);

    if (
      lastDiscoverLoadedRef.current.key === targetKey &&
      lastDiscoverLoadedRef.current.attempt === discoverAttempt
    ) {
      setDiscoverLoading(false);
      setDiscoverError(null);
      return undefined;
    }

    const controller = new AbortController();

    async function loadDiscover() {
      setDiscoverLoading(true);
      setDiscoverError(null);
      setDiscoverState({
        key: targetKey,
        movies: [],
        page: 1,
        totalPages: 1,
        totalResults: 0,
      });

      try {
        const result = await discoverMovies(
          { genre: route.genre, category: route.category, page: 1 },
          { signal: controller.signal },
        );

        if (controller.signal.aborted) {
          return;
        }

        lastDiscoverLoadedRef.current = { key: targetKey, attempt: discoverAttempt };
        setDiscoverState({
          key: targetKey,
          movies: result.movies,
          page: result.meta.page,
          totalPages: result.meta.totalPages,
          totalResults: result.meta.totalResults,
        });
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setDiscoverError(err.message || 'Unable to load recommended movies.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setDiscoverLoading(false);
        }
      }
    }

    loadDiscover();
    return () => controller.abort();
  }, [route.view, route.genre, route.category, discoverAttempt]);

  useEffect(() => () => {
    if (loadMoreControllerRef.current) {
      loadMoreControllerRef.current.abort();
    }
  }, []);

  const activeQuery = route.view === 'search' ? route.query : '';

  useEffect(() => {
    if (route.view !== 'search' || !route.query) {
      return undefined;
    }

    const controller = new AbortController();

    async function runSearch() {
      setSearchLoading(true);
      setSearchError(null);
      try {
        const data = await searchMovies(route.query, { signal: controller.signal });
        setSearchResults(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setSearchError(err.message || 'Unable to complete search.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }

    runSearch();
    return () => controller.abort();
  }, [route.view, route.query, searchAttempt]);

  useEffect(() => {
    if (route.view !== 'details' || !route.movieId) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadDetails() {
      setDetailsLoading(true);
      setDetailsError(null);
      setMovieDetails(null);
      try {
        const data = await getMovieDetails(route.movieId, { signal: controller.signal });
        setMovieDetails(data);
        if (data?.id) {
          setMovieCache((prev) => ({ ...prev, [data.id]: data }));
          setHistoryEntries((prev) => recordHistoryEntry(prev, data.id));
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setDetailsError(err.message || 'Unable to load movie details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setDetailsLoading(false);
        }
      }
    }

    loadDetails();
    return () => controller.abort();
  }, [route.view, route.movieId, detailsAttempt]);

  const knownMoviesById = useMemo(() => {
    const map = new Map();
    for (const movie of trendingMovies) {
      if (movie?.id) map.set(movie.id, movie);
    }
    for (const movie of discoverState.movies) {
      if (movie?.id) map.set(movie.id, movie);
    }
    for (const movie of searchResults) {
      if (movie?.id) map.set(movie.id, movie);
    }
    for (const movie of wishlist) {
      if (movie?.id) map.set(movie.id, movie);
    }
    for (const movie of Object.values(movieCache)) {
      if (movie?.id) map.set(movie.id, movie);
    }
    return map;
  }, [trendingMovies, discoverState.movies, searchResults, wishlist, movieCache]);

  useEffect(() => {
    if (route.view !== 'history' || historyEntries.length === 0) {
      return undefined;
    }

    const missingIds = historyEntries
      .map((entry) => entry.id)
      .filter((id) => !knownMoviesById.has(id));

    if (missingIds.length === 0) {
      setHistoryError(null);
      setHistoryLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    async function hydrateHistory() {
      setHistoryLoading(true);
      setHistoryError(null);
      try {
        const results = await Promise.allSettled(
          missingIds.map((id) => getMovieDetails(id, { signal: controller.signal })),
        );

        if (controller.signal.aborted) {
          return;
        }

        const fetched = {};
        let firstErrorMessage = null;

        for (const result of results) {
          if (result.status === 'fulfilled' && result.value?.id) {
            fetched[result.value.id] = result.value;
          } else if (result.status === 'rejected' && result.reason?.name !== 'AbortError') {
            firstErrorMessage =
              firstErrorMessage || result.reason?.message || 'Unable to load movie details.';
          }
        }

        if (Object.keys(fetched).length > 0) {
          setMovieCache((prev) => ({ ...prev, ...fetched }));
        }
        setHistoryError(firstErrorMessage);
      } finally {
        if (!controller.signal.aborted) {
          setHistoryLoading(false);
        }
      }
    }

    hydrateHistory();
    return () => controller.abort();
  }, [route.view, historyEntries, knownMoviesById, historyHydrateAttempt]);

  function navigateTo(nextRoute, { scrollTop = true } = {}) {
    const currentHash = window.location.hash || '#/';
    const nextHash = buildHashForRoute(nextRoute);
    if (currentHash !== nextHash) {
      window.history.pushState(
        {
          returnView: nextRoute.returnView || 'home',
          returnQuery: nextRoute.returnQuery || '',
          returnGenre: nextRoute.returnGenre || '',
          returnCategory: nextRoute.returnCategory || '',
          fromInApp: Boolean(nextRoute.fromInApp),
        },
        '',
        nextHash,
      );
    }
    setRoute(nextRoute);
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleNavigate(target) {
    setDetailsError(null);
    if (target === 'wishlist') {
      navigateTo({
        view: 'wishlist',
        query: '',
        genre: '',
        category: '',
        movieId: null,
        returnView: 'home',
        returnQuery: '',
        returnGenre: '',
        returnCategory: '',
      });
      return;
    }
    if (target === 'history') {
      navigateTo({
        view: 'history',
        query: '',
        genre: '',
        category: '',
        movieId: null,
        returnView: 'home',
        returnQuery: '',
        returnGenre: '',
        returnCategory: '',
      });
      return;
    }
    setSearchResults([]);
    setSearchError(null);
    navigateTo({
      view: 'home',
      query: '',
      genre: '',
      category: '',
      movieId: null,
      returnView: 'home',
      returnQuery: '',
      returnGenre: '',
      returnCategory: '',
    });
  }

  function handleSearch(query) {
    navigateTo({
      view: 'search',
      query,
      genre: '',
      category: '',
      movieId: null,
      returnView: 'home',
      returnQuery: '',
      returnGenre: '',
      returnCategory: '',
    });
  }

  function handleSelectDiscoverGenre(nextGenre) {
    const currentGenre = route.view === 'discover' ? route.genre : '';
    const currentCategory = route.view === 'discover' ? route.category : '';

    if (route.view === 'discover' && nextGenre === currentGenre) {
      return;
    }
    if (route.view === 'home' && !nextGenre) {
      return;
    }

    if (!nextGenre && !currentCategory) {
      handleNavigate('home');
      return;
    }

    navigateTo(
      {
        view: 'discover',
        query: '',
        genre: nextGenre,
        category: currentCategory,
        movieId: null,
        returnView: 'home',
        returnQuery: '',
        returnGenre: '',
        returnCategory: '',
      },
      { scrollTop: route.view !== 'discover' },
    );
  }

  function handleSelectDiscoverCategory(nextCategory) {
    const currentGenre = route.view === 'discover' ? route.genre : '';
    const currentCategory = route.view === 'discover' ? route.category : '';

    if (route.view === 'discover' && nextCategory === currentCategory) {
      return;
    }
    if (route.view === 'home' && !nextCategory) {
      return;
    }

    if (!currentGenre && !nextCategory) {
      handleNavigate('home');
      return;
    }

    navigateTo(
      {
        view: 'discover',
        query: '',
        genre: currentGenre,
        category: nextCategory,
        movieId: null,
        returnView: 'home',
        returnQuery: '',
        returnGenre: '',
        returnCategory: '',
      },
      { scrollTop: route.view !== 'discover' },
    );
  }

  async function handleLoadMoreDiscover() {
    if (
      route.view !== 'discover' ||
      discoverLoading ||
      discoverLoadingMore ||
      discoverState.page >= discoverState.totalPages
    ) {
      return;
    }

    const targetKey = `${route.genre}|${route.category}`;
    const nextPage = discoverState.page + 1;

    if (loadMoreControllerRef.current) {
      loadMoreControllerRef.current.abort();
    }
    const controller = new AbortController();
    loadMoreControllerRef.current = controller;

    setDiscoverLoadingMore(true);
    setDiscoverLoadMoreError(null);

    try {
      const result = await discoverMovies(
        { genre: route.genre, category: route.category, page: nextPage },
        { signal: controller.signal },
      );

      if (controller.signal.aborted) {
        return;
      }

      setDiscoverState((prev) => {
        if (prev.key !== targetKey) {
          return prev;
        }
        const seen = new Set(prev.movies.map((m) => m.id));
        const appended = result.movies.filter((m) => !seen.has(m.id));
        return {
          key: targetKey,
          movies: [...prev.movies, ...appended],
          page: result.meta.page,
          totalPages: result.meta.totalPages,
          totalResults: result.meta.totalResults,
        };
      });
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setDiscoverLoadMoreError(err.message || 'Unable to load more movies.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setDiscoverLoadingMore(false);
        loadMoreControllerRef.current = null;
      }
    }
  }

  function handleSelectMovie(movieId) {
    const returnView = route.view === 'details' ? route.returnView : route.view;
    const returnQuery =
      returnView === 'search'
        ? route.view === 'details'
          ? route.returnQuery
          : route.query
        : '';
    const returnGenre =
      returnView === 'discover'
        ? route.view === 'details'
          ? route.returnGenre
          : route.genre
        : '';
    const returnCategory =
      returnView === 'discover'
        ? route.view === 'details'
          ? route.returnCategory
          : route.category
        : '';

    navigateTo({
      view: 'details',
      query: returnQuery,
      genre: returnGenre,
      category: returnCategory,
      movieId,
      returnView,
      returnQuery,
      returnGenre,
      returnCategory,
      fromInApp: route.view !== 'details',
    });
  }

  function handleBackFromDetails() {
    setDetailsError(null);
    if (window.history.state?.fromInApp) {
      window.history.back();
      return;
    }
    if (route.returnView === 'search' && route.returnQuery) {
      navigateTo({
        view: 'search',
        query: route.returnQuery,
        genre: '',
        category: '',
        movieId: null,
        returnView: 'home',
        returnQuery: '',
        returnGenre: '',
        returnCategory: '',
      });
      return;
    }
    if (route.returnView === 'discover') {
      navigateTo({
        view: 'discover',
        query: '',
        genre: route.returnGenre,
        category: route.returnCategory,
        movieId: null,
        returnView: 'home',
        returnQuery: '',
        returnGenre: '',
        returnCategory: '',
      });
      return;
    }
    if (route.returnView === 'wishlist') {
      handleNavigate('wishlist');
      return;
    }
    if (route.returnView === 'history') {
      handleNavigate('history');
      return;
    }
    handleNavigate('home');
  }

  function handleToggleWishlist(movie) {
    setWishlist((prev) => toggleWishlistItem(prev, movie));
  }

  function handleRemoveHistoryEntry(movieId) {
    setHistoryEntries((prev) => removeHistoryEntry(prev, movieId));
  }

  function handleClearHistory() {
    setHistoryEntries([]);
    setHistoryError(null);
  }

  const wishlistIds = useMemo(() => new Set(wishlist.map((item) => item.id)), [wishlist]);

  const historyMovies = useMemo(
    () =>
      historyEntries
        .map((entry) => {
          const movie = knownMoviesById.get(entry.id);
          return movie ? { ...movie, viewedAt: entry.viewedAt } : null;
        })
        .filter(Boolean),
    [historyEntries, knownMoviesById],
  );

  const featuredMovie =
    trendingMovies.find((movie) => Boolean(movie.backdrop_path)) || trendingMovies[0] || null;

  const backLabel = getBackLabel(route.returnView);
  const activeNav = route.view === 'discover' ? 'home' : route.view;
  const discoverHeading = formatDiscoverHeading(route.genre, route.category);
  const hasMoreDiscover = discoverState.page < discoverState.totalPages;

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0d] text-[#f5f3ee]">
      <Navbar
        activeNav={activeNav}
        wishlistCount={wishlist.length}
        historyCount={historyEntries.length}
        searchQuery={activeQuery}
        onSearch={handleSearch}
        onNavigate={handleNavigate}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {route.view === 'details' && (
          <>
            {detailsLoading && <MovieDetailsSkeleton />}
            {!detailsLoading && detailsError && (
              <ErrorState
                title="Unable to load movie details"
                message={detailsError}
                onRetry={() => setDetailsAttempt((n) => n + 1)}
                onBack={handleBackFromDetails}
                backLabel={backLabel}
              />
            )}
            {!detailsLoading && !detailsError && movieDetails && (
              <MovieDetails
                movie={movieDetails}
                backLabel={backLabel}
                isWishlisted={wishlistIds.has(movieDetails.id)}
                onBack={handleBackFromDetails}
                onToggleWishlist={handleToggleWishlist}
              />
            )}
          </>
        )}

        {route.view === 'wishlist' && (
          <WishlistView
            movies={wishlist}
            wishlistIds={wishlistIds}
            onSelectMovie={handleSelectMovie}
            onToggleWishlist={handleToggleWishlist}
            onExploreTrending={() => handleNavigate('home')}
          />
        )}

        {route.view === 'history' && (
          <HistoryView
            totalEntries={historyEntries.length}
            movies={historyMovies}
            loading={historyLoading}
            error={historyError}
            wishlistIds={wishlistIds}
            onSelectMovie={handleSelectMovie}
            onToggleWishlist={handleToggleWishlist}
            onRemoveEntry={handleRemoveHistoryEntry}
            onClearHistory={handleClearHistory}
            onRetryHydration={() => setHistoryHydrateAttempt((n) => n + 1)}
            onExploreTrending={() => handleNavigate('home')}
          />
        )}

        {route.view === 'search' && (
          <section aria-label="Search results" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a84c]">
                  Catalog Search
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#f5f3ee]">
                  Results for &ldquo;{route.query}&rdquo;
                </h1>
              </div>
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className="rounded-lg border border-white/15 bg-[#141419] px-4 py-2 text-sm font-medium text-[#f5f3ee] transition hover:border-[#c9a84c]/50 hover:text-[#e5c76b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
              >
                Back to Trending
              </button>
            </div>

            {searchLoading && <MovieGridSkeleton count={10} />}
            {!searchLoading && searchError && (
              <ErrorState
                title="Search unavailable"
                message={searchError}
                onRetry={() => setSearchAttempt((n) => n + 1)}
                onBack={() => handleNavigate('home')}
                backLabel="Back to Trending"
              />
            )}
            {!searchLoading && !searchError && searchResults.length === 0 && (
              <EmptySearchState query={route.query} onReset={() => handleNavigate('home')} />
            )}
            {!searchLoading && !searchError && searchResults.length > 0 && (
              <MovieGrid
                movies={searchResults}
                wishlistIds={wishlistIds}
                onSelectMovie={handleSelectMovie}
                onToggleWishlist={handleToggleWishlist}
              />
            )}
          </section>
        )}

        {route.view === 'discover' && (
          <div className="space-y-8">
            <DiscoverControls
              selectedGenre={route.genre}
              selectedCategory={route.category}
              isDiscoverActive
              onSelectGenre={handleSelectDiscoverGenre}
              onSelectCategory={handleSelectDiscoverCategory}
              onReset={() => handleNavigate('home')}
            />

            <section aria-label="Filtered movie recommendations" className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a84c]">
                    Curated Discovery
                  </p>
                  <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#f5f3ee]">
                    {discoverHeading}
                  </h1>
                </div>
                {!discoverLoading && !discoverError && (
                  <span className="text-xs sm:text-sm text-[#a19e96]">
                    Showing {discoverState.movies.length}
                    {discoverState.totalResults > discoverState.movies.length
                      ? ` of ${discoverState.totalResults.toLocaleString()}`
                      : ''}{' '}
                    {discoverState.movies.length === 1 ? 'title' : 'titles'}
                  </span>
                )}
              </div>

              {discoverLoading && <MovieGridSkeleton count={10} />}

              {!discoverLoading && discoverError && (
                <ErrorState
                  title="Unable to load recommendations"
                  message={discoverError}
                  onRetry={() => {
                    lastDiscoverLoadedRef.current = { key: '', attempt: 0 };
                    setDiscoverAttempt((n) => n + 1);
                  }}
                  onBack={() => handleNavigate('home')}
                  backLabel="Back to Trending"
                />
              )}

              {!discoverLoading && !discoverError && discoverState.movies.length === 0 && (
                <EmptyCollectionState
                  icon="search"
                  title="No movies matched these filters"
                  description={`No titles were found for ${discoverHeading}. Try switching categories, choosing another genre, or returning to Trending.`}
                  actionLabel="Back to Trending"
                  onAction={() => handleNavigate('home')}
                />
              )}

              {!discoverLoading && !discoverError && discoverState.movies.length > 0 && (
                <>
                  <MovieGrid
                    movies={discoverState.movies}
                    wishlistIds={wishlistIds}
                    onSelectMovie={handleSelectMovie}
                    onToggleWishlist={handleToggleWishlist}
                  />

                  <div className="pt-4 flex flex-col items-center gap-3">
                    {discoverLoadMoreError && (
                      <p role="alert" className="text-xs sm:text-sm text-[#e0b85c]">
                        {discoverLoadMoreError}
                      </p>
                    )}

                    {hasMoreDiscover ? (
                      <button
                        type="button"
                        onClick={handleLoadMoreDiscover}
                        disabled={discoverLoadingMore}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#c9a84c]/45 bg-[#c9a84c]/15 px-6 py-2.5 text-sm font-semibold text-[#e5c76b] transition hover:bg-[#c9a84c]/25 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
                      >
                        {discoverLoadingMore ? 'Loading more films...' : 'Load More Movies'}
                      </button>
                    ) : (
                      <p className="text-xs text-[#6e6b64]">
                        All available results loaded (page {discoverState.page} of{' '}
                        {discoverState.totalPages})
                      </p>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {route.view === 'home' && (
          <div className="space-y-10">
            {trendingLoading && (
              <>
                <HeroSkeleton />
                <DiscoverControls
                  selectedGenre=""
                  selectedCategory=""
                  isDiscoverActive={false}
                  onSelectGenre={handleSelectDiscoverGenre}
                  onSelectCategory={handleSelectDiscoverCategory}
                  onReset={() => handleNavigate('home')}
                />
                <section aria-label="Loading trending movies" className="space-y-6">
                  <div className="h-8 w-56 rounded bg-white/10 animate-pulse" />
                  <MovieGridSkeleton count={10} />
                </section>
              </>
            )}

            {!trendingLoading && trendingError && (
              <>
                <DiscoverControls
                  selectedGenre=""
                  selectedCategory=""
                  isDiscoverActive={false}
                  onSelectGenre={handleSelectDiscoverGenre}
                  onSelectCategory={handleSelectDiscoverCategory}
                  onReset={() => handleNavigate('home')}
                />
                <ErrorState
                  title="Unable to load trending films"
                  message={trendingError}
                  onRetry={() => setTrendingAttempt((n) => n + 1)}
                />
              </>
            )}

            {!trendingLoading && !trendingError && (
              <>
                <HeroSection movie={featuredMovie} onSelectMovie={handleSelectMovie} />

                <DiscoverControls
                  selectedGenre=""
                  selectedCategory=""
                  isDiscoverActive={false}
                  onSelectGenre={handleSelectDiscoverGenre}
                  onSelectCategory={handleSelectDiscoverCategory}
                  onReset={() => handleNavigate('home')}
                />

                <section aria-label="Trending movies" className="space-y-6">
                  <div className="flex items-end justify-between border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a84c]">
                        Weekly Curated
                      </p>
                      <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#f5f3ee]">
                        Trending This Week
                      </h2>
                    </div>
                    <span className="text-xs sm:text-sm text-[#a19e96]">
                      {trendingMovies.length} {trendingMovies.length === 1 ? 'title' : 'titles'}
                    </span>
                  </div>

                  {trendingMovies.length > 0 ? (
                    <MovieGrid
                      movies={trendingMovies}
                      wishlistIds={wishlistIds}
                      onSelectMovie={handleSelectMovie}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  ) : (
                    <p className="py-12 text-center text-[#a19e96]">
                      No trending movies are currently available.
                    </p>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-[#6e6b64]">
        MovieVerse 2.1 &mdash; Powered by our Express API &amp; TMDB metadata
      </footer>
    </div>
  );
}
