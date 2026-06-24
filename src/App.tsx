import HeatRanking from './components/HeatRanking';
import { useHeatIndex } from './hooks/useHeatIndex';

export default function App() {
  const { packages, loading, error, lastUpdated, refresh } = useHeatIndex();

  return (
    <div className="min-h-screen bg-base flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card relative">
        {/* Top accent line — brand presence */}
        <div className="h-0.5 bg-gradient-to-r from-heat-hot via-heat-blazing to-heat-hot" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                {/* Brand mark — flame icon */}
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-heat-hot/10 border border-heat-hot/20 shrink-0">
                  <svg className="w-4 h-4 text-heat-hot" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.807-.514 1.768-.514 2.584 0 .586.14 1.077.298 1.462.157.384.342.677.49.93.147.25.248.438.248.626 0 .28-.073.495-.207.657-.134.162-.348.294-.697.294-.395 0-.74-.198-.998-.568-.257-.37-.434-.921-.434-1.684 0-.224.018-.444.05-.658a1 1 0 00-.838-1.142c-.53-.087-1.03.265-1.118.793-.038.24-.06.487-.06.735 0 1.305.307 2.273.829 2.953.523.68 1.242 1.005 1.969 1.005.773 0 1.43-.288 1.885-.838.455-.55.646-1.29.646-2.066 0-.504-.147-.91-.314-1.193a6.238 6.238 0 00-.343-.527c-.116-.163-.223-.32-.307-.489-.084-.167-.14-.337-.14-.539 0-.548.154-1.154.402-1.753.124-.299.268-.584.423-.84.151-.25.294-.448.418-.583a1 1 0 00-.062-1.412z" />
                  </svg>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tightest">
                  Heat<span className="text-heat-hot">Index</span>
                </h1>
              </div>
              <p className="text-text-secondary text-sm mt-2 max-w-lg leading-relaxed">
                npm packages ranked by anomaly — how fast are downloads growing vs. their own recent baseline?
              </p>
            </div>
            <button
              onClick={refresh}
              disabled={loading}
              className="shrink-0 flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-lg bg-base border border-border text-text-secondary hover:text-text-primary hover:border-heat-hot/40 hover:bg-card-hover transition-all duration-200 ease-out-quart disabled:opacity-40 disabled:cursor-not-allowed min-h-[40px]"
              aria-label="Refresh data"
            >
              <svg
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
          {lastUpdated && (
            <div className="flex items-center gap-1.5 mt-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" aria-hidden="true" />
              <p className="text-text-muted text-xs">
                Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                <span className="text-text-muted/60 mx-1.5">·</span>
                Data from npm registry
              </p>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {error && (
          <div
            role="alert"
            className="mb-4 p-4 rounded-xl bg-heat-warm/10 border border-heat-warm/25 flex items-start gap-3 animate-fade-in"
          >
            <svg className="w-4 h-4 text-heat-warm shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" />
            </svg>
            <span className="text-heat-warm/90 text-sm">{error}</span>
          </div>
        )}
        <HeatRanking packages={packages} loading={loading} />
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          <p className="text-text-muted text-xs leading-relaxed text-center max-w-2xl mx-auto">
            <span className="font-mono text-text-secondary">z = (recent 7-day total − mean of 8 prior weekly totals) / std of 8 prior weekly totals</span>
            <br />
            Data updates daily from the npm registry.
          </p>
        </div>
      </footer>
    </div>
  );
}
