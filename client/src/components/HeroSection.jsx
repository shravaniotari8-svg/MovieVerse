import { useState } from 'react';
import { getBackdropUrl } from '../services/movieApi.js';
import { formatRating, formatReleaseDate } from '../utils/formatters.js';

export default function HeroSection({ movie, onSelectMovie }) {
  const [failedPath, setFailedPath] = useState(null);

  if (!movie) {
    return null;
  }

  const backdropUrl =
    movie.backdrop_path && failedPath !== movie.backdrop_path
      ? getBackdropUrl(movie.backdrop_path)
      : null;

  return (
    <section
      aria-label="Featured trending movie"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#141419] min-h-[380px] sm:min-h-[450px] lg:min-h-[500px] flex items-end"
    >
      {backdropUrl ? (
        <img
          src={backdropUrl}
          alt={`${movie.title} backdrop`}
          onError={() => setFailedPath(movie.backdrop_path)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(201,168,76,0.14),transparent_55%),linear-gradient(135deg,#181820_0%,#0c0c10_100%)]"
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0a0a0d] via-[#0a0a0d]/70 to-[#0a0a0d]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0a0a0d]/90 via-[#0a0a0d]/45 to-transparent"
      />

      <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
            <span className="h-px w-6 bg-[#c9a84c]" aria-hidden="true" />
            Featured This Week
          </p>

          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#f5f3ee] leading-tight">
            {movie.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#d4d0c8]">
            <span>{formatReleaseDate(movie.release_date)}</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#e5c76b]">
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.447a1 1 0 0 0-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.539 1.118l-3.367-2.447a1 1 0 0 0-1.176 0l-3.367 2.447c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 0 0-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.957Z" />
              </svg>
              {formatRating(movie.vote_average)}
            </span>
          </div>

          <p className="mt-4 text-sm sm:text-base text-[#b8b4aa] leading-relaxed line-clamp-3">
            {movie.overview || 'Overview unavailable.'}
          </p>

          <div className="mt-7">
            <button
              type="button"
              onClick={() => onSelectMovie(movie.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#c9a84c] px-6 py-3 text-sm font-semibold text-[#0a0a0d] transition hover:bg-[#d8b85c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
            >
              View Details
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
