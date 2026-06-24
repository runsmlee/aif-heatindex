import { describe, it, expect, vi } from 'vitest';
import {
  buildApiUrl,
  parseDownloadsResponse,
  fetchPackageDownloads,
  aggregateWeeklyTotals,
} from '../src/lib/npmApi';

describe('buildApiUrl', () => {
  it('constructs correct API URL for a package and date range', () => {
    const url = buildApiUrl('react', '2024-01-01', '2024-03-31');
    expect(url).toBe(
      'https://api.npmjs.org/downloads/range/2024-01-01:2024-03-31/react',
    );
  });

  it('encodes scoped package names correctly', () => {
    const url = buildApiUrl('@scope/pkg', '2024-01-01', '2024-03-31');
    expect(url).toBe(
      'https://api.npmjs.org/downloads/range/2024-01-01:2024-03-31/@scope/pkg',
    );
  });
});

describe('parseDownloadsResponse', () => {
  it('parses npm downloads/range response into a clean daily download array', () => {
    const mockResponse = {
      package: 'react',
      downloads: [
        { day: '2024-01-01', downloads: 100 },
        { day: '2024-01-02', downloads: 200 },
        { day: '2024-01-03', downloads: 150 },
      ],
    };
    const result = parseDownloadsResponse(mockResponse);
    expect(result).toEqual([100, 200, 150]);
  });

  it('handles missing/empty downloads array without crashing (returns empty array)', () => {
    const mockResponse = {
      package: 'somepkg',
      downloads: [],
    };
    expect(parseDownloadsResponse(mockResponse)).toEqual([]);

    const noDownloadsField = { package: 'somepkg' };
    expect(parseDownloadsResponse(noDownloadsField)).toEqual([]);
  });
});

describe('fetchPackageDownloads', () => {
  it('fetches and returns daily download array for a valid package', async () => {
    const mockData = {
      package: 'react',
      downloads: [
        { day: '2024-01-01', downloads: 100 },
        { day: '2024-01-02', downloads: 200 },
      ],
    };
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockData),
    });
    vi.stubGlobal('fetch', mockFetch);

    const result = await fetchPackageDownloads('react', '2024-01-01', '2024-01-02');
    expect(result).toEqual([100, 200]);
    vi.unstubAllGlobals();
  });

  it('returns empty array when fetch fails', async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error('Network error'));
    vi.stubGlobal('fetch', mockFetch);

    const result = await fetchPackageDownloads('badpkg', '2024-01-01', '2024-01-02');
    expect(result).toEqual([]);
    vi.unstubAllGlobals();
  });
});

describe('aggregateWeeklyTotals', () => {
  it('aggregates daily downloads into weekly totals correctly', () => {
    // 14 days → 2 weeks
    const daily = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140];
    const weekly = aggregateWeeklyTotals(daily);
    expect(weekly).toHaveLength(2);
    expect(weekly[0]).toBe(280); // 10+20+30+40+50+60+70
    expect(weekly[1]).toBe(770); // 80+90+100+110+120+130+140
  });

  it('handles partial final week gracefully', () => {
    const daily = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const weekly = aggregateWeeklyTotals(daily);
    expect(weekly).toHaveLength(2);
    expect(weekly[0]).toBe(280);
    expect(weekly[1]).toBe(270); // 80+90+100
  });
});
