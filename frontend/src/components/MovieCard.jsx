import Poster from './Poster.jsx';

export default function MovieCard({ movie }) {
  return (
    <a className="card" href={`#/movie/${movie.id}`}>
      <div className="card-media">
        <Poster movie={movie} />
        <span className="badge">★ {movie.avg_rating ? movie.avg_rating.toFixed(1) : 'Nueva'}</span>
      </div>
      <div className="card-body">
        <h3>{movie.title}</h3>
        <p>{[movie.year, movie.genre].filter(Boolean).join(' · ')}</p>
        <small>{movie.review_count} {movie.review_count === 1 ? 'reseña' : 'reseñas'}</small>
      </div>
    </a>
  );
}
