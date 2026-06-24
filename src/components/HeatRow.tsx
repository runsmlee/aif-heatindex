import type { PackageResult, HeatLevel } from '../types';
import Sparkline from './Sparkline';

interface HeatRowProps {
  pkg: PackageResult;
  rank: number;
  heatLevel: HeatLevel;
  expanded: boolean;
  onToggle: (name: string) => void;
}

const HEAT_COLORS: Record<HeatLevel, {
  bg: string;
  text: string;
  bar: string;
  barFill: string;
  sparkColor: string;
  glow: string;
}> = {
  cold: {
    bg: '',
    text: 'text-text-muted',
    bar: 'bg-text-muted/40',
    barFill: 'bg-text-secondary/50',
    sparkColor: '#7A726C',
    glow: '',
  },
  warm: {
    bg: 'bg-heat-warm/8',
    text: 'text-heat-warm',
    bar: 'bg-heat-warm/20',
    barFill: 'bg-heat-warm',
    sparkColor: '#9B4435',
    glow: '',
  },
  hot: {
    bg: 'bg-heat-hot/8',
    text: 'text-heat-hot',
    bar: 'bg-heat-hot/20',
    barFill: 'bg-heat-hot',
    sparkColor: '#C7452E',
    glow: 'shadow-glow-hot',
  },
  blazing: {
    bg: 'bg-heat-blazing/10',
    text: 'text-heat-blazing',
    bar: 'bg-heat-blazing/20',
    barFill: 'bg-heat-blazing',
    sparkColor: '#F06838',
    glow: 'shadow-glow-blazing',
  },
};

function getHeatBarWidth(zScore: number): string {
  const clamped = Math.min(Math.abs(zScore), 5);
  const pct = (clamped / 5) * 100;
  return `${Math.max(pct, 8)}%`;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return n.toLocaleString();
}

export default function HeatRow({
  pkg,
  rank,
  heatLevel,
  expanded,
  onToggle,
}: HeatRowProps) {
  const heat = HEAT_COLORS[heatLevel];
  const isPositive = pkg.zScore >= 0;
  const arrow = isPositive ? '↑' : '↓';

  return (
    <li
      className={`group relative ${expanded ? heat.bg : 'hover:bg-card-hover'} transition-colors duration-200 ease-out-quart cursor-pointer`}
      onClick={() => onToggle(pkg.name)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(pkg.name);
        }
      }}
      role="listitem"
      tabIndex={0}
      aria-expanded={expanded}
      aria-label={`${pkg.name}, z-score ${pkg.zScore.toFixed(2)}, ${pkg.category}`}
    >
      {/* Left accent bar — appears on hover/focus, colored by heat level */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-[2px] transition-opacity duration-200 ${
          expanded ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
        } ${heat.barFill}`}
        aria-hidden="true"
      />

      <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 min-h-[56px]">
        {/* Rank */}
        <span className="text-text-muted text-xs font-mono w-5 text-right shrink-0 tabular-nums">
          {rank}
        </span>

        {/* Heat intensity bar */}
        <div
          data-testid="heat-bar"
          className={`w-10 h-1.5 rounded-full shrink-0 overflow-hidden ${heat.bar}`}
        >
          <div
            data-testid="heat-bar-fill"
            className={`h-full rounded-full ${heat.barFill} transition-all duration-500 ease-out-expo`}
            style={{ width: getHeatBarWidth(pkg.zScore) }}
          />
        </div>

        {/* Package name + category */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-text-primary text-sm font-medium truncate group-hover:text-text-primary transition-colors">
              {pkg.name}
            </span>
            <span className="text-text-muted text-2xs font-medium px-1.5 py-0.5 rounded bg-base/60 border border-border-subtle shrink-0 hidden min-[400px]:inline">
              {pkg.category}
            </span>
          </div>
        </div>

        {/* Sparkline */}
        <div className="hidden sm:block shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
          <Sparkline data={pkg.sparklineData} width={72} height={22} color={heat.sparkColor} />
        </div>

        {/* Z-score */}
        <div className="flex items-center gap-1 shrink-0 w-[68px] justify-end">
          <span className={`text-xs font-mono font-bold ${heat.text} tabular-nums`}>
            {arrow}
          </span>
          <span className={`text-sm font-mono font-bold ${heat.text} tabular-nums`}>
            {Math.abs(pkg.zScore).toFixed(2)}
          </span>
        </div>

        {/* Expand chevron */}
        <svg
          className={`w-3.5 h-3.5 text-text-muted shrink-0 transition-transform duration-200 ease-out-quart ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Expanded detail panel */}
      {expanded && (
        <div
          data-testid="detail-panel"
          className="px-4 sm:px-5 pb-4 pt-1 animate-slide-down overflow-hidden"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-3">
            <div className="space-y-1">
              <dt className="text-text-muted text-2xs font-medium uppercase tracking-wide">Recent Week</dt>
              <dd className="text-text-primary text-base font-mono font-bold tabular-nums">
                {formatCompact(pkg.recentTotal)}
              </dd>
              <dd className="text-text-muted text-2xs font-mono tabular-nums">
                {pkg.recentTotal.toLocaleString()}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-text-muted text-2xs font-medium uppercase tracking-wide">Baseline Mean</dt>
              <dd className="text-text-secondary text-base font-mono tabular-nums">
                {formatCompact(pkg.baselineMean)}
              </dd>
              <dd className="text-text-muted text-2xs font-mono tabular-nums">
                {Math.round(pkg.baselineMean).toLocaleString()}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-text-muted text-2xs font-medium uppercase tracking-wide">Baseline Std</dt>
              <dd className="text-text-secondary text-base font-mono tabular-nums">
                {formatCompact(pkg.baselineStd)}
              </dd>
              <dd className="text-text-muted text-2xs font-mono tabular-nums">
                {Math.round(pkg.baselineStd).toLocaleString()}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-text-muted text-2xs font-medium uppercase tracking-wide">Z-Score</dt>
              <dd className={`text-base font-mono font-bold tabular-nums ${heat.text}`}>
                {pkg.zScore.toFixed(2)}
              </dd>
              <dd className={`text-2xs font-medium ${pkg.zScore > 2 ? 'text-heat-blazing' : pkg.zScore > 1 ? 'text-heat-hot' : 'text-text-muted'}`}>
                {pkg.zScore > 2 ? 'Strong anomaly' : pkg.zScore > 1 ? 'Notable shift' : 'Within range'}
              </dd>
            </div>
          </div>
          <div className="mt-4 p-3 bg-base/60 rounded-lg border border-border-subtle">
            <p className="text-text-muted text-2xs font-mono leading-relaxed">
              <span className="text-text-secondary">z</span> = (recent − mean) / std
              <br />
              = ({pkg.recentTotal.toLocaleString()} − {Math.round(pkg.baselineMean).toLocaleString()}) / {Math.round(pkg.baselineStd).toLocaleString()}
              <br />
              = <span className={`font-bold ${heat.text}`}>{pkg.zScore.toFixed(2)}</span>
            </p>
          </div>
        </div>
      )}
    </li>
  );
}
