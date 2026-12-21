import {
  DISCOVER_CATEGORIES,
  DISCOVER_GENRES,
} from '../utils/discoverOptions.js';

export default function DiscoverControls({
  selectedGenre,
  selectedCategory,
  isDiscoverActive,
  onSelectGenre,
  onSelectCategory,
  onReset,
}) {
  return (
    <section
      aria-label="Genre and category discovery filters"
      className="rounded-2xl border border-white/10 bg-[#141419]/80 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Recommendation categories">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a19e96] mr-1">
            Curated
          </span>
          {DISCOVER_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.slug;
            return (
              <button
                key={category.slug || 'all'}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectCategory(category.slug)}
                className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer ${
                  isSelected
                    ? 'border-[#c9a84c]/55 bg-[#c9a84c]/18 text-[#e5c76b]'
                    : 'border-white/10 bg-white/[0.03] text-[#b8b4aa] hover:border-[#c9a84c]/35 hover:text-[#f5f3ee]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        {isDiscoverActive && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-[#c9a84c] hover:text-[#e5c76b] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
          >
            Back to Trending
          </button>
        )}
      </div>

      <div className="border-t border-white/8 pt-3.5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" role="group" aria-label="Movie genres">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a19e96] mr-1">
            Genres
          </span>
          <button
            type="button"
            aria-pressed={!selectedGenre}
            onClick={() => onSelectGenre('')}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer ${
              !selectedGenre
                ? 'border-[#c9a84c]/55 bg-[#c9a84c]/18 text-[#e5c76b]'
                : 'border-white/10 bg-white/[0.03] text-[#b8b4aa] hover:border-[#c9a84c]/35 hover:text-[#f5f3ee]'
            }`}
          >
            All Genres
          </button>
          {DISCOVER_GENRES.map((genre) => {
            const isSelected = selectedGenre === genre.slug;
            return (
              <button
                key={genre.slug}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectGenre(genre.slug)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer ${
                  isSelected
                    ? 'border-[#c9a84c]/55 bg-[#c9a84c]/18 text-[#e5c76b]'
                    : 'border-white/10 bg-white/[0.03] text-[#b8b4aa] hover:border-[#c9a84c]/35 hover:text-[#f5f3ee]'
                }`}
              >
                {genre.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
