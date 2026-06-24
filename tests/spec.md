# Test Specifications

## Unit Tests (Vitest + React Testing Library)

### anomaly.test.ts
- [ ] computes correct z-score for a simple dataset (known mean, known std → exact z-score)
- [ ] z-score is positive when recent value exceeds baseline mean
- [ ] z-score is negative when recent value is below baseline mean
- [ ] z-score is zero when recent value equals baseline mean
- [ ] handles flat baseline (std = 0) gracefully without returning Infinity or NaN (should clamp std to a small epsilon)
- [ ] correctly splits a 90-day daily download array into 1 recent week + 8 baseline weeks
- [ ] each baseline week chunk is exactly 7 days
- [ ] returns sorted ranking when given multiple package z-scores (highest z-score first)
- [ ] z-score formula matches: (recentWeekTotal - mean(baselineWeekTotals)) / std(baselineWeekTotals)

### npmApi.test.ts
- [ ] constructs correct API URL for a package and date range
- [ ] parses npm downloads/range response into a clean daily download array
- [ ] handles missing/empty downloads array without crashing (returns empty array)
- [ ] aggregates daily downloads into weekly totals correctly

### HeatRanking.test.tsx
- [ ] renders without crash when given an empty array (shows loading or empty state)
- [ ] renders a sorted list of HeatRow components when given ranking data
- [ ] displays package name, ecosystem tag, and z-score for each row
- [ ] highlights the top-ranked package with the most intense heat color
- [ ] clicking a category filter narrows visible rows to that category
- [ ] clicking a row expands the detail panel with z-score breakdown numbers
- [ ] detail panel shows: recent weekly total, baseline mean, baseline std, z-score value

### HeatRow.test.tsx
- [ ] renders package name and ecosystem tag
- [ ] renders a sparkline SVG when given download data
- [ ] renders heat intensity bar with width proportional to |z-score|
- [ ] shows "↑" or "↓" indicator based on positive/negative z-score
- [ ] clamps extreme z-scores visually (e.g., z > 5 still renders a full bar)

### Sparkline.test.tsx
- [ ] renders an SVG element with correct dimensions
- [ ] renders a polyline path when given non-empty data
- [ ] renders nothing (or placeholder) when given empty array
- [ ] polyline points scale correctly to min/max of the data range

## User Journey Tests

### Primary Workflow
1. App loads → shows loading state while fetching npm data for ~24 packages
2. npm API responds → z-scores computed → ranked list appears in hero, sorted by z-score descending
3. Top package shows high heat intensity (warm terracotta color on intensity bar)
4. User clicks "Frontend" category filter → list narrows to frontend packages only
5. User clicks a specific package row → detail panel expands showing: recent weekly downloads, baseline mean, baseline std, computed z-score, and the formula
6. User refreshes page → latest data is fetched again (ranking may have shifted since npm data updates daily)
7. If any npm API requests fail, the remaining successful packages still render (graceful degradation)

## Acceptance Criteria Checklist
(Reviewer verifies these against PRD.md features)
- [ ] AC: Hero displays a ranked list of at least 20 packages sorted by computed z-score (highest first), each showing package name, ecosystem tag, z-score value, and 90-day sparkline — all from real npm registry data fetched client-side
- [ ] AC: Top package has z-score > 2.0 on typical data (confirming non-trivial anomaly detection vs raw popularity ranking)
- [ ] AC: Clicking a category filter narrows the list to packages in that category within 100ms
- [ ] AC: Clicking any row expands a panel showing numerical breakdown (recent weekly total, baseline mean, baseline std, z-score) with formula displayed
