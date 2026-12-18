import { useState } from 'react';
import { getBackdropUrl } from '../services/movieApi.js';
import { formatRating, formatReleaseDate, formatRuntime } from '../utils/formatters.js';
import PosterArtwork from './PosterArtwork.jsx';

export default function MovieDetails({
  movie,
  backLabel,
  isWishlisted = false,
  onBack,
  onToggleWishlist,
}) {
  const [failedBackdrop, setFailedBackdrop] = useState(null);

  const backdropUrl =
    movie.backdrop_path && failedBackdrop !== movie.backdrop_path
      ? getBackdropUrl(movie.backdrop_path)
      : null;

  const runtimeLabel = formatRuntime(movie.runtime);
  const genres = Array.isArray(movie.genres) ? movie.genres : [];

  return (
    <article aria-label={`${movie.title} details`} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#141419] px-4 py-2 text-sm font-medium text-[#f5f3ee] transition hover:border-[#c9a84c]/50 hover:text-[#e5c76b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
          </svg>
          {backLabel}
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(movie)}
          aria-pressed={isWishlisted}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer ${
            isWishlisted
              ? 'border-[#c9a84c]/60 bg-[#c9a84c]/15 text-[#e5c76b] hover:bg-[#c9a84c]/25'
              : 'border-white/15 bg-[#141419] text-[#f5f3ee] hover:border-[#c9a84c]/50 hover:text-[#e5c76b]'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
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
          {isWishlisted ? 'Wishlisted — Remove' : 'Add to Wishlist'}
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#141419]">
        <div className="relative h-56 sm:h-80 lg:h-96 w-full overflow-hidden rounded-t-2xl bg-[#101015]">
          {backdropUrl ? (
            <img
              src={backdropUrl}
              alt={`${movie.title} backdrop`}
              onError={() => setFailedBackdrop(movie.backdrop_path)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-full w-full bg-[radial-gradient(circle_at_top_right,rgba(201,168,76,0.14),transparent_55%),linear-gradient(135deg,#181820_0%,#0c0c10_100%)]"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#141419] via-[#141419]/45 to-transparent"
          />
        </div>

        <div className="relative z-10 px-6 pb-8 sm:px-10 sm:pb-12">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-40 sm:w-52 md:w-60 shrink-0 self-start -mt-20 sm:-mt-28">
              <PosterArtwork
                posterPath={movie.poster_path}
                title={movie.title}
                naturalHeight
                className="rounded-xl border border-white/15 shadow-2xl"
              />
            </div>

            <div className="flex-1 pt-2 md:pt-4">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#f5f3ee]">
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="mt-2 text-base italic text-[#c9a84c]/90">
                  &ldquo;{movie.tagline}&rdquo;
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#d4d0c8]">
                <span>{formatReleaseDate(movie.release_date)}</span>
                {runtimeLabel && <span>{runtimeLabel}</span>}
                <span className="inline-flex items-center gap-1.5 font-medium text-[#e5c76b]">
                  <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.447a1 1 0 0 0-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.539 1.118l-3.367-2.447a1 1 0 0 0-1.176 0l-3.367 2.447c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 0 0-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.957Z" />
                  </svg>
                  {formatRating(movie.vote_average)}
                  {typeof movie.vote_count === 'number' && movie.vote_count > 0 && (
                    <span className="text-[#a19e96] font-normal">
                      ({movie.vote_count.toLocaleString()} votes)
                    </span>
                  )}
                </span>
                {movie.status && (
                  <span className="text-[#a19e96]">{movie.status}</span>
                )}
              </div>

              {genres.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2" aria-label="Genres">
                  {genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 px-3 py-1 text-xs font-medium text-[#e5c76b]"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-7 border-t border-white/10 pt-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a19e96]">
                  Overview
                </h2>
                <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#d4d0c8]">
                  {movie.overview || 'No overview is available for this title.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
