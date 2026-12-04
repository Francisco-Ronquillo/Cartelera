import { useState } from 'react';

export default function Poster({ movie, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (movie.poster_url && !failed) {
    return (
      <img
        className={`poster ${className}`}
        src={movie.poster_url}
        alt={`Póster de ${movie.title}`}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div className={`poster poster-fallback ${className}`} role="img" aria-label={`Póster de ${movie.title}`}>
      <span>{movie.title}</span>
      {movie.year && <small>{movie.year}</small>}
    </div>
  );
}
