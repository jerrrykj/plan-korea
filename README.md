# Plan Korea

> Draft README — Progress Check (2026-12-03). Final version due 2026-12-17.

**Plan Korea** is a bilingual (English / 한국어) web app that keeps a Korea trip on track when plans break.
It is the individual final project of PHAN CONG DUNG (20252256) for the course *Data & AI*, Sogang University.

Planned features (from `docs/proposal.txt`): context-aware "Plan B" alternatives, an itinerary optimizer
starting from the hotel, a restaurant finder with filters, group cost splitting, and per-place memories
(trend references + photos). Everything runs in the browser: no backend, no paid API keys, no model training.

## How to run

Requirements: Node.js 20 or newer (developed on Node 26, macOS Apple Silicon).

```bash
npm install          # install dependencies (once)
npm run dev          # start the dev server → open http://localhost:5173
npm test             # run all unit and component tests (Vitest)
npm run build        # type-check and build the production site into dist/
npm run lint         # ESLint
npm run data:build   # convert data/places-template.csv → public/data/places.seoul.json
```

If `npm install` fails with `EACCES` on `~/.npm`, fix the cache owner once:
`sudo chown -R $(whoami) ~/.npm`.

First launch shows a mode screen: **Visitor** (English UI) or **Local** (한국어 UI).
To explore quickly, open the gear icon on Home → Settings → *Load sample trip*.

## Done in week 1

| Area | What works |
|---|---|
| App shell | Bottom navigation (Home · Plan · Explore · Wallet · Memories), Settings via gear icon, mobile-first card UI |
| Modes + i18n | Visitor / Local mode saved in localStorage; every visible string in `en.json` and `ko.json`; `src/config/modeFeatures.ts` decides which modules each mode shows |
| Place data | CSV template → validated JSON pipeline (zod schema, opening hours parser, Korea bounds check) |
| Explore | Leaflet + OpenStreetMap map, bottom sheet list sorted by distance, place detail (hours this week, open now, price, tags, Naver Map links, copy Korean address) |
| Restaurant finder | Filters: open now, max price, walking time, cuisine, dietary needs, party size, open late; places with missing data are hidden and counted instead of guessed |
| Trip setup | Create / edit / delete a trip (dates, travelers, hotel on a map, daily budget, currency); Home shows a countdown or "day N of the trip" in Korea time |
| Data tools | Load a sample trip, export a backup file (JSON), import it back (validated, all-or-nothing), reset all data |
| Auto-plan (started early, week 2) | Add places to the trip from Explore; Auto-plan splits them into days (k-means), orders each day from the hotel (exhaustive search up to 8 stops, else nearest neighbor + 2-opt), adds lunch/dinner and shows travel time saved; day tabs with route map and timeline |
| Ratings + taste (week 2) | Check in a stop → rate 1–5 stars; a taste profile (weights per category/tag, F5.2) is learned and used to rank Plan B and meal suggestions; "Your taste" card on Plan |
| Group wallet (week 2) | Log expenses (equal or custom split, rounding remainder to the payer), balances per traveler, Settle up with the fewest transfers (greedy), budget bars with 80 %/100 % warnings, amounts also in the home currency |
| Plan B (started early, week 2) | On a place detail or an itinerary stop: pick a reason (full, long queue, closed, not my taste, too expensive) → top 3 open alternatives nearby, ranked by cosine similarity, distance, budget and reason, each with a one-line explanation |
| Insights (week 3) | Wallet: automatic insight sentences and spending charts by day (stacked by category), by category and per person; Plan: travel time per day (your order vs. best order) and Plan B use by reason with acceptance rate |
| Visited list + sharing (week 3) | "Places & visits": every place of the trip with status, date and rating, filter by day. Share a trip as a QR code or link (packed + lz-string compressed, checked with zod on import; ratings and Plan B history stay private), or as a file when too long; import as a new trip or replace; trip switcher when there are several trips |
| Checklist (week 3) | Packing and to-do checklist in groups (both modes): start from a suggested list per mode or empty; add, edit, tick, delete; preparation progress on Home before the trip |
| Communication kit (week 3, Visitor only) | Phrasebook: 92 phrases in 7 topics with romanization and meaning, search in English or Korean, read aloud with the browser's Korean voice (Web Speech API), "Show to staff" full screen; taxi card with the hotel's Korean address; emergency numbers 112 / 119 / 1330 with tap-to-call |
| Memories (week 3) | Per-place board: trend links (TikTok / Reels / Shorts, saved as links only) with type, note, hashtags and To shoot / Shot; import photos (resized to 1080 px, stored in IndexedDB on the device), EXIF GPS + time match each photo to the nearest trip place within 150 m and the trip day, others go to an Unassigned tray; link a photo to a trend (marks it shot), offer to mark the place visited; album by day with download; Home next stop shows trends to shoot |
| Arrival Guide (week 3, Visitor only) | Items by stage (before the flight, airport, first day, during, before going home) covering entry rules, SIM, transit card, airport transfer, apps, money, tax refund, etiquette and waste sorting; the stage for today is highlighted; every item links to an official source and shows when the source was last checked (no prices) |
| Quality | 48 test files / 328 tests; strict TypeScript; all algorithms are pure functions in `src/core/` |

Known gaps (planned): desktop sidebar layout, price range (min–max) slider, "typical wait" filter,
"best match" sort, import in merge mode. Curated places are not yet verified on Naver Map.

## Plan for weeks 2–3

**Week 2 (by 2026-12-10)**
- Grow curated data to 80–100 Seoul places; more unit tests

**Week 3 (by 2026-12-17)**
- Visitor-only Deals (optional)
- Nationwide public data script (Korea Tourism Organization open API, split per province)
- Polish, deploy to GitHub Pages, 5-minute demo video, final report

## Folder structure

```
data/                 places-template.csv — curated places entered by hand (Tier A source)
docs/                 proposal, project context, weekly steps, progress/ (screenshots + notes)
public/data/          generated JSON loaded by the app (places.seoul.json, sample-trip.json)
scripts/              dev scripts (csv-to-json.ts)
src/
  core/               pure algorithms, no React (geo, hours, filters, dates, money, trip form …)
  data/               schemas (zod), CSV parsing, loaders, backup format
  config/             mode features, navigation, map, finder options, category colors
  store/              Zustand stores (settings, places, trips) persisted to localStorage
  components/         reusable UI blocks (cards, chips, bottom sheet, map, form fields)
  features/           one folder per screen: home, plan, explore, wallet, memories, settings, onboarding, layout
  i18n/               en.json, ko.json and i18next setup
tests/                Vitest tests mirroring src/ (core, data, config, store, features)
```

## Data sources

- **Tier A — curated Seoul places**: entered by the student in `data/places-template.csv`
  (10 places so far, target 80–100). Each place will be checked on Naver Map before the final version.
- **Tier B — public data (planned)**: Korea Tourism Organization open API, downloaded once by a dev script.
  The API key stays in `.env`, which is git-ignored.
- **Tier C — user places (planned)**: places added or imported by the user.
- **Map tiles**: © OpenStreetMap contributors.
- **Naver Map**: only search links that open Naver Map; no review scraping.
- **Trend references**: links only; other creators' videos are never downloaded or embedded.

## Tech stack

Vite · React · TypeScript (strict) · Tailwind CSS · Zustand · React Router (HashRouter) ·
Leaflet + react-leaflet · i18next · zod · Recharts · Vitest + Testing Library.
