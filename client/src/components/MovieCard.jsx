import { formatRating, formatReleaseYear, formatViewedAt } from '../utils/formatters.js';
import PosterArtwork from './PosterArtwork.jsx';

export default function MovieCard({
  movie,
  isWishlisted = false,
  onSelectMovie,
  onToggleWishlist,
  viewedAt = null,
  onRemoveHistory = null,
}) {
  return (
    <article className="group flex flex-col rounded-xl border border-white/10 bg-[#141419] transition duration-300 hover:-translate-y-1 hover:border-[#c9a84c]/45">
      <button
        type="button"
        onClick={() => onSelectMovie(movie.id)}
        aria-label={`View details for ${movie.title}`}
        className="block w-full rounded-t-xl text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a84c] cursor-pointer"
      >
        <PosterArtwork
          posterPath={movie.poster_path}
          title={movie.title}
          hoverHighlight
          className="rounded-t-xl border-b border-white/5"
        />

        <div className="w-full p-3.5 sm:p-4 pb-2.5">
          <h3 className="text-sm sm:text-base font-semibold text-[#f5f3ee] leading-snug line-clamp-2 group-hover:text-[#e5c76b] transition-colors">
            {movie.title}
          </h3>

          <div className="mt-2.5 flex items-center justify-between text-xs text-[#a19e96]">
            <span>{formatReleaseYear(movie.release_date)}</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#d4af37]">
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.447a1 1 0 0 0-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.539 1.118l-3.367-2.447a1 1 0 0 0-1.176 0l-3.367 2.447c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 0 0-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.957Z" />
              </svg>
              {formatRating(movie.vote_average)}
            </span>
          </div>

          {viewedAt && (
            <p className="mt-2 text-[11px] text-[#8f8c84]">
              Viewed {formatViewedAt(viewedAt)}
            </p>
          )}
        </div>
      </button>

      <div className="mt-auto flex items-center gap-2 px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-1">
        <button
          type="button"
          onClick={() => onToggleWishlist(movie)}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `Remove ${movie.title} from wishlist`
              : `Add ${movie.title} to wishlist`
          }
          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer ${
            isWishlisted
              ? 'border-[#c9a84c]/50 bg-[#c9a84c]/15 text-[#e5c76b] hover:bg-[#c9a84c]/25'
              : 'border-white/12 bg-white/5 text-[#d4d0c8] hover:border-[#c9a84c]/45 hover:text-[#e5c76b]'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 shrink-0"
            fill={isWishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z"
            />
          </svg>
          <span>{isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
        </button>

        {onRemoveHistory && (
          <button
            type="button"
            onClick={() => onRemoveHistory(movie.id)}
            aria-label={`Remove ${movie.title} from history`}
            title="Remove from history"
            className="inline-flex items-center justify-center rounded-lg border border-white/12 bg-white/5 px-2.5 py-1.5 text-xs text-[#a19e96] transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
          >
            Remove
          </button>
        )}
      </div>
    </article>
  );
}
