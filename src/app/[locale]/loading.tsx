export default function LocaleLoading() {
  return (
    <div className="container-wide section-space loading-state" role="status" aria-live="polite" aria-label="Loading page">
      <span className="loading-eyebrow" />
      <span className="loading-title" />
      <span className="loading-copy" />
      <div className="loading-grid">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="loading-card surface" key={index}>
            <span className="loading-icon" />
            <span className="loading-line" />
            <span className="loading-line short" />
            <span className="loading-line action" />
          </div>
        ))}
      </div>
      <style jsx>{`
        .loading-state { min-height: 58vh; padding-top: 70px; }
        .loading-state > span { display: block; border-radius: 999px; background: var(--panel-hover); }
        .loading-eyebrow { width: 110px; height: 9px; }
        .loading-title { width: min(420px, 70vw); height: 42px; margin-top: 20px; }
        .loading-copy { width: min(560px, 85vw); height: 12px; margin-top: 15px; }
        .loading-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 50px; }
        .loading-card { min-height: 200px; border-radius: 18px; padding: 20px; display: grid; gap: 12px; align-content: start; }
        .loading-icon { width: 54px; height: 54px; border-radius: 15px; }
        .loading-line { height: 10px; width: 75%; }
        .loading-line.short { width: 48%; }
        .loading-line.action { width: 100%; height: 34px; margin-top: 10px; }
        @media(max-width: 760px) { .loading-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media(max-width: 480px) { .loading-grid { grid-template-columns: 1fr; } }
        @media(prefers-reduced-motion: no-preference) { .loading-state > span, .loading-card span { animation: pulse 1.6s ease-in-out infinite alternate; } @keyframes pulse { to { opacity: .45; } } }
      `}</style>
    </div>
  );
}
