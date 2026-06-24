const NPM_API_BASE = 'https://api.npmjs.org/downloads/range';

interface NpmDownloadEntry {
  day: string;
  downloads: number;
}

interface NpmRangeResponse {
  package: string;
  downloads: NpmDownloadEntry[];
}

/** Constructs the npm registry downloads/range URL */
export function buildApiUrl(pkg: string, startDate: string, endDate: string): string {
  return `${NPM_API_BASE}/${startDate}:${endDate}/${pkg}`;
}

/** Parses npm downloads/range response into a clean daily download array */
export function parseDownloadsResponse(response: unknown): number[] {
  if (!response || typeof response !== 'object') return [];
  const data = response as Partial<NpmRangeResponse>;
  if (!data.downloads || !Array.isArray(data.downloads)) return [];
  return data.downloads.map((entry) => entry.downloads);
}

/** Fetches daily download counts for a package over a date range */
export async function fetchPackageDownloads(
  pkg: string,
  startDate: string,
  endDate: string,
): Promise<number[]> {
  try {
    const url = buildApiUrl(pkg, startDate, endDate);
    const res = await fetch(url);
    if (!res.ok) return [];
    const json: unknown = await res.json();
    return parseDownloadsResponse(json);
  } catch {
    return [];
  }
}

/** Aggregates daily downloads into weekly totals (7-day chunks) */
export function aggregateWeeklyTotals(daily: number[]): number[] {
  const weeks: number[] = [];
  for (let i = 0; i < daily.length; i += 7) {
    const chunk = daily.slice(i, i + 7);
    weeks.push(chunk.reduce((s, v) => s + v, 0));
  }
  return weeks;
}

/** Formats a Date as YYYY-MM-DD */
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Gets date strings for the 90-day window ending today */
export function getDateRange(): { startDate: string; endDate: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 89); // 90 days including today
  return { startDate: formatDate(start), endDate: formatDate(end) };
}
