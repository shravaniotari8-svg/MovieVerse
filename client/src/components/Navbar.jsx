import { useState } from 'react';

const MAX_QUERY_LENGTH = 100;

function NavButton({ label, count, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer ${
        isActive
          ? 'bg-[#c9a84c]/15 text-[#e5c76b] border border-[#c9a84c]/35'
          : 'text-[#a19e96] hover:text-[#f5f3ee] hover:bg-white/5 border border-transparent'
      }`}
    >
      <span>{label}</span>
      {typeof count === 'number' && count > 0 && (
        <span
          className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold ${
            isActive
              ? 'bg-[#c9a84c] text-[#0a0a0d]'
              : 'bg-white/10 text-[#d4d0c8]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default function Navbar({
  activeNav,
  wishlistCount,
  historyCount,
  searchQuery,
  onSearch,
  onNavigate,
}) {
  const [inputValue, setInputValue] = useState(searchQuery);
  const [validationError, setValidationError] = useState('');
  const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);

  if (searchQuery !== prevSearchQuery) {
    setPrevSearchQuery(searchQuery);
    setInputValue(searchQuery);
    setValidationError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = inputValue.trim();

    if (!trimmed) {
      setValidationError('Please enter a movie title to search.');
      return;
    }

    if (trimmed.length > MAX_QUERY_LENGTH) {
      setValidationError(`Search query must not exceed ${MAX_QUERY_LENGTH} characters.`);
      return;
    }

    setValidationError('');
    onSearch(trimmed);
  }

  function handleChange(event) {
    const nextValue = event.target.value;
    setInputValue(nextValue);
    if (validationError && nextValue.trim()) {
      setValidationError('');
    }
  }

  function handleClear() {
    setInputValue('');
    setValidationError('');
    if (searchQuery) {
      onNavigate('home');
    }
  }

  function handleNav(target) {
    setValidationError('');
    onNavigate(target);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0a0a0d]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center justify-between gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="group flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9a84c] cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#c9a84c]/40 bg-[#c9a84c]/10 text-xs font-semibold tracking-widest text-[#d4af37] transition group-hover:border-[#c9a84c]">
                MV
              </span>
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#f5f3ee]">
                MovieVerse <span className="text-[#c9a84c] font-normal text-sm tracking-widest uppercase ml-1">2.0</span>
              </span>
            </button>

            <nav aria-label="Primary navigation" className="flex items-center gap-1.5 sm:gap-2">
              <NavButton
                label="Home"
                isActive={activeNav === 'home'}
                onClick={() => handleNav('home')}
              />
              <NavButton
                label="Wishlist"
                count={wishlistCount}
                isActive={activeNav === 'wishlist'}
                onClick={() => handleNav('wishlist')}
              />
              <NavButton
                label="History"
                count={historyCount}
                isActive={activeNav === 'history'}
                onClick={() => handleNav('history')}
              />
            </nav>
          </div>

          <div className="w-full lg:max-w-md">
            <form onSubmit={handleSubmit} noValidate className="relative flex items-center gap-2">
              <label htmlFor="movie-search-input" className="sr-only">
                Search movies by title
              </label>
              <div className="relative flex-1">
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a19e96]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
                </svg>
                <input
                  id="movie-search-input"
                  type="search"
                  value={inputValue}
                  onChange={handleChange}
                  maxLength={MAX_QUERY_LENGTH}
                  placeholder="Search films by title..."
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={validationError ? 'search-validation-error' : undefined}
                  className="w-full rounded-lg border border-white/12 bg-[#141419] py-2 pl-10 pr-9 text-sm text-[#f5f3ee] placeholder-[#6e6b64] transition focus:border-[#c9a84c]/70 focus:outline-none"
                />
                {inputValue && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#a19e96] hover:text-[#f5f3ee] cursor-pointer"
                  >
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                      <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                    </svg>
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="rounded-lg border border-[#c9a84c]/40 bg-[#c9a84c] px-4 py-2 text-sm font-semibold text-[#0a0a0d] transition hover:bg-[#d8b85c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c] cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>
            {validationError && (
              <p
                id="search-validation-error"
                role="status"
                className="mt-1.5 text-xs text-[#e0b85c]"
              >
                {validationError}
              </p>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
