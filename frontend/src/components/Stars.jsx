const Star = ({ filled, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"
      fill={filled ? 'var(--gold)' : 'none'}
      stroke={filled ? 'var(--gold)' : 'var(--line)'}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export default function Stars({ value = 0, onChange, size = 18 }) {
  return (
    <span className="stars" role={onChange ? 'radiogroup' : 'img'} aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button type="button" key={n} className="star-btn" onClick={() => onChange(n)} aria-label={`${n} estrellas`}>
            <Star filled={n <= value} size={size} />
          </button>
        ) : (
          <Star key={n} filled={n <= Math.round(value)} size={size} />
        )
      )}
    </span>
  );
}
