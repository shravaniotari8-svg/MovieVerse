export function HeroSkeleton() {
  return (
    <section
      aria-label="Loading featured movie"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#141419] p-8 sm:p-12 lg:p-16 min-h-[380px] sm:min-h-[440px] flex items-end animate-pulse"
    >
      <div className="max-w-2xl w-full space-y-4">
        <div className="h-3 w-32 rounded bg-white/10" />
        <div className="h-10 sm:h-12 w-3/4 rounded bg-white/15" />
        <div className="flex gap-4">
          <div className="h-4 w-24 rounded bg-white/10" />
          <div className="h-4 w-20 rounded bg-white/10" />
        </div>
        <div className="space-y-2 pt-2">
          <div className="h-4 w-full rounded bg-white/10" />
          <div className="h-4 w-5/6 rounded bg-white/10" />
        </div>
        <div className="pt-2">
          <div className="h-11 w-36 rounded-lg bg-[#c9a84c]/25" />
        </div>
      </div>
    </section>
  );
}

export function MovieGridSkeleton({ count = 10 }) {
  return (
    <div
      aria-label="Loading movies"
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6"
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="rounded-xl border border-white/10 bg-[#141419] overflow-hidden animate-pulse"
        >
          <div className="aspect-[2/3] bg-white/5" />
          <div className="p-3.5 space-y-2.5">
            <div className="h-4 w-4/5 rounded bg-white/10" />
            <div className="flex justify-between">
              <div className="h-3 w-12 rounded bg-white/10" />
              <div className="h-3 w-10 rounded bg-white/10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MovieDetailsSkeleton() {
  return (
    <div
      aria-label="Loading movie details"
      className="rounded-2xl border border-white/10 bg-[#141419] overflow-hidden animate-pulse"
    >
      <div className="h-56 sm:h-72 bg-white/5" />
      <div className="p-6 sm:p-10 flex flex-col md:flex-row gap-8">
        <div className="w-44 sm:w-56 aspect-[2/3] rounded-xl bg-white/10 shrink-0 -mt-20 sm:-mt-28 border border-white/10" />
        <div className="flex-1 space-y-4">
          <div className="h-9 w-2/3 rounded bg-white/15" />
          <div className="h-4 w-1/3 rounded bg-white/10" />
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-full bg-white/10" />
            <div className="h-6 w-24 rounded-full bg-white/10" />
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full rounded bg-white/10" />
            <div className="h-4 w-full rounded bg-white/10" />
            <div className="h-4 w-3/4 rounded bg-white/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ErrorState({ title = 'Unable to load content', message, onRetry, onBack, backLabel = 'Back to Home' }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#c9a84c]/25 bg-[#141419] p-8 sm:p-10 text-center max-w-xl mx-auto my-8"
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 text-[#d4af37]">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008ZM10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        </svg>
      </div>
      <h2 className="font-display text-2xl font-semibold text-[#f5f3ee]">{title}</h2>
      <p className="mt-2 text-sm sm:text-base text-[#a19e96]">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg bg-[#c9a84c] px-5 py-2.5 text-sm font-semibold text-[#0a0a0d] transition hover:bg-[#d8b85c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
          >
            Try Again
          </button>
        )}
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-[#f5f3ee] transition hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
          >
            {backLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyCollectionState({
  title,
  description,
  actionLabel = 'Return to Trending',
  onAction,
  icon = 'search',
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#141419] p-10 sm:p-14 text-center max-w-xl mx-auto my-6">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#c9a84c]">
        {icon === 'bookmark' && (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
          </svg>
        )}
        {icon === 'clock' && (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        )}
        {icon === 'search' && (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
          </svg>
        )}
      </div>
      <h3 className="font-display text-2xl font-semibold text-[#f5f3ee]">{title}</h3>
      <p className="mt-2 text-sm sm:text-base text-[#a19e96]">{description}</p>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-lg border border-[#c9a84c]/40 bg-[#c9a84c]/10 px-5 py-2.5 text-sm font-medium text-[#e0c370] transition hover:bg-[#c9a84c]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function EmptySearchState({ query, onReset }) {
  return (
    <EmptyCollectionState
      icon="search"
      title="No matching films found"
      description={
        <>
          No results were returned for{' '}
          <span className="text-[#f5f3ee] font-medium">&ldquo;{query}&rdquo;</span>. Try
          another title or return to this week&apos;s trending selection.
        </>
      }
      actionLabel="Return to Trending"
      onAction={onReset}
    />
  );
}
