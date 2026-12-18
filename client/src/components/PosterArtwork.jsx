import { useState } from 'react';
import { getPosterUrl } from '../services/movieApi.js';

/**
 * Displays a complete movie poster with object-fit: contain (no cropping or stretching)
 * inside a consistent 2:3 container, with a refined fallback when missing or failed.
 */
export default function PosterArtwork({
  posterPath,
  title,
  className = '',
  hoverHighlight = false,
  naturalHeight = false,
}) {
  const [failedPath, setFailedPath] = useState(null);

  const posterUrl =
    posterPath && failedPath !== posterPath ? getPosterUrl(posterPath) : null;

  const useNaturalFrame = naturalHeight && Boolean(posterUrl);

  return (
    <div
      className={`relative w-full shrink-0 bg-[#101015] flex items-center justify-center p-1.5 ${
        useNaturalFrame ? '' : 'aspect-[2/3]'
      } ${className}`}
    >
      {posterUrl ? (
        <img
          src={posterUrl}
          alt={`${title} poster`}
          loading="lazy"
          onError={() => setFailedPath(posterPath)}
          className={`${
            useNaturalFrame ? 'block h-auto w-full' : 'h-full w-full'
          } object-contain object-center transition duration-300 ${
            hoverHighlight ? 'group-hover:brightness-110' : ''
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-lg px-4 text-center bg-[radial-gradient(circle_at_top,rgba(201,168,76,0.12),transparent_65%),linear-gradient(180deg,#181820_0%,#0f0f14_100%)]">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 text-[#c9a84c]/80">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h1.5C5.496 19.5 6 18.996 6 18.375m-3.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-1.5A1.125 1.125 0 0 1 18 18.375M20.625 4.5H3.375m17.25 0c.621 0 1.125.504 1.125 1.125M20.625 4.5h-1.5C18.504 4.5 18 5.004 18 5.625m3.75 0v1.5c0 .621-.504 1.125-1.125 1.125M3.375 4.5c-.621 0-1.125.504-1.125 1.125M3.375 4.5h1.5C5.496 4.5 6 5.004 6 5.625m-3.75 0v1.5c0 .621.504 1.125 1.125 1.125"
              />
            </svg>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#c9a84c]/80">
              Poster Unavailable
            </p>
            <p className="text-xs text-[#8f8c84] line-clamp-2">{title}</p>
          </div>
        </div>
      )}
    </div>
  );
}
