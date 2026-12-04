export default function Header({ query, onQuery, onAdd, onHome }) {
  return (
    <header className="header">
      <div className="container header-in">
        <a className="logo" href="#/" onClick={onHome}>Cartelera</a>
        <div className="search">
          <input
            type="search"
            placeholder="Buscar por título, director o género"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            aria-label="Buscar películas"
          />
        </div>
        <button className="btn btn-primary" onClick={onAdd}>Agregar película</button>
      </div>
    </header>
  );
}
