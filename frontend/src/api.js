async function request(url, options) {
  const res = await fetch(url, {
    headers: options && options.body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Algo salió mal');
  return data;
}

export const api = {
  getMovies: () => request('/api/movies'),
  getMovie: (id) => request(`/api/movies/${id}`),
  addMovie: (body, poster) => {
    if (!poster) {
      return request('/api/movies', { method: 'POST', body: JSON.stringify(body) });
    }

    const form = new FormData();
    Object.entries(body).forEach(([key, value]) => form.append(key, value));
    form.append('poster', poster);
    return request('/api/movies', { method: 'POST', body: form });
  },
  addReview: (id, body) =>
    request(`/api/movies/${id}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  deleteReview: (id) => request(`/api/reviews/${id}`, { method: 'DELETE' }),
};
