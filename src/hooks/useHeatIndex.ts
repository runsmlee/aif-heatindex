import { useState, useEffect, useCallback } from 'react';
import type { PackageResult } from '../types';
import { PACKAGES } from '../lib/packages';
import { fetchPackageDownloads, getDateRange } from '../lib/npmApi';
import { computePackageAnomaly, rankPackages } from '../lib/anomaly';

const CACHE_KEY = 'heatindex_cache_v1';
const ONE_HOUR = 60 * 60 * 1000;

interface CacheEntry {
  timestamp: number;
  data: PackageResult[];
}

function loadCache(): PackageResult[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const entry: CacheEntry = JSON.parse(raw);
    if (Date.now() - entry.timestamp > ONE_HOUR) return null;
    return entry.data;
  } catch {
    return null;
  }
}

function saveCache(data: PackageResult[]): void {
  try {
    const entry: CacheEntry = { timestamp: Date.now(), data };
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // ignore quota errors
  }
}

export function useHeatIndex() {
  const [packages, setPackages] = useState<PackageResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Try cache first for instant render
    const cached = loadCache();
    if (cached) {
      setPackages(rankPackages(cached));
      setLoading(false);
      setLastUpdated(new Date());
    }

    try {
      const { startDate, endDate } = getDateRange();
      const results = await Promise.all(
        PACKAGES.map(async (pkg) => {
          const dailyData = await fetchPackageDownloads(pkg.name, startDate, endDate);
          if (dailyData.length === 0) {
            return null;
          }
          const anomaly = computePackageAnomaly(dailyData);
          const sparklineData = dailyData.slice(-30); // last 30 days for sparkline
          const result: PackageResult = {
            name: pkg.name,
            category: pkg.category,
            zScore: anomaly.zScore,
            recentTotal: anomaly.recentTotal,
            baselineMean: anomaly.baselineMean,
            baselineStd: anomaly.baselineStd,
            sparklineData,
            dailyData,
          };
          return result;
        }),
      );

      const valid = results.filter((r): r is PackageResult => r !== null);

      if (valid.length === 0) {
        setError('Failed to fetch npm data. Please try again.');
        setLoading(false);
        return;
      }

      const ranked = rankPackages(valid);
      setPackages(ranked);
      saveCache(ranked);
      setLastUpdated(new Date());
      setLoading(false);

      // Track ranking loaded event
      if (typeof window !== 'undefined' && window.aif?.track) {
        window.aif.track('ranking_loaded', { count: ranked.length });
      }
    } catch (err) {
      setError('An error occurred while fetching data.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Track page view
    if (typeof window !== 'undefined' && window.aif?.track) {
      window.aif.track('page_view', { path: window.location.pathname });
    }
    fetchData();
  }, [fetchData]);

  const refresh = useCallback(() => {
    if (typeof window !== 'undefined' && window.aif?.track) {
      window.aif.track('refresh_click');
    }
    fetchData();
  }, [fetchData]);

  return { packages, loading, error, lastUpdated, refresh };
}
