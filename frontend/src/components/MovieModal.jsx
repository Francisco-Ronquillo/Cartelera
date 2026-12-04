import { useEffect, useState } from 'react';
import { api } from '../api.js';

const empty = { title: '', year: '', director: '', genre: '', poster_url: '', synopsis: '' };
const genres = [
  'Acción',
  'Aventura',
  'Animación',
  'Ciencia ficción',
  'Comedia',
  'Crimen',
  'Documental',
  'Drama',
  'Fantasía',
  'Misterio',
  'Romance',
  'Terror',
  'Thriller',
];

export default function MovieModal({ onClose, onCreated }) {
  const [form, setForm] = useState(empty);
  const [poster, setPoster] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!poster) {
      setPosterPreview('');
      return;
    }
    const preview = URL.createObjectURL(poster);
    setPosterPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [poster]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.addMovie(form, poster);
      onCreated();
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="mt">
        <div className="modal-head">
          <h2 id="mt">Agregar película</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>
        <label>Título<input autoFocus value={form.title} onChange={set('title')} /></label>
        <div className="row">
          <label>Año<input type="number" value={form.year} onChange={set('year')} /></label>
          <label>Género
            <select value={form.genre} onChange={set('genre')}>
              <option value="">Selecciona un género</option>
              {genres.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
            </select>
          </label>
        </div>
        <label>Director<input value={form.director} onChange={set('director')} /></label>
        <label>Póster
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={(e) => {
              setPoster(e.target.files[0] || null);
              setError('');
            }}
          />
        </label>
        {posterPreview && <img className="poster-preview" src={posterPreview} alt="Vista previa del póster" />}
        <label>Sinopsis<textarea rows="3" value={form.synopsis} onChange={set('synopsis')} /></label>
        {error && <p className="error">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar película'}</button>
        </div>
      </form>
    </div>
  );
}
