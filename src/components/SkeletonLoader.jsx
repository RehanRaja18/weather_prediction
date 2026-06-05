export function ResultSkeleton() {
  return (
    <div className="glass-card skeleton-panel" aria-hidden="true">
      <div className="skeleton skeleton-block skeleton-hero" />
      <div className="skeleton-row">
        <div className="skeleton skeleton-circle" />
        <div className="skeleton-col">
          <div className="skeleton skeleton-line skeleton-line--md" />
          <div className="skeleton skeleton-line skeleton-line--lg" />
          <div className="skeleton skeleton-line skeleton-line--sm" />
        </div>
      </div>
      <div className="skeleton-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton skeleton-block skeleton-metric" />
        ))}
      </div>
    </div>
  );
}

export function ForecastSkeleton() {
  return (
    <div className="forecast-ribbon" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} className="skeleton skeleton-block forecast-day-card skeleton-forecast-day" />
      ))}
    </div>
  );
}
