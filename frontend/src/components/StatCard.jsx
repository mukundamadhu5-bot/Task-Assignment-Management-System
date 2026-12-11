export const StatCard = ({ label, value, hint, accent = 'indigo' }) => (
  <div className={`stat-card stat-card--${accent}`}>
    <div className="stat-card__header">
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__dot" />
    </div>
    <div className="stat-card__value">{value}</div>
    {hint && <div className="stat-card__hint">{hint}</div>}
  </div>
);
