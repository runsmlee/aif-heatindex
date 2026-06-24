import { describe, it, expect } from 'vitest';
import {
  computeZScore,
  splitIntoWeeklyChunks,
  rankPackages,
  mean,
  std,
} from '../src/lib/anomaly';
import type { PackageResult } from '../src/types';

describe('mean', () => {
  it('computes the arithmetic mean of an array', () => {
    expect(mean([10, 20, 30])).toBe(20);
    expect(mean([5])).toBe(5);
    expect(mean([1, 2, 3, 4, 5])).toBe(3);
  });
});

describe('std', () => {
  it('computes the population standard deviation', () => {
    // Flat baseline returns epsilon (clamped), not exactly 0
    expect(std([10, 10, 10])).toBeLessThan(0.001);
    expect(std([0, 10])).toBeCloseTo(5, 5);
  });

  it('clamps to a small epsilon when std would be 0', () => {
    const result = std([42, 42, 42]);
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThan(0.001);
  });
});

describe('computeZScore', () => {
  it('computes correct z-score for a simple dataset', () => {
    // baseline weekly totals: [100, 100, 100, 100, 100, 100, 100, 100]
    // recent week: 150
    // mean = 100, std = 0 → clamped
    // Actually with std clamped, z would be huge. Let's use non-flat data.
    // baseline: [90, 100, 110, 100, 90, 110, 100, 100]
    // mean = 100, std = sqrt(variance)
    // variance = avg of squared diffs from mean
    const baseline = [90, 100, 110, 100, 90, 110, 100, 100];
    const m = mean(baseline);
    const s = std(baseline);
    const recent = 130;
    const expected = (recent - m) / s;
    expect(computeZScore(recent, baseline)).toBeCloseTo(expected, 5);
  });

  it('z-score is positive when recent value exceeds baseline mean', () => {
    const baseline = [50, 60, 55, 58, 52, 60, 55, 50];
    const recent = 100;
    expect(computeZScore(recent, baseline)).toBeGreaterThan(0);
  });

  it('z-score is negative when recent value is below baseline mean', () => {
    const baseline = [80, 90, 85, 88, 82, 90, 85, 80];
    const recent = 50;
    expect(computeZScore(recent, baseline)).toBeLessThan(0);
  });

  it('z-score is zero when recent value equals baseline mean', () => {
    const baseline = [80, 90, 85, 88, 82, 90, 85, 80];
    const m = mean(baseline);
    expect(computeZScore(m, baseline)).toBeCloseTo(0, 5);
  });

  it('handles flat baseline (std = 0) gracefully without returning Infinity or NaN', () => {
    const baseline = [100, 100, 100, 100, 100, 100, 100, 100];
    const recent = 150;
    const result = computeZScore(recent, baseline);
    expect(Number.isFinite(result)).toBe(true);
    expect(Number.isNaN(result)).toBe(false);
  });

  it('z-score formula matches: (recentWeekTotal - mean(baselineWeekTotals)) / std(baselineWeekTotals)', () => {
    const baseline = [120, 140, 130, 110, 125, 135, 115, 130];
    const recent = 160;
    const expected = (recent - mean(baseline)) / std(baseline);
    expect(computeZScore(recent, baseline)).toBeCloseTo(expected, 5);
  });
});

describe('splitIntoWeeklyChunks', () => {
  it('correctly splits a 90-day daily download array into 1 recent week + 8 baseline weeks', () => {
    // 63 days = 9 weeks (8 baseline + 1 recent)
    // But spec says 90-day → we split last 7 as recent, prior 56 as 8 baseline weeks
    // Actually the algorithm: take daily data, last 7 days = recent week,
    // prior 56 days = 8 baseline weeks
    // We need at least 63 days for this
    const dailyData: number[] = Array.from({ length: 63 }, (_, i) => i + 1);
    const { recentWeek, baselineWeeks } = splitIntoWeeklyChunks(dailyData);
    expect(recentWeek).toHaveLength(7);
    expect(baselineWeeks).toHaveLength(8);
    expect(baselineWeeks.every((w) => w.length === 7)).toBe(true);
  });

  it('each baseline week chunk is exactly 7 days', () => {
    const dailyData: number[] = Array.from({ length: 70 }, (_, i) => i + 1);
    const { baselineWeeks } = splitIntoWeeklyChunks(dailyData);
    expect(baselineWeeks.every((w) => w.length === 7)).toBe(true);
  });

  it('recent week contains the last 7 days of data', () => {
    const dailyData: number[] = Array.from({ length: 63 }, (_, i) => i + 1);
    const { recentWeek } = splitIntoWeeklyChunks(dailyData);
    // Last 7 days of 1..63 are 57..63
    expect(recentWeek).toEqual([57, 58, 59, 60, 61, 62, 63]);
  });
});

describe('rankPackages', () => {
  it('returns sorted ranking when given multiple package z-scores (highest z-score first)', () => {
    const packages: PackageResult[] = [
      { name: 'pkg-a', category: 'Frontend', zScore: 1.2, recentTotal: 1000, baselineMean: 800, baselineStd: 100, sparklineData: [1, 2, 3], dailyData: [1, 2, 3] },
      { name: 'pkg-b', category: 'Backend', zScore: 3.5, recentTotal: 2000, baselineMean: 1000, baselineStd: 200, sparklineData: [1, 2, 3], dailyData: [1, 2, 3] },
      { name: 'pkg-c', category: 'Frontend', zScore: -0.5, recentTotal: 500, baselineMean: 600, baselineStd: 100, sparklineData: [1, 2, 3], dailyData: [1, 2, 3] },
    ];
    const ranked = rankPackages(packages);
    expect(ranked[0].name).toBe('pkg-b');
    expect(ranked[1].name).toBe('pkg-a');
    expect(ranked[2].name).toBe('pkg-c');
    expect(ranked[0].zScore).toBeGreaterThanOrEqual(ranked[1].zScore);
    expect(ranked[1].zScore).toBeGreaterThanOrEqual(ranked[2].zScore);
  });
});
