import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Poster from './Poster.jsx';
import Stars from './Stars.jsx';

const blank = { author: '', rating: 0, comment: '' };

export default function MovieDetail({ id, onChanged }) {
  const [movie, setMovie] = useState(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');

  const load = () =>
    api.getMovie(id).then(setMovie).catch((e) => setError(e.message));
  useEffect(() => { setMovie(null); load(); }, [id]);

  async function submit(e) {
    e.preventDefault();
    try {
      await api.addReview(id, form);
      setForm(blank);
      setError('');
      await load();
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(reviewId) {
    if (!confirm('¿Eliminar esta reseña?')) return;
    await api.deleteReview(reviewId);
    await load();
    onChanged();
  }

  if (!movie) return <div className="container"><p className="muted pad">{error || 'Cargando…'}</p></div>;

  const total = movie.reviews.length;
  const dist = [5, 4, 3, 2, 1].map((n) => {
    const count = movie.reviews.filter((r) => r.rating === n).length;
    return { n, count, pct: total ? (count / total) * 100 : 0 };
  });

  return (
    <div className="container detail">
      <a className="back" href="#/">← Volver a la cartelera</a>

      <section className="detail-top">
        <Poster movie={movie} className="detail-poster" />
        <div>
          <h1>{movie.title}</h1>
          <p className="meta">{[movie.year, movie.genre, movie.director].filter(Boolean).join(' · ')}</p>
          {movie.synopsis && <p className="synopsis">{movie.synopsis}</p>}

          <div className="summary">
            <div className="score">
              <strong>{movie.avg_rating ? movie.avg_rating.toFixed(1) : '—'}</strong>
              <Stars value={movie.avg_rating || 0} />
              <small>{total} {total === 1 ? 'reseña' : 'reseñas'}</small>
            </div>
            <div className="bars">
              {dist.map((d) => (
                <div className="bar-row" key={d.n}>
                  <span>{d.n}</span>
                  <div className="bar"><i style={{ width: `${d.pct}%` }} /></div>
                  <span className="count">{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="detail-cols">
        <form className="panel" onSubmit={submit}>
          <h2>Escribe tu reseña</h2>
          <label>Nombre
            <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          </label>
          <div>
            <span className="label">Calificación</span>
            <Stars value={form.rating} onChange={(rating) => setForm({ ...form, rating })} size={28} />
          </div>
          <label>Comentario
            <textarea rows="4" placeholder="¿Qué te pareció?" value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })} />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary">Publicar reseña</button>
        </form>

        <div>
          <h2 className="section-title">Reseñas</h2>
          {total === 0 && <p className="empty">Aún no hay reseñas. Escribe la primera.</p>}
          <ul className="reviews">
            {movie.reviews.map((r) => (
              <li key={r.id}>
                <div className="avatar">{r.author.charAt(0).toUpperCase()}</div>
                <div className="review-main">
                  <div className="review-top">
                    <strong>{r.author}</strong>
                    <Stars value={r.rating} size={15} />
                    <time>{new Date(r.created_at).toLocaleDateString('es', { dateStyle: 'medium' })}</time>
                  </div>
                  {r.comment && <p>{r.comment}</p>}
                  <button className="text-btn" onClick={() => remove(r.id)}>Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
