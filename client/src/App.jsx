import { useEffect, useMemo, useState } from 'react';
import HeroSection from './components/HeroSection.jsx';
import HistoryView from './components/HistoryView.jsx';
import MovieDetails from './components/MovieDetails.jsx';
import MovieGrid from './components/MovieGrid.jsx';
import Navbar from './components/Navbar.jsx';
import {
  EmptySearchState,
  ErrorState,
  HeroSkeleton,
  MovieDetailsSkeleton,
  MovieGridSkeleton,
} from './components/StateFeedback.jsx';
import WishlistView from './components/WishlistView.jsx';
import {
  getMovieDetails,
  getTrendingMovies,
  searchMovies,
} from './services/movieApi.js';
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
    return { view: 'wishlist', query: '', movieId: null, returnView: 'home', returnQuery: '' };
  }

  if (pathPart === '/history') {
    return { view: 'history', query: '', movieId: null, returnView: 'home', returnQuery: '' };
  }

  if (pathPart === '/search') {
    const params = new URLSearchParams(queryPart);
    const q = (params.get('q') || '').trim();
    if (q) {
      return { view: 'search', query: q, movieId: null, returnView: 'home', returnQuery: '' };
    }
  }

  const movieMatch = pathPart.match(/^\/movie\/([1-9]\d*)$/);
  if (movieMatch) {
    return {
      view: 'details',
      query: state.returnQuery || '',
      movieId: Number(movieMatch[1]),
      returnView: state.returnView || 'home',
      returnQuery: state.returnQuery || '',
    };
  }

  return { view: 'home', query: '', movieId: null, returnView: 'home', returnQuery: '' };
}

function buildHashForRoute(route) {
  switch (route.view) {
    case 'wishlist':
      return '#/wishlist';
    case 'history':
      return '#/history';
    case 'search':
      return `#/search?q=${encodeURIComponent(route.query)}`;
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
  }, [trendingMovies, searchResults, wishlist, movieCache]);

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
            firstErrorMessage = firstErrorMessage || result.reason?.message || 'Unable to load movie details.';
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

  function navigateTo(nextRoute) {
    const currentHash = window.location.hash || '#/';
    const nextHash = buildHashForRoute(nextRoute);
    if (currentHash !== nextHash) {
      window.history.pushState(
        {
          returnView: nextRoute.returnView || 'home',
          returnQuery: nextRoute.returnQuery || '',
          fromInApp: Boolean(nextRoute.fromInApp),
        },
        '',
        nextHash,
      );
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNavigate(target) {
    setDetailsError(null);
    if (target === 'wishlist') {
      navigateTo({ view: 'wishlist', query: '', movieId: null, returnView: 'home', returnQuery: '' });
      return;
    }
    if (target === 'history') {
      navigateTo({ view: 'history', query: '', movieId: null, returnView: 'home', returnQuery: '' });
      return;
    }
    setSearchResults([]);
    setSearchError(null);
    navigateTo({ view: 'home', query: '', movieId: null, returnView: 'home', returnQuery: '' });
  }

  function handleSearch(query) {
    navigateTo({ view: 'search', query, movieId: null, returnView: 'home', returnQuery: '' });
  }

  function handleSelectMovie(movieId) {
    const returnView = route.view === 'details' ? route.returnView : route.view;
    const returnQuery =
      returnView === 'search'
        ? route.view === 'details'
          ? route.returnQuery
          : route.query
        : '';

    navigateTo({
      view: 'details',
      query: returnQuery,
      movieId,
      returnView,
      returnQuery,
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
        movieId: null,
        returnView: 'home',
        returnQuery: '',
      });
      return;
    }
    if (route.returnView === 'wishlist') {
      navigateTo({ view: 'wishlist', query: '', movieId: null, returnView: 'home', returnQuery: '' });
      return;
    }
    if (route.returnView === 'history') {
      navigateTo({ view: 'history', query: '', movieId: null, returnView: 'home', returnQuery: '' });
      return;
    }
    navigateTo({ view: 'home', query: '', movieId: null, returnView: 'home', returnQuery: '' });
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

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0d] text-[#f5f3ee]">
      <Navbar
        activeNav={route.view}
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

        {route.view === 'home' && (
          <div className="space-y-12">
            {trendingLoading && (
              <>
                <HeroSkeleton />
                <section aria-label="Loading trending movies" className="space-y-6">
                  <div className="h-8 w-56 rounded bg-white/10 animate-pulse" />
                  <MovieGridSkeleton count={10} />
                </section>
              </>
            )}

            {!trendingLoading && trendingError && (
              <ErrorState
                title="Unable to load trending films"
                message={trendingError}
                onRetry={() => setTrendingAttempt((n) => n + 1)}
              />
            )}

            {!trendingLoading && !trendingError && (
              <>
                <HeroSection movie={featuredMovie} onSelectMovie={handleSelectMovie} />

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
        MovieVerse 2.0 &mdash; Powered by our Express API &amp; TMDB metadata
      </footer>
    </div>
  );
}
