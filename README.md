# Plan Korea

**Plan Korea** is a bilingual (English / 한국어) web app that keeps a Korea trip on track when plans break.
It is the individual final project of PHAN CONG DUNG (20252256) for the course *Data & AI*, Sogang University.

When a place is full, closed or not to your taste, Plan Korea suggests three open alternatives nearby (Plan B).
It also orders each day of the trip starting from the hotel, finds restaurants with honest filters,
splits group costs and keeps a memory board for each place (trend links and photos).
Everything runs in the browser. There is no backend, no paid API key and no model training.

- **Live demo:** https://jerrrykj.github.io/plan-korea/ (on a phone: Share → **Add to Home Screen** in Safari, or ⋮ → **Install app** in Chrome; it then opens full screen with the Plan Korea icon)
- **Specification:** [`docs/proposal.txt`](docs/proposal.txt)
- **Demo video script:** [`docs/demo-script.md`](docs/demo-script.md)
- **Promo video (3:45, 16:9):** made from real screenshots of the app with `video/` tools (not in the zip); the link is in the final report, Appendix C
- **Final report:** [`docs/final-report.md`](docs/final-report.md) (also `final-report.docx` and `final-report.pdf`); screenshots in [`docs/screenshots/`](docs/screenshots/)

## Run it with zero setup

1. Unzip `plan-korea-final.zip`.
2. Open `plan-korea/app/index.html` with Google Chrome (right-click → Open With → Google Chrome). The whole app is one file, and it works offline from `file://`.
   Only the map tiles need the internet.
3. Choose **Visitor** (English) or **Local** (한국어).
4. Open the gear icon on Home → **Load sample trip**. The app then opens on "Day 2 of 4" of a Seoul trip.

## Run from source

Requirements: Node.js 20 or newer (developed on Node 26, macOS Apple Silicon).

```bash
npm install            # install dependencies (once)
npm run dev            # dev server → http://localhost:5173
npm test               # all unit and component tests (Vitest)
npm run metrics        # measure the success indicators (prints [metric] lines)
npm run coverage       # test coverage of src/core
npm run lint           # ESLint
npm run build          # type-check + build the website into dist/
npm run build:portable # build the single-file app into dist-portable/index.html
npm run zip:final      # portable build + committed source → plan-korea-final.zip
npm run data:build     # data/places-template.csv → public/data/places.seoul.json
```

`zip:final` packs only **committed** files, so commit first.
If `npm install` fails with `EACCES` on `~/.npm`, fix the cache owner once: `sudo chown -R $(whoami) ~/.npm`.

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` runs lint, tests and build on every push to `master`, then publishes `dist/`.
One-time setup in the GitHub repository: **Settings → Pages → Source: GitHub Actions**.
The build uses relative paths (`base: './'`) and HashRouter, so it works under any repository name.

## Features (proposal section 4)

| Module | Priority | Status | What works |
|---|---|---|---|
| M1 Trip Setup | MUST | Done | Dates, travelers, hotel on a map, daily budget, home currency; countdown or "Day N of M" in Korea time |
| M2 Places, Map, Restaurant Finder | MUST | Done (Tier A, B and C) | Leaflet + OpenStreetMap, list by distance, place detail (hours, open now, price, Naver Map links). Finder filters: open now, open late, open at a chosen time, price, walking time, cuisine, dietary, tags, party size, English menu, reservable. Type a request in English or Korean ("quiet cafe for 4 at 9pm under 15000", `src/core/finderQuery.ts`, keyword rules, no AI service) or open one Filters panel with sliders and typed values. Sort by best match (Plan B score without an original place: taste, distance, budget), distance, price or your own rating. Places with missing data are hidden and counted, never guessed. **Add a place** (F2.3, `#/explore/add`): tap the map, type coordinates or use your location, then name (EN/KO), category, price level, tags, opening hours and a personal note. **Place packs** (F2.13): export one city's own places as a JSON file and import a friend's pack (checked like a backup; duplicates skipped) |
| M3 Plan B Recommender | MUST | Done | 5 reasons → top 3 open places nearby, ranked by cosine similarity, distance, budget, reason and taste, each with a one-line explanation; history saved. When too few places with known hours fit, nearby public places of the same kind fill the list, ranked last and labelled "hours unknown" |
| M4 Itinerary Optimizer | MUST | Done | Split places into days (k-means), order each day from the hotel (exact search up to 8 stops, else nearest neighbor + 2-opt), lunch/dinner suggestions, locked stops, time saved shown. Weather at each stop's arrival hour and a rain warning for the day (Open-Meteo, free, no key; within 16 days). Notes per stop (text, dress code, trend or booking link, planned spend) with a planned-spend total per day; place photos from Wikipedia (matched by coordinates, credited). Manual override (F4.7): ↑ ↓ or drag to reorder, "Set time" fixes a start time and locks the stop; Auto-plan orders the rest around it and warns when a fixed time cannot be reached. Days should end by 21:00: Auto-plan moves or swaps stops between days to keep to it, and a day that still runs late shows a warning. When no restaurant with checked hours is near the route, a public-data restaurant is used (marked "hours unverified"); a food market in the meal window counts as the meal |
| M5 Ratings and Taste | SHOULD | Done | Check in → 1–5 stars; taste profile per category/tag used by Plan B and meal suggestions |
| M6 Group Wallet | MUST | Done | Equal or custom split, balances, Settle up with the fewest transfers, budget warnings at 80 % / 100 %, home-currency amounts. Expense sharing between phones without a server: Join trip code, "I am …", Send my expenses code, merge on the treasurer's phone without duplicates |
| M7 Prep and Arrival Guide | SHOULD | Done | Checklist in both modes with your own items, a trip calendar (first/last day, stops per day) and an .ics file for phone calendars; Arrival Guide (Visitor): 16 steps by stage with official source links and check dates (K-ETA, e-Arrival card, customs, Q-Code, plugs, Climate Card, 1330, medical), each step can be added to the checklist |
| M8 Communication Kit | SHOULD | Done | English ↔ Korean translator (on-device browser Translator API when available, else Papago / Google Translate links), 92 phrases in 7 topics, Korean audio (Web Speech API), "Show to staff", taxi card, emergency and help numbers read on official pages (112, 119, 1330, 1339, 1345, 120) with sources and an embassy link |
| Extra: Apps to have | — | Done | `#/apps` (Home card): each app's site icon, what it is for and a short tip, linking to the official sites of Naver Map, KakaoMap, Kakao T, Seoul Metro map, Korail, T-money, CatchTable, Naver Booking, Papago, VisitKorea (links only) |
| Extra: Place tips | — | Done | On every place: my stars + a short tip; `#/explore/tips` shares all my tips as a link or QR code (`src/data/tipShare.ts`, lz-string + zod, no server); a friend opens `#/tips?d=…` and adds them, then sees "From <name>" on each place (`src/core/tips.ts`, `src/store/tipsStore.ts`) |
| M9 Insights Dashboard | MUST | Done | Insight sentences and Recharts charts: spending by day / category / person, travel time per day, Plan B use, a map of the places you checked in at (F9.4), memories in numbers: photos per day and per place, shot-list % (F9.6) |
| M10 Data Management + Visited | MUST | Done | Sample trip, JSON backup export/import (validated), reset; visited list; share a trip by QR code or link |
| M11 Internationalization | MUST | Done | Every visible string in `en.json` and `ko.json`; Visitor / Local mode switch in Settings |
| M12 Memories and Trend Board | SHOULD | Done | Trend links per place (links only), photo import with EXIF GPS + time matching, Unassigned tray, album by day |
| Extra: Tickets and seasons | — | Done | 28 popular places in the 10 cities with adult price, how to book (free / at the gate / book online / reservation required), tips, official link, sources and the date checked (`public/data/tickets.json`). Shown in the place detail with a "Ticket info" label in the list. "What to do this season" (`#/explore/seasons`, Home card): spring blossoms, summer beaches and water parks, autumn leaves, winter ski resorts and snow; opens on the current season in Korea. Links out only, no ticket sales in the app |
| Extra: Hotel address and routes | — | Done | "Find on the map from the address" in the trip form (OpenStreetMap Nominatim, free, no key; one request per button press, full address → street → hotel name; the map moves to the pin). Every stop shows "Route from …" links to Kakao Map and Google Maps (public transport) from the hotel or the previous stop, plus the way back to the hotel (`src/core/geocode.ts`, `src/core/directions.ts`) |
| Extra: Money exchange (Visitor) | — | Done | `#/exchange` (Home tile "Money exchange", in place of the unbuilt Deals tile): calculator with the booth-board rate (pre-filled from the trip rate) and a second booth to compare (`src/core/exchange.ts`), "exchange office near me" in Naver Map / Kakao Map, Myeongdong offices, six tips (airport, Myeongdong, banks, WOWPASS, cash, which currency) with sources and the date checked. No live rates (no free keyless API) |
| Extra: Plan from my wishes | — | Done | `#/plan/wishes` (button on Plan): choose interests (10: history, museums, nature, views, shopping, food markets, cafés, nightlife, kids, experiences), pace (3/4/6 places a day) and distance from the hotel. `src/core/wishes.ts` scores every place near the hotel (interest match, famous = has ticket info, best in the trip's season, curated, distance; branch shops lower), takes turns between interests and skips duplicates; each pick shows why. Ticked places are added (`src/core/wishPlan.ts`) and Auto-plan splits them into days with meals. The pace is a limit per day that counts the places already in the plan |
| Extra: Famous & MICHELIN | — | Done | `#/explore/famous` (link in Explore): MICHELIN Guide Seoul 2026 restaurants found in the app's data (7 starred, 21 Bib Gourmand, copied from the official lists on guide.michelin.com, never guessed), plus famous and unusual places in Seoul and Busan (author's picks, `public/data/highlights.json`). Badges on place cards and details, and an "If it is crowded" box (book ahead, remote queue with Tabling/CatchTable, off-peak times, takeout, Plan B) from `src/core/highlights.ts`. Wishes planner counts these as famous |
| Extra: Memories video (scope change) | — | Done | `#/memories/slideshow` (button in Memories): one photo or clip per visited place in itinerary order (favourite first), place name in the middle, slow zoom, for one day or the whole trip (`src/core/slideshow.ts`). "Save as video" records the canvas with MediaRecorder into an MP4 (or WebM) file on the device, 720×1280, nothing uploaded. Memories now also imports short videos (≤ 60 MB; day from the file date, place chosen in the Unassigned tray). **The proposal listed video export as out of scope; it was added at the end on request** |
| Extra: Visit guide per place | — | Done | "Guide" button on each stop and on place detail: what to see, what to eat nearby, tips and a TikTok search link (link only, nothing embedded). Tips for 18 demo places in `public/data/visit-guides.json` (`src/data/visitGuideSchema.ts`, `src/core/visitGuide.ts`) are written for the app and **not checked on site**; the user can edit them (kept on the device, `src/store/visitGuidesStore.ts`). Auto-plan also treats a visit of 3 hours or more that covers a meal time as including the meal (`src/core/meals.ts`) |
| Extra: Redesign and light/dark theme | — | Done | "Obangsaek glass" design (frosted glass over the five Korean colours, coloured buttons, short page and list motion, phone first with a left rail on desktop). Settings → Appearance: Automatic by the clock (light 6:00–18:00, dark with a starry sky after), Light or Dark. A hand-drawn outline of a famous Korean place behind each tab (Gwanghwamun, N Seoul Tower, Bulguksa, Cheomseongdae, Dol hareubang), with soft colour glows. See `DESIGN.md` |
| M13 Deals for Visitors | COULD | Done (Visitor only) | `#/deals` and a Home card: discounts and passes from `public/data/deals.json` (Climate Card short-term pass, Korea Grand Sale, Visit Busan Pass), each read on its official page (date shown). Expired deals are hidden, deals ending within 7 days and upcoming ones are labeled (`src/core/deals.ts`). Only 3 deals: KORAIL Pass, Discover Seoul Pass and tax refund pages could not be read, so they are left out (F13.3) |

## Data loop (input → processing → storage → visualization)

1. **Input:** trip form, places added to the plan from Explore, your own places (map tap or coordinates) and friends' place packs, check-ins and star ratings, expenses, photos (EXIF), trend links.
2. **Processing:** pure functions in `src/core/`, for example Plan B ranking, route optimization,
   taste learning, settlement and photo matching.
3. **Storage:** Zustand stores saved to `localStorage`; photo bytes in IndexedDB; JSON backup file; place-pack files.
4. **Visualization:** route map, day timeline, Plan B cards, Insights charts, Wallet balances, Memories album.

A new rating changes the taste profile, which changes the next Plan B ranking, so the loop closes.

## Architecture

- `src/core/` holds every algorithm as a pure function with no React import. Each has unit tests.
- `src/data/` holds zod schemas, loaders and the backup/share formats. Data is validated before it is used.
- `src/store/` holds the Zustand stores (settings, places, user places, trips); settings, user places and trips are persisted to `localStorage`.
- `src/features/` has one folder per screen. Components only display data and call `src/core`.
- `src/config/modeFeatures.ts` decides which modules each mode shows. `FeatureGate` blocks Visitor-only routes in Local mode.
- Routes are lazy-loaded, and no source file is longer than 300 lines.

### Key algorithms

| Algorithm | File | Idea |
|---|---|---|
| Plan B ranking | `src/core/recommender.ts` | Feature vector per place → cosine similarity to the original + distance, budget, reason and taste terms; only places open now |
| Day split | `src/core/kmeans.ts` | k-means on coordinates, k = number of days, with a cap on places per day (the chosen pace) |
| Day order | `src/core/route.ts`, `optimizer.ts` | Exact permutation search (≤ 8 stops), otherwise nearest neighbor + 2-opt; walking/transit time from distance |
| Meals | `src/core/meals.ts` | Lunch (11:30–13:30) and dinner (18:00–20:00) where the window falls; best restaurant by taste, detour and budget; unknown hours only as a fallback |
| Day balancing | `src/core/balanceDays.ts` | While a day would end after 21:00, move a stop to a day with room or swap two stops; moves that fix the late day win, then the cheapest |
| Wishes planner | `src/core/wishes.ts` | Score = interest match + famous + in season + curated − distance; round-robin between interests, skip near-duplicates |
| Taste profile | `src/core/taste.ts` | Ratings → weights per category and tag (centered on 3 stars) |
| Settle up | `src/core/settlement.ts` | Greedy: biggest debtor pays biggest creditor; integer won, remainder to the payer |
| Expense merge | `src/core/mergeExpenses.ts` | Dedupe by expense id; an edited expense (same id) keeps the newer `updatedAt`; people matched by list position + name, unknown people rejected |
| Photo matching | `src/core/photos.ts` | EXIF GPS → nearest trip place within 150 m on the matching trip day |
| Place-pack merge | `src/core/placePack.ts` | Same name within 100 m = duplicate; every new place gets a fresh US- id; city = nearest destination within 40 km |
| Opening hours | `src/core/hours.ts`, `weeklyHours.ts` | Parse "Mon-Fri 10:00-22:00" style text, handle past-midnight hours |

## Testing and measured indicators

- **Tests:** 94 test files / 622 tests, all passing (`npm test`).
- **Coverage of `src/core`:** 98 % statements, 93 % branches, 99 % lines (`npm run coverage`).
- **Measured on 2026-12-16** with `npm run metrics` (proposal section 9; first measured on 2026-12-03):

| Indicator | Target | Measured | Note |
|---|---|---|---|
| Plan B speed | < 300 ms | 0.3 ms with 500 places | Met |
| Plan B gives 3 candidates | ≥ 90 % of triggers | 94 % (162 of 172) | Met with 99 seed places (17 % with 10 places on 2026-12-03). The seed places are draft data, not checked on Naver Map yet |
| Optimizer speed (8 stops) | < 1 s | 15 ms (exact search) | Met |
| Optimizer travel saved vs. random order | ≥ 15 % | 4 % on the sample trip | Not met: sample days have only 2–3 stops, so few orders exist and a random order is rarely bad |
| Finder speed | < 100 ms | 0.3 ms with 100 places | Met |
| No file over 300 lines | 0 files | 0 files | Met |
| Lighthouse (mobile) | ≥ 90 | Accessibility 100, SEO 100, Best Practices 96–100 on all main pages; Performance 99–100 on Home, Wallet, Memories, about 88 on Explore and 83 on Plan (first visit, empty cache) | Partly met: the slow part on map pages is the OpenStreetMap tiles under Lighthouse's simulated slow 4G; Best Practices 96 is the tiles' resolution on high-density screens |
| Zero-setup | Pages URL + double-click | Portable `index.html` checked from `file://` | Pages URL pending the first push |

Lighthouse 12 was run (2026-12-03, before the redesign) on the production build (`npm run build` + `vite preview`) with the sample trip loaded, three first-visit runs per map page.

Not measured yet: hallway usability test, photo matching accuracy on real photos, Tier B region load time.

## Data sources and ethics

- **First-launch slideshow:** South Korea outline for the small map from Natural Earth 1:50m (public domain); 8 place photos from Wikimedia Commons (1920 / 1080 px), credited with author and licence under "Photos: Wikimedia Commons" on the screen (`src/config/mapPlaces.ts`).

- **Tier A — curated Seoul places:** entered by the student in `data/places-template.csv`
  (99 places: 10 hand-entered + 89 sourced candidates; name, address, hours and prices from web lookups,
  coordinates from OpenStreetMap/Nominatim). **They are submitted as draft data: not yet checked one by one on
  Naver Map.** The app labels each one "Not checked" in the list and explains it on the place page; a place
  checked with `npm run data:verify` gets a `verifiedAt` date and the label goes away.
- **Tier B — public data:** Korea Tourism Organization tourism APIs on data.go.kr (no usage restrictions):
  the English API (EngService2) for all categories, plus the Korean API (KorService2) for restaurants, tourist spots, culture, leisure and shopping
  (Korean names; ones repeating an English-API place are left out). 48,759 places, snapshot 2026-12-16. `npm run data:public` downloads attractions, cultural sites, leisure, shopping and food for the
  whole country once (16 files in `public/data/regions/`; the API groups Gwangju and Jeonnam together); duplicates of curated places (same name
  within 50 m) are left out. The app covers 10 destinations, chosen in Explore: Seoul, Busan, Jeju, Incheon, Gyeongju, Gangneung, Sokcho, Daegu, Jeonju, Yeosu (the most visited places, combining foreign visitors from Agoda bookings and the Korea Tourism Data Lab with Korean travellers from the 2025 National Travel Survey). It starts on the trip's city (or the city nearest the hotel), loads only that region's file and never
  calls the API. Each public place shows the source and download date; it has no hours or prices.
  Setup: get a free service key on data.go.kr, copy `.env.example` to `.env`, paste the key, run `npm run data:public`.
- **Tier C — user places:** places the user adds in Explore → Add a place, kept on the device (`localStorage`), with ids like US-001. Place packs share them as JSON files; shared trip links carry only place ids.
- **Map tiles:** © OpenStreetMap contributors.
- **Naver Map:** search links only; no review scraping.
- **Trend references:** links only. Other creators' videos are never downloaded or embedded.
- **Photos** stay on the device (IndexedDB) and are never uploaded. Shared links leave out ratings, Plan B history, checklist, trends and photos.
- **Arrival Guide** items link to official sources and show when each source was last checked. They contain no prices.

## Known gaps and future work

- Curated data: the 99 Seoul places are draft data, not yet checked on Naver Map (labelled "Not checked" in the app). Opening hours and prices may be out of date; the Plan B and optimizer results depend on them.
- Tier B places have no opening hours or prices (the list API does not include them), so the planner marks them "hours unverified".
- M13 Deals has 3 deals only; add more to `public/data/deals.json` after reading the official page.
- Expense sharing between phones sends new and edited expenses only: a deleted expense is not removed on the other phone.
- Filters: no "typical wait" filter; backup import has no merge mode. Tag filters only match curated and user places (public data has no tags; those are hidden and counted).
- The day starts at 10:00 for everyone (no start or end time setting).
- `react-router` v6 has an `npm audit` advisory; the fix needs v7 (a major upgrade), left for after the course.
- Electron desktop build: only after the web app is stable (proposal 7.3).

## Folder structure

```
data/                 places-template.csv — curated places entered by hand (Tier A source)
docs/                 proposal, project context, weekly steps, demo script, report outline, progress/
public/data/          JSON loaded by the app (places.seoul.json, regions/, sample-trip.json, phrases.json, guide.json, tickets.json, highlights.json)
scripts/              dev scripts (csv-to-json, fetch-public-data, geocode, verify tool, final data check)
src/
  core/               pure algorithms, no React (recommender, optimizer, kmeans, taste, settlement, photos …)
  data/               zod schemas, CSV parsing, loaders, backup and share formats
  config/             mode features, navigation, map, finder options, category colors, emergency numbers
  store/              Zustand stores (settings, places, user places, trips)
  hooks/              small React hooks (copy text, loading state)
  components/         reusable UI blocks (cards, chips, bottom sheet, map, form fields)
  features/           home, plan, planB, explore, places, highlights, seasons, wallet, insights,
                      memories, checklist, communication, exchange, guide, share, settings,
                      onboarding, layout
  i18n/               en.json, ko.json and i18next setup
tests/                Vitest tests mirroring src/, plus tests/metrics (success indicators)
.github/workflows/    GitHub Pages deploy
```

## Tech stack

Vite · React · TypeScript (strict) · Tailwind CSS · Zustand · React Router (HashRouter) ·
Leaflet + react-leaflet · Recharts · i18next · zod · lz-string · qrcode · idb-keyval · exifr ·
Vitest + Testing Library · vite-plugin-singlefile (portable build).
