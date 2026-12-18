import { useState } from 'react';
import MovieGrid from './MovieGrid.jsx';
import {
  EmptyCollectionState,
  ErrorState,
  MovieGridSkeleton,
} from './StateFeedback.jsx';

export default function HistoryView({
  totalEntries,
  movies,
  loading,
  error,
  wishlistIds,
  onSelectMovie,
  onToggleWishlist,
  onRemoveEntry,
  onClearHistory,
  onRetryHydration,
  onExploreTrending,
}) {
  const [confirmingClear, setConfirmingClear] = useState(false);

  function handleConfirmClear() {
    setConfirmingClear(false);
    onClearHistory();
  }

  return (
    <section aria-label="Viewing history" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a84c]">
            Recently Viewed
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#f5f3ee]">
            Viewing History
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs sm:text-sm text-[#a19e96]">
            {totalEntries} {totalEntries === 1 ? 'title' : 'titles'}
          </span>

          {totalEntries > 0 && !confirmingClear && (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="rounded-lg border border-white/15 bg-[#141419] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#d4d0c8] transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
            >
              Clear History
            </button>
          )}
        </div>
      </div>

      {confirmingClear && totalEntries > 0 && (
        <div
          role="alertdialog"
          aria-labelledby="clear-history-heading"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-red-400/30 bg-[#181214] p-4 sm:p-5"
        >
          <div>
            <h2 id="clear-history-heading" className="text-sm font-semibold text-[#f5f3ee]">
              Clear your entire viewing history?
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#a19e96]">
              This removes all {totalEntries} recorded {totalEntries === 1 ? 'entry' : 'entries'} from this browser.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleConfirmClear}
              className="rounded-lg bg-red-500/90 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 cursor-pointer"
            >
              Confirm Clear
            </button>
            <button
              type="button"
              onClick={() => setConfirmingClear(false)}
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs sm:text-sm font-medium text-[#f5f3ee] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {totalEntries === 0 ? (
        <EmptyCollectionState
          icon="clock"
          title="No viewing history yet"
          description="Movies you open to view details will appear here automatically, ordered from most recently viewed."
          actionLabel="Explore Trending Films"
          onAction={onExploreTrending}
        />
      ) : (
        <>
          {loading && movies.length === 0 && <MovieGridSkeleton count={Math.min(totalEntries, 5)} />}

          {error && movies.length === 0 && (
            <ErrorState
              title="Unable to load viewing history"
              message={error}
              onRetry={onRetryHydration}
              onBack={onExploreTrending}
              backLabel="Explore Trending Films"
            />
          )}

          {movies.length > 0 && (
            <>
              {error && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#c9a84c]/25 bg-[#141419] px-4 py-3 text-xs sm:text-sm text-[#d4d0c8]"
                >
                  <span>Some history items could not be refreshed from the backend: {error}</span>
                  <button
                    type="button"
                    onClick={onRetryHydration}
                    className="rounded-md bg-[#c9a84c]/15 px-3 py-1 font-medium text-[#e5c76b] hover:bg-[#c9a84c]/25 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}
              <MovieGrid
                movies={movies}
                wishlistIds={wishlistIds}
                onSelectMovie={onSelectMovie}
                onToggleWishlist={onToggleWishlist}
                onRemoveHistory={onRemoveEntry}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
