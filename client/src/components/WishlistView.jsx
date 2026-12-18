import MovieGrid from './MovieGrid.jsx';
import { EmptyCollectionState } from './StateFeedback.jsx';

export default function WishlistView({
  movies,
  wishlistIds,
  onSelectMovie,
  onToggleWishlist,
  onExploreTrending,
}) {
  return (
    <section aria-label="Wishlist" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a84c]">
            Saved Collection
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#f5f3ee]">
            Your Wishlist
          </h1>
        </div>
        <span className="text-xs sm:text-sm text-[#a19e96]">
          {movies.length} {movies.length === 1 ? 'title' : 'titles'}
        </span>
      </div>

      {movies.length === 0 ? (
        <EmptyCollectionState
          icon="bookmark"
          title="Your wishlist is empty"
          description="Save films you want to watch later by selecting Add to Wishlist on any movie card or details page."
          actionLabel="Explore Trending Films"
          onAction={onExploreTrending}
        />
      ) : (
        <MovieGrid
          movies={movies}
          wishlistIds={wishlistIds}
          onSelectMovie={onSelectMovie}
          onToggleWishlist={onToggleWishlist}
        />
      )}
    </section>
  );
}
