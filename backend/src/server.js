require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const postersDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'posters');
fs.mkdirSync(postersDir, { recursive: true });

function removeUploadedPoster(file) {
  if (file) fs.promises.unlink(file.path).catch((err) => console.error(err));
}

const imageExtensions = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};
const uploadPoster = multer({
  storage: multer.diskStorage({
    destination: postersDir,
    filename: (req, file, callback) => {
      callback(null, `${crypto.randomUUID()}${imageExtensions[file.mimetype]}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!imageExtensions[file.mimetype]) {
      return callback(new Error('El póster debe ser una imagen JPG, PNG, WebP o SVG'));
    }
    callback(null, true);
  },
});


app.get('/api/movies', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT m.*,
             ROUND(AVG(r.rating), 1)::float AS avg_rating,
             COUNT(r.id)::int               AS review_count
      FROM movies m
      LEFT JOIN reviews r ON r.movie_id = m.id
      GROUP BY m.id
      ORDER BY m.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudieron cargar las películas' });
  }
});


app.get('/api/movies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const movie = await pool.query(
      `SELECT m.*,
              ROUND(AVG(r.rating), 1)::float AS avg_rating,
              COUNT(r.id)::int               AS review_count
       FROM movies m
       LEFT JOIN reviews r ON r.movie_id = m.id
       WHERE m.id = $1
       GROUP BY m.id`,
      [id]
    );
    if (movie.rowCount === 0) return res.status(404).json({ error: 'Película no encontrada' });

    const reviews = await pool.query(
      'SELECT * FROM reviews WHERE movie_id = $1 ORDER BY created_at DESC',
      [id]
    );
    res.json({ ...movie.rows[0], reviews: reviews.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al cargar la película' });
  }
});


app.post('/api/movies', (req, res, next) => {
  uploadPoster.single('poster')(req, res, (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE'
        ? 'El póster no puede pesar más de 5 MB'
        : err.message;
      return res.status(400).json({ error: message });
    }
    next();
  });
}, async (req, res) => {
  const { title, year, director, genre, synopsis, poster_url } = req.body;
  if (!title?.trim()) {
    removeUploadedPoster(req.file);
    return res.status(400).json({ error: 'El título es obligatorio' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO movies (title, year, director, genre, synopsis, poster_url)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [
        title.trim(),
        year || null,
        director || null,
        genre || null,
        synopsis || null,
        req.file ? `/posters/${req.file.filename}` : poster_url?.trim() || null,
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    removeUploadedPoster(req.file);
    console.error(err);
    res.status(500).json({ error: 'No se pudo crear la película' });
  }
});

// Agregar reseña
app.post('/api/movies/:id/reviews', async (req, res) => {
  const { author, rating, comment } = req.body;
  const stars = Number(rating);
  if (!author?.trim()) return res.status(400).json({ error: 'Tu nombre es obligatorio' });
  if (!Number.isInteger(stars) || stars < 1 || stars > 5)
    return res.status(400).json({ error: 'La calificación debe ser de 1 a 5' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO reviews (movie_id, author, rating, comment)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [req.params.id, author.trim(), stars, comment?.trim() || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo guardar la reseña' });
  }
});

// Eliminar reseña
app.delete('/api/reviews/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM reviews WHERE id = $1', [req.params.id]);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo eliminar la reseña' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
