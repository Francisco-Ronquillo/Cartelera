import Poster from './Poster.jsx';
import Stars from './Stars.jsx';

export default function Hero({ movie }) {
  if (!movie) return null;
  return (
    <section className="hero">
      <div className="hero-text">
        <p className="kicker">Mejor valorada</p>
        <h1>{movie.title}</h1>
        <p className="meta">{[movie.year, movie.genre, movie.director].filter(Boolean).join(' · ')}</p>
        {movie.synopsis && <p className="hero-syn">{movie.synopsis}</p>}
        <div className="hero-rating">
          <Stars value={movie.avg_rating || 0} size={22} />
          <strong>{movie.avg_rating ? movie.avg_rating.toFixed(1) : '—'}</strong>
          <span>{movie.review_count} {movie.review_count === 1 ? 'reseña' : 'reseñas'}</span>
        </div>
        <a className="btn btn-primary" href={`#/movie/${movie.id}`}>Leer reseñas</a>
      </div>
      <Poster movie={movie} className="hero-poster" />
    </section>
  );
}
