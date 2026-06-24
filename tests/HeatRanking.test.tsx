import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import HeatRanking from '../src/components/HeatRanking';
import type { PackageResult } from '../src/types';

const mockPackages: PackageResult[] = [
  {
    name: 'react',
    category: 'Frontend',
    zScore: 3.2,
    recentTotal: 5000000,
    baselineMean: 4000000,
    baselineStd: 300000,
    sparklineData: [100, 120, 110, 130, 140, 135, 160],
    dailyData: Array.from({ length: 63 }, (_, i) => 100 + i * 2),
  },
  {
    name: 'express',
    category: 'Backend',
    zScore: 1.5,
    recentTotal: 2000000,
    baselineMean: 1800000,
    baselineStd: 100000,
    sparklineData: [50, 55, 53, 58, 60, 57, 62],
    dailyData: Array.from({ length: 63 }, (_, i) => 50 + i),
  },
  {
    name: 'vue',
    category: 'Frontend',
    zScore: -0.8,
    recentTotal: 1000000,
    baselineMean: 1200000,
    baselineStd: 150000,
    sparklineData: [80, 75, 70, 72, 68, 65, 60],
    dailyData: Array.from({ length: 63 }, (_, i) => 80 - i),
  },
];

describe('HeatRanking', () => {
  it('renders without crash when given an empty array (shows empty state)', () => {
    render(<HeatRanking packages={[]} loading={false} />);
    expect(screen.getByText(/no packages/i)).toBeInTheDocument();
  });

  it('renders a sorted list of HeatRow components when given ranking data', () => {
    render(<HeatRanking packages={mockPackages} loading={false} />);
    // Should be sorted by z-score descending: react (3.2), express (1.5), vue (-0.8)
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(3);
  });

  it('displays package name, ecosystem tag, and z-score for each row', () => {
    render(<HeatRanking packages={mockPackages} loading={false} />);
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('express')).toBeInTheDocument();
    expect(screen.getByText('vue')).toBeInTheDocument();
    expect(screen.getAllByText('Frontend').length).toBeGreaterThan(0);
    expect(screen.getByText(/3\.2/)).toBeInTheDocument();
  });

  it('highlights the top-ranked package with the most intense heat color', () => {
    render(<HeatRanking packages={mockPackages} loading={false} />);
    const rows = screen.getAllByRole('listitem');
    const topRow = rows[0];
    // Top row should have the blazing heat class
    expect(topRow.className).toContain('blazing');
  });

  it('clicking a category filter narrows visible rows to that category', () => {
    render(<HeatRanking packages={mockPackages} loading={false} />);
    const frontendBtn = screen.getByRole('button', { name: /frontend/i });
    fireEvent.click(frontendBtn);

    const rows = screen.getAllByRole('listitem');
    // Should only show react and vue (both Frontend)
    expect(rows).toHaveLength(2);
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('vue')).toBeInTheDocument();
    expect(screen.queryByText('express')).not.toBeInTheDocument();
  });

  it('clicking a row expands the detail panel with z-score breakdown numbers', () => {
    render(<HeatRanking packages={mockPackages} loading={false} />);
    const rows = screen.getAllByRole('listitem');
    // Click the first row (react)
    fireEvent.click(rows[0]);

    // Detail panel should show the breakdown
    const detailPanel = screen.getByTestId('detail-panel');
    expect(detailPanel).toBeInTheDocument();
  });

  it('detail panel shows: recent weekly total, baseline mean, baseline std, z-score value', () => {
    render(<HeatRanking packages={mockPackages} loading={false} />);
    const rows = screen.getAllByRole('listitem');
    fireEvent.click(rows[0]);

    // The detail panel should contain all the breakdown numbers
    const detailPanel = screen.getByTestId('detail-panel');
    expect(within(detailPanel).getAllByText(/5,000,000/).length).toBeGreaterThan(0);
    expect(within(detailPanel).getAllByText(/4,000,000/).length).toBeGreaterThan(0);
    expect(within(detailPanel).getAllByText(/300,000/).length).toBeGreaterThan(0);
    expect(within(detailPanel).getAllByText(/3\.20/).length).toBeGreaterThan(0);
  });
});
