import type { PackageResult } from '../types';

const STD_EPSILON = 1e-6;

/** Arithmetic mean of an array of numbers */
export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/** Population standard deviation, clamped to a small epsilon when zero */
export function std(values: number[]): number {
  if (values.length === 0) return STD_EPSILON;
  const m = mean(values);
  const variance = values.reduce((sum, v) => sum + (v - m) ** 2, 0) / values.length;
  const s = Math.sqrt(variance);
  return s < STD_EPSILON ? STD_EPSILON : s;
}

/**
 * Z-score: (recent - mean(baseline)) / std(baseline)
 * Uses population std. Clamps std to epsilon to avoid Infinity/NaN.
 */
export function computeZScore(recent: number, baseline: number[]): number {
  const m = mean(baseline);
  const s = std(baseline);
  return (recent - m) / s;
}

export interface WeeklySplit {
  recentWeek: number[];
  baselineWeeks: number[][];
}

/**
 * Splits daily download data into recent week (last 7 days) and
 * 8 baseline weeks (the 56 days before the recent week).
 * Requires at least 63 days of data.
 */
export function splitIntoWeeklyChunks(dailyData: number[]): WeeklySplit {
  const RECENT_DAYS = 7;
  const NUM_BASELINE_WEEKS = 8;
  const BASELINE_DAYS = NUM_BASELINE_WEEKS * 7; // 56
  const MIN_DAYS = RECENT_DAYS + BASELINE_DAYS; // 63

  if (dailyData.length < MIN_DAYS) {
    // If insufficient data, use what we have
    const recent = dailyData.slice(-RECENT_DAYS);
    const remaining = dailyData.slice(0, -RECENT_DAYS);
    const baselineWeeks: number[][] = [];
    for (let i = 0; i < remaining.length; i += 7) {
      const chunk = remaining.slice(i, i + 7);
      if (chunk.length === 7) baselineWeeks.push(chunk);
    }
    return { recentWeek: recent, baselineWeeks };
  }

  // Take only the last 63 days
  const trimmed = dailyData.slice(-MIN_DAYS);
  const baselineRaw = trimmed.slice(0, BASELINE_DAYS);
  const recentWeek = trimmed.slice(BASELINE_DAYS);

  const baselineWeeks: number[][] = [];
  for (let w = 0; w < NUM_BASELINE_WEEKS; w++) {
    baselineWeeks.push(baselineRaw.slice(w * 7, (w + 1) * 7));
  }

  return { recentWeek, baselineWeeks };
}

/**
 * Computes the full anomaly result for a single package given its daily download data.
 */
export function computePackageAnomaly(dailyData: number[]): {
  zScore: number;
  recentTotal: number;
  baselineMean: number;
  baselineStd: number;
} {
  const { recentWeek, baselineWeeks } = splitIntoWeeklyChunks(dailyData);

  if (baselineWeeks.length === 0) {
    return { zScore: 0, recentTotal: sum(recentWeek), baselineMean: 0, baselineStd: STD_EPSILON };
  }

  const baselineTotals = baselineWeeks.map(sum);
  const recentTotal = sum(recentWeek);
  const baselineMean = mean(baselineTotals);
  const baselineStd = std(baselineTotals);
  const zScore = computeZScore(recentTotal, baselineTotals);

  return { zScore, recentTotal, baselineMean, baselineStd };
}

/** Sort packages by z-score descending */
export function rankPackages(packages: PackageResult[]): PackageResult[] {
  return [...packages].sort((a, b) => b.zScore - a.zScore);
}

function sum(arr: number[]): number {
  return arr.reduce((s, v) => s + v, 0);
}
