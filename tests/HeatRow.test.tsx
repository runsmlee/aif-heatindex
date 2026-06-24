import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeatRow from '../src/components/HeatRow';
import type { PackageResult } from '../src/types';

const mockPkg: PackageResult = {
  name: 'react',
  category: 'Frontend',
  zScore: 2.5,
  recentTotal: 5000000,
  baselineMean: 4000000,
  baselineStd: 300000,
  sparklineData: [100, 120, 110, 130, 140, 135, 160],
  dailyData: Array.from({ length: 63 }, (_, i) => 100 + i * 2),
};

describe('HeatRow', () => {
  it('renders package name and ecosystem tag', () => {
    render(<HeatRow pkg={mockPkg} rank={1} heatLevel="blazing" expanded={false} onToggle={() => {}} />);
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('Frontend')).toBeInTheDocument();
  });

  it('renders a sparkline SVG when given download data', () => {
    const { container } = render(
      <HeatRow pkg={mockPkg} rank={1} heatLevel="blazing" expanded={false} onToggle={() => {}} />,
    );
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders heat intensity bar with width proportional to |z-score|', () => {
    const { container } = render(
      <HeatRow pkg={mockPkg} rank={1} heatLevel="blazing" expanded={false} onToggle={() => {}} />,
    );
    const bar = container.querySelector('[data-testid="heat-bar"]');
    expect(bar).toBeInTheDocument();
  });

  it('shows ↑ or ↓ indicator based on positive/negative z-score', () => {
    const { rerender } = render(
      <HeatRow pkg={mockPkg} rank={1} heatLevel="blazing" expanded={false} onToggle={() => {}} />,
    );
    expect(screen.getByText('↑')).toBeInTheDocument();

    const negativePkg: PackageResult = { ...mockPkg, zScore: -1.5 };
    rerender(
      <HeatRow pkg={negativePkg} rank={2} heatLevel="cold" expanded={false} onToggle={() => {}} />,
    );
    expect(screen.getByText('↓')).toBeInTheDocument();
  });

  it('clamps extreme z-scores visually (e.g., z > 5 still renders a full bar)', () => {
    const extremePkg: PackageResult = { ...mockPkg, zScore: 15 };
    const { container } = render(
      <HeatRow pkg={extremePkg} rank={1} heatLevel="blazing" expanded={false} onToggle={() => {}} />,
    );
    const bar = container.querySelector('[data-testid="heat-bar-fill"]') as HTMLElement;
    expect(bar).toBeInTheDocument();
    // Width should be 100% (clamped)
    expect(bar.style.width).toBe('100%');
  });
});
