CREATE TABLE IF NOT EXISTS movies (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(200) NOT NULL,
  year       INT,
  director   VARCHAR(120),
  genre      VARCHAR(60),
  synopsis   TEXT,
  poster_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id         SERIAL PRIMARY KEY,
  movie_id   INT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  author     VARCHAR(80) NOT NULL,
  rating     INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_movie ON reviews(movie_id);

INSERT INTO movies (title, year, director, genre, synopsis, poster_url) VALUES
 ('Parásitos', 2019, 'Bong Joon-ho', 'Thriller', 'Una familia pobre se infiltra poco a poco en la vida de una familia rica.', '/posters/parasitos.svg'),
 ('El laberinto del fauno', 2006, 'Guillermo del Toro', 'Fantasía', 'En la España de 1944, una niña descubre un mundo oculto.', '/posters/laberinto-del-fauno.svg');
