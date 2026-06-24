# HeatIndex — Product Requirements Document

## Problem
Developers consistently miss emerging technology trends until they're already mainstream and obvious. By the time a framework or tool is "common knowledge," early adopters have already reaped the compounding benefits. There is no fast, objective, data-driven way to see which programming ecosystems are experiencing *anomalous* growth right now — not just popular, but accelerating beyond their own recent baseline. Existing trend reports are monthly, opinion-based, or surface raw popularity rather than velocity anomalies.

## Target Users
**The Early Adopter Developer** — a senior or mid-level engineer (5–15 years experience) who takes pride in evaluating new tools before the crowd. They read Hacker News, browse GitHub trending, and want a quantitative edge over "gut feel" trend spotting. They value signal over noise and will return frequently if the data is fresh and the ranking genuinely surfaces things they didn't already know.

## Core Feature (default: exactly ONE)
- **Anomaly-Ranked Heat Index**: Fetches real daily download data from the npm registry API (no API key required) for ~24 tracked packages across major ecosystems (frontend frameworks, meta-frameworks, build tools, ORMs, runtimes). Computes a z-score for each package: how many standard deviations above its own 8-week baseline the last 7 days of downloads are. Ranks all packages by z-score descending and displays them in the hero viewport as a live heat-ranked list with per-package sparklines and heat-intensity bars. — Acceptance Criteria: On page load, the hero displays a ranked list of at least 20 packages sorted by computed z-score (highest first), each showing its package name, ecosystem tag, z-score value, and a 90-day download sparkline — all computed from real npm registry data fetched client-side. A z-score > 2.0 for the top package confirms the anomaly detection is producing non-trivial, differentiated results (not just ranking by raw popularity).

## Should Have (optional — only if the ONE feature requires it)
- **Category Filtering & Detail Expansion**: Lets users filter the ranking by ecosystem category (Frontend, Backend/Fullstack, Build/Tooling, Data/ORM, Runtime/Language) and click any package row to expand a detail panel showing the raw weekly totals, baseline mean, standard deviation, and computed z-score breakdown — so the anomaly is transparent and verifiable. — Acceptance Criteria: Clicking a category filter narrows the list to packages in that category within 100ms; clicking any row expands a panel showing the numerical breakdown (recent weekly total, baseline mean, baseline std, z-score) with the formula displayed.

## Out of Scope (v1) — LIST AT LEAST 3 things explicitly NOT being built
- **GitHub stars/activity data integration**: Would add a second data source for cross-validation, but doubles API complexity, introduces GitHub's aggressive rate-limiting (60 req/hr unauthenticated), and dilutes focus from the single clean npm signal. Revisit in v2 once the npm-only ranking has proven useful.
- **User accounts, saved watchlists, and alerts**: Tempting "obvious" addition, but requires a backend, auth, and notification infrastructure — none of which are needed to deliver the core value of "see what's hot right now." The product works perfectly as a refresh-and-return tool.
- **AI-generated trend summaries or explanations**: Competitors offer "AI insights" but these add latency, cost, and an LLM dependency for marginal value. The z-score IS the insight. Users can interpret a number and a sparkline faster than they can read a paragraph.
- **Historical trend archives / time-travel view**: Would require server-side data warehousing to track snapshots over time. Out of scope for a client-only MVP.

## Success Metrics
- Primary: User sees a fully ranked, data-driven heat index within 3 seconds of page load (including npm API fetch + z-score computation for 20+ packages)
- Secondary: At least 3 packages in the ranking have |z-score| > 1.5 on any given day (confirming the algorithm surfaces real anomalies, not just flat popularity)

## Design Principles
- **Data is the hero, chrome recedes** — No splash screens, no "Get Started" CTAs, no marketing copy. The ranked list IS the product and it loads immediately in the viewport.
- **One glance, full comprehension** — A user should understand "what's heating up" in under 2 seconds: heat-colored intensity bars, clear ranking, sparklines for trend context.
- **Transparent, not magical** — Every z-score is backed by visible raw data on expansion. No black boxes. The user can verify why something is ranked high.
- The hero contains the working heat index ranking directly — no "click to start", no scroll-to-section. The ranked list loads in the first viewport.
