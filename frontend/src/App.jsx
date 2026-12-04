import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import MovieCard from './components/MovieCard.jsx';
import MovieDetail from './components/MovieDetail.jsx';
import MovieModal from './components/MovieModal.jsx';

const parseHash = () => {
  const m = window.location.hash.match(/^#\/movie\/(\d+)/);
  return m ? Number(m[1]) : null;
};

export default function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('Todas');
  const [showModal, setShowModal] = useState(false);
  const [movieId, setMovieId] = useState(parseHash);

  const loadMovies = () =>
    api.getMovies()
      .then((data) => { setMovies(data); setError(''); })
      .catch(() => setError('No se pudo conectar con el servidor.'))
      .finally(() => setLoading(false));

  useEffect(() => { loadMovies(); }, []);
  useEffect(() => {
    const onHash = () => { setMovieId(parseHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const genres = useMemo(
    () => ['Todas', ...new Set(movies.map((m) => m.genre).filter(Boolean))],
    [movies]
  );

  const featured = useMemo(
    () => [...movies].filter((m) => m.review_count > 0).sort((a, b) => b.avg_rating - a.avg_rating)[0] || movies[0],
    [movies]
  );

  const filtered = movies.filter((m) => {
    const text = `${m.title} ${m.director || ''} ${m.genre || ''}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (genre === 'Todas' || m.genre === genre);
  });

  const searching = query || genre !== 'Todas';

  return (
    <>
      <Header
        query={query}
        onQuery={(q) => { setQuery(q); if (movieId) window.location.hash = '#/'; }}
        onAdd={() => setShowModal(true)}
        onHome={() => { setQuery(''); setGenre('Todas'); }}
      />

      {movieId ? (
        <MovieDetail id={movieId} onChanged={loadMovies} />
      ) : (
        <main className="container">
          {!searching && <Hero movie={featured} />}

          <div className="toolbar">
            <h2 className="section-title">{searching ? 'Resultados' : 'Cartelera'}</h2>
            <div className="chips" role="tablist">
              {genres.map((g) => (
                <button key={g} className={g === genre ? 'chip active' : 'chip'} onClick={() => setGenre(g)}>
                  {g}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="error banner">{error}</p>}
          {loading && <p className="muted pad">Cargando películas…</p>}
          {!loading && !error && filtered.length === 0 && (
            <p className="empty">
              {movies.length === 0 ? 'Todavía no hay películas. Agrega la primera.' : 'No encontramos películas con esa búsqueda.'}
            </p>
          )}

          <div className="grid">
            {filtered.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        </main>
      )}

      <footer className="footer">
        <div className="container">Cartelera · Reseñas de películas</div>
      </footer>

      {showModal && <MovieModal onClose={() => setShowModal(false)} onCreated={loadMovies} />}
    </>
  );
}
