import MovieCard from './MovieCard.jsx';

export default function MovieGrid({
  movies,
  wishlistIds,
  onSelectMovie,
  onToggleWishlist,
  onRemoveHistory = null,
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          isWishlisted={wishlistIds.has(movie.id)}
          onSelectMovie={onSelectMovie}
          onToggleWishlist={onToggleWishlist}
          viewedAt={movie.viewedAt ?? null}
          onRemoveHistory={onRemoveHistory}
        />
      ))}
    </div>
  );
}
