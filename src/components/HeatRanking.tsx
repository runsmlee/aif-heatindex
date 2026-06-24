import { useState } from 'react';
import type { PackageResult, HeatLevel, Category } from '../types';
import { CATEGORIES } from '../lib/packages';
import HeatRow from './HeatRow';

interface HeatRankingProps {
  packages: PackageResult[];
  loading: boolean;
}

type FilterCategory = 'All' | Category;

function getHeatLevel(rank: number, total: number): HeatLevel {
  if (rank === 1) return 'blazing';
  const pct = rank / total;
  if (pct <= 0.25) return 'blazing';
  if (pct <= 0.5) return 'hot';
  if (pct <= 0.75) return 'warm';
  return 'cold';
}

function FilterButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      onClick={onClick}
      className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-all duration-200 ease-out-quart whitespace-nowrap min-h-[36px] ${
        active
          ? 'bg-heat-hot text-white shadow-sm'
          : 'bg-transparent text-text-secondary hover:text-text-primary hover:bg-card-hover border border-border'
      }`}
    >
      {label}
    </button>
  );
}

export default function HeatRanking({ packages, loading }: HeatRankingProps) {
  const [filter, setFilter] = useState<FilterCategory>('All');
  const [expandedName, setExpandedName] = useState<string | null>(null);

  const filtered =
    filter === 'All'
      ? packages
      : packages.filter((p) => p.category === filter);

  const handleFilterClick = (cat: FilterCategory): void => {
    setFilter(cat);
    if (typeof window !== 'undefined' && window.aif?.track) {
      window.aif.track('category_filter_click', { category: cat });
    }
  };

  const handleToggle = (name: string): void => {
    const newExpanded = expandedName === name ? null : name;
    setExpandedName(newExpanded);
    if (newExpanded && typeof window !== 'undefined' && window.aif?.track) {
      window.aif.track('package_detail_expand', { package: name });
    }
  };

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-card">
        <div className="p-8 sm:p-10 text-center">
          <div className="inline-flex items-center gap-3 text-text-secondary">
            <div className="w-5 h-5 border-2 border-heat-hot border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Fetching npm download data…</span>
          </div>
          <p className="text-text-muted text-xs mt-2">
            Analyzing 24 packages across 5 ecosystems
          </p>
        </div>
        {/* Skeleton rows */}
        <div className="border-t border-border-subtle">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3.5 border-b border-border-subtle last:border-b-0"
            >
              <div className="w-5 h-3 rounded shimmer-bg animate-shimmer" />
              <div className="w-10 h-1.5 rounded-full shimmer-bg animate-shimmer" />
              <div className="flex-1 h-3.5 rounded shimmer-bg animate-shimmer" style={{ animationDelay: `${i * 100}ms` }} />
              <div className="hidden sm:block w-20 h-6 rounded shimmer-bg animate-shimmer" style={{ animationDelay: `${i * 150}ms` }} />
              <div className="w-16 h-3.5 rounded shimmer-bg animate-shimmer" style={{ animationDelay: `${i * 80}ms` }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (packages.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-8 sm:p-12 text-center shadow-card">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-base border border-border mb-4">
          <svg className="w-5 h-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-text-primary text-sm font-medium mb-1">No packages available</p>
        <p className="text-text-muted text-xs">Try refreshing to fetch the latest data from npm.</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-card animate-fade-in">
      {/* Category filters */}
      <div className="flex items-center gap-1.5 px-3 py-3 border-b border-border overflow-x-auto scrollbar-thin scrollbar-hide">
        <FilterButton
          label="All"
          active={filter === 'All'}
          onClick={() => handleFilterClick('All')}
        />
        {CATEGORIES.map((cat) => (
          <FilterButton
            key={cat}
            label={cat}
            active={filter === cat}
            onClick={() => handleFilterClick(cat)}
          />
        ))}
      </div>

      {/* Ranking list */}
      <ul role="list" className="divide-y divide-border-subtle">
        {filtered.map((pkg, index) => (
          <HeatRow
            key={pkg.name}
            pkg={pkg}
            rank={index + 1}
            heatLevel={getHeatLevel(index + 1, filtered.length)}
            expanded={expandedName === pkg.name}
            onToggle={handleToggle}
          />
        ))}
      </ul>
    </div>
  );
}
