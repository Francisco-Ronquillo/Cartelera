# Reseñas de películas (Node + Express + React + PostgreSQL)

## 1. Base de datos
```bash
createdb movie_reviews
psql -d movie_reviews -f backend/schema.sql
```

## 2. Backend
```bash
cd backend
cp .env.example .env     # edita DATABASE_URL con tu usuario/contraseña
npm install
npm run dev              # http://localhost:3001
```

## 3. Frontend
```bash
cd frontend
npm install
npm run dev              # http://localhost:5173 (proxy /api -> 3001)
```

## API
| Método | Ruta                       | Descripción                  |
|--------|----------------------------|------------------------------|
| GET    | /api/movies                | Lista con promedio           |
| GET    | /api/movies/:id            | Detalle + reseñas            |
| POST   | /api/movies                | Crear película               |
| POST   | /api/movies/:id/reviews    | Crear reseña (rating 1–5)    |
| DELETE | /api/reviews/:id           | Eliminar reseña              |

## Pósters
Al agregar una película, selecciona una imagen JPG, PNG, WebP o SVG de hasta 5 MB.
El servidor la guarda en `frontend/public/posters/` y registra su ruta (`/posters/...`)
automáticamente.
Los pósters incluidos en la base de datos son `/posters/parasitos.svg` y
`/posters/laberinto-del-fauno.svg`; por ejemplo, si el registro de Parásitos
tiene una ruta anterior o incorrecta, corrígela con:

```sql
UPDATE movies
SET poster_url = '/posters/parasitos.svg'
WHERE title = 'Parásitos';
```

Los pósters existentes en `frontend/public/posters/` siguen funcionando.
