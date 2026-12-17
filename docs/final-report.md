# Plan Korea: A Context-Aware Travel Companion for Korea

**Final Report** · Data & AI, Individual Final Project · Sogang University
**Author:** PHAN CONG DUNG (20252256) · **Date:** 2026-12-17
**Source code:** `plan-korea-final.zip` (this submission) · **Live demo:** https://jerrrykj.github.io/plan-korea/

> This project was built with Claude Code (an AI coding agent), as the proposal planned. I wrote the requirements, chose the features and the design, entered and checked data, and tested the app in the browser. The agent wrote most of the code under the rules in Section 6.

---

## 1. Introduction

Trips break on the ground. A restaurant is full, a museum is closed on Monday, the queue is an hour long, or the group simply does not like the place. The traveller then has to search again under time pressure, in a language they may not read, with a map app (Naver Map, Kakao Map) that does not know their plan, budget or group.

**Plan Korea** is a bilingual web app (English / 한국어) that sits between the trip plan and the map apps. It knows the itinerary, the hotel, the budget and the group's taste, and it decides what to do next:

- **Plan B:** when a place does not work, it suggests three similar places nearby that are open, with a one-line reason for each.
- **Itinerary optimizer:** it splits the chosen places into days and orders each day from the hotel, adds lunch and dinner, and keeps days ending by 21:00.
- **Restaurant finder:** honest filters (open now, price, walking time, party size, dietary needs). Places with missing data are hidden and counted, never guessed.
- **Group wallet:** shared expenses and "Settle up" with the fewest transfers.
- **Memories:** photos matched to places by GPS, trend links and a slideshow video.

Everything runs in the browser. There is no server, no paid API key and no model training. The app has two modes: **Visitor** (English UI, with extra help for foreigners such as an Arrival Guide, phrasebook with audio, taxi card and emergency numbers) and **Local** (Korean UI).

## 2. Requirements and scope

The proposal (submitted 2026-11-26) listed 13 modules with MUST / SHOULD / COULD priorities. **All 13 are built.**

| Module | Priority | Status |
|---|---|---|
| M1 Trip setup | MUST | Done: dates, travellers, hotel on a map (or found from its address), daily budget, home currency, "Day N of M" in Korea time |
| M2 Places, map, restaurant finder | MUST | Done: three data tiers (Section 3), map, place detail, filters, typed requests ("quiet cafe for 4 at 9pm under 15000"), sorts, user places and place packs |
| M3 Plan B recommender | MUST | Done: 5 reasons → top 3 open places nearby with explanations |
| M4 Itinerary optimizer | MUST | Done: k-means day split, exact / 2-opt ordering, meals, day balancing, manual reorder and fixed times, weather per stop with rain warning, notes per stop |
| M5 Ratings and taste | SHOULD | Done: 1–5 stars build a taste profile used by Plan B and meals |
| M6 Group wallet | MUST | Done: equal / custom split, settle up, budget warnings, sharing expenses between phones without a server |
| M7 Prep and Arrival Guide | SHOULD | Done: checklist, trip calendar + `.ics`, 16-step Arrival Guide with official sources |
| M8 Communication kit | SHOULD | Done: translator, 92 phrases with Korean audio, taxi card, emergency numbers |
| M9 Insights | MUST | Done: charts of spending, travel time, Plan B use, visited map, memories in numbers |
| M10 Data management + visited | MUST | Done: sample trip, backup / import, share a trip by QR code or link |
| M11 Internationalization | MUST | Done: every visible string in `en.json` and `ko.json` |
| M12 Memories and trend board | SHOULD | Done: photo import with EXIF GPS and time matching, trend links (links only) |
| M13 Deals for visitors | COULD | Done: 3 deals, each read on its official page |

**Changes from the proposal**

- **Scope change: video export.** The proposal listed video export as out of scope. On 2026-12-15 I asked for it back: Memories now has a slideshow (one photo or clip per visited place, in itinerary order) that can be saved as an MP4/WebM file. It is recorded on the device with the browser's MediaRecorder; nothing is uploaded.
- **Extras beyond the proposal:** tickets and season guide for 28 popular places, hotel address search and Kakao / Google route links per stop, money exchange calculator, "Plan from my wishes" (choose interests, the app picks places), a visit guide per place (what to see and eat nearby; tips written for the app, not checked on site), Famous & MICHELIN list with crowd tips, weather per stop, Wikipedia place photos, "Apps to have" page, place tips shared by link or QR code, swipeable day cards on Home, a full-screen slideshow of eight places on the first screen with a small map of Korea whose route travels to each place in turn, an app logo, "Add to Home Screen", and a full redesign ("Obangsaek glass", light and dark theme).
- **Public data reach.** The proposal planned Seoul first. The final app covers 10 destinations (Seoul, Busan, Jeju, Incheon, Gyeongju, Gangneung, Sokcho, Daegu, Jeonju, Yeosu) with 48,759 public places.

## 3. Data

The app uses three tiers of place data, as planned.

**Tier A: curated Seoul places (99 places).** Entered in `data/places-template.csv` with full attributes: name (EN/KO), category, coordinates, opening hours per weekday, price per person, group size, tags, dietary options and a source link. A build script (`scripts/csv-to-json.ts`) validates every row with a zod schema and an opening-hours parser before writing `public/data/places.seoul.json`. Coordinates came from OpenStreetMap Nominatim (cached). A local checking tool (`npm run data:verify`) shows each place next to its Naver Map page so it can be confirmed one by one.
*Honest status:* 2 places are checked; the other 97 are **draft data** from web lookups and are labelled "Not checked" in the app.

**Tier B: public data (48,759 places).** Downloaded once from the Korea Tourism Organization open API (data.go.kr, English and Korean services) by `scripts/fetch-public-data.ts` and split into 16 region files (snapshot 2026-12-16). It covers sights, culture, leisure, shopping and restaurants across Korea. The API key stays in a git-ignored `.env` file. These places have no opening hours or prices, so the app marks them "hours unknown" wherever that matters.

**Tier C: user places.** The user can add a place by tapping the map or typing coordinates, and share a city's places with friends as a "place pack" JSON file. Duplicates (same name within 100 m) are skipped on import.

**First-screen slideshow.** The coastline of the small map comes from Natural Earth (public domain); the route is drawn leg by leg (`smoothSegments` in `src/core/mapProjection.ts`). The eight photos are Wikimedia Commons files (1920 px for desktop, 1080 px for phones), credited with author and licence under "Photos: Wikimedia Commons" on the screen.

**Other data files** (all with sources and check dates): sample trip, phrases, Arrival Guide, tickets and seasons, MICHELIN Guide Seoul 2026 entries, deals, emergency numbers, useful apps.

**Ethics.** No Naver review scraping (Naver offers no review API and scraping breaks its terms); the app links to the Naver Map page instead. Trend videos are stored as links only, never downloaded. Photos and videos stay on the device (IndexedDB). Every fact in the guide, deals and emergency data was read on an official page, and its date is shown.

## 4. System design

```
Input ──► Processing ──► Storage ──► Visualization ──► Feedback
trip, places,   src/core/        localStorage,    map, timeline,     ratings change
ratings,        (pure functions) IndexedDB,       Plan B cards,      the taste profile,
expenses,                        backup file,     charts, wallet,    which changes the
photos                           share links      album              next Plan B ranking
```

- `src/core/` holds every algorithm as a pure TypeScript function with no React import (55 files). Each has unit tests.
- `src/data/` holds zod schemas, loaders and the file formats (backup, share link, place pack, tips).
- `src/store/` holds Zustand stores saved to `localStorage`.
- `src/features/` has one folder per screen; components only display data and call `src/core`.
- `src/config/modeFeatures.ts` decides which modules each mode shows.

Sharing works without a server: a trip, a set of expenses or a set of tips is compressed (lz-string) into a link or QR code, and the receiving phone validates it with zod before merging.

## 5. Algorithms (the AI part)

**Plan B recommender** (`src/core/recommender.ts`). Each place becomes a feature vector (category, cuisine, price level, tags, dietary options). Candidates must be of a compatible category, within 800 m (widened to 1.5 km when fewer than 3 fit) and open for at least 45 more minutes at the walking-arrival time. Score:

`score = 0.45·cosine(candidate, original) + 0.2·taste − 0.2·(distance / radius) − 0.1·overBudget + 0.05·reasonBonus`

The reason bonus depends on why the plan broke: "too expensive" favours cheaper places, "long queue" and "full" favour places not busy at that hour, "not my taste" favours a *different* style. Each card explains itself, e.g. "91% similar · 5 min walk · cheaper · open until 22:00". Since most public places have no hours, the final version fills a short list with nearby public places of the same kind, ranked last and labelled "hours unknown, check before going", so the user never gets an empty answer in a busy area.

**Itinerary optimizer** (`kmeans.ts`, `route.ts`, `optimizer.ts`, `meals.ts`, `balanceDays.ts`).
1. *Day split:* k-means on coordinates with k = number of days and a cap per day (the chosen pace).
2. *Day order:* starting and ending at the hotel; exact permutation search up to 8 stops, otherwise nearest neighbour + 2-opt. Travel time comes from distance (walking up to 1.5 km, else transit).
3. *Meals:* lunch (11:30–13:30) and dinner (18:00–20:00) are inserted where the window falls, choosing the restaurant by taste, detour and budget.
4. *Balancing:* while a day would end after 21:00, move a stop to a day with room or swap two stops, preferring the cheapest change that fixes the late day.
Locked stops and fixed start times are respected; the rest is ordered around them.

**Wishes planner** (`wishes.ts`). Scores places near the hotel by interest match, fame (ticket or MICHELIN data), season, curated status and distance, then takes turns between the chosen interests and skips near-duplicates.

**Taste learning** (`taste.ts`). Star ratings become weights per category and tag, centred on 3 stars. A new rating changes the next Plan B ranking, which closes the data loop.

**Other algorithms.** Settle up (greedy: biggest debtor pays biggest creditor, integer won), photo matching (EXIF GPS → nearest trip place within 150 m on the same trip day), expense merge between phones (dedupe by id, newer edit wins), place-pack merge, opening-hours parsing with past-midnight hours, weather lookup per stop (Open-Meteo), typed finder request parsing (keyword rules in EN/KO, no AI service).

## 6. Implementation

**Stack:** Vite + React + TypeScript (strict), Tailwind CSS v4, Zustand, React Router (HashRouter), Leaflet + OpenStreetMap, Recharts, i18next, zod, Vitest + Testing Library, IndexedDB, exifr. The same family as the course's sample project.

**Rules followed** (from the professor and proposal §7.3):
- Build order layout → styling → logic → tests, one feature per request.
- Pure algorithms in `src/core`, no business logic in components, no copy-paste.
- No file over 300 lines (checked by a test).
- No hard-coded UI strings: everything goes through `en.json` and `ko.json`.
- `npm test`, lint and build pass before every commit.

**Size:** 286 source files, about 18,500 lines of TypeScript, 82 commits from 2026-12-03 to 2026-12-17.

**Design.** The "Obangsaek glass" design uses frosted glass over the five traditional Korean colours, coloured buttons, short page and list motion that respects "reduce motion", and a hand-drawn outline of a famous Korean place behind each tab (Gwanghwamun, N Seoul Tower, Bulguksa, Cheomseongdae and a Jeju Dol hareubang) with soft colour glows. Settings → Appearance switches light/dark automatically by the clock (dark after 18:00 with a starry sky). The design system is written down in `DESIGN.md`. The app is phone-first. On desktop the tabs become a left rail and the main tabs use two columns (for example the day's stops on the left and a map that stays in view on the right), built from one `TwoColumn` component so the phone order never changes.

**Deployment.** A GitHub Actions workflow runs lint, tests and build on every push and publishes to GitHub Pages. A portable build packs the whole app into one `index.html` that opens from `file://` with no install.

## 7. Testing and evaluation

- **Tests:** 94 test files, 622 tests, all passing (`npm test`).
- **Coverage of `src/core`:** 98.2 % statements, 92.7 % branches, 99.4 % lines (`npm run coverage`).
- **Success indicators** from proposal §9, measured on 2026-12-16 with `npm run metrics`:

| Indicator | Target | Measured | Result |
|---|---|---|---|
| Plan B speed | < 300 ms | 0.3 ms with 500 places | Met |
| Plan B gives 3 candidates | ≥ 90 % of triggers | 94 % (162 of 172) | Met (with draft seed data) |
| Optimizer speed, 8 stops | < 1 s | 16 ms (exact search) | Met |
| Optimizer travel saved vs. random order | ≥ 15 % | 4 % | Not met |
| Finder speed | < 100 ms | 0.3 ms with 100 places | Met |
| Files over 300 lines | 0 | 0 | Met |
| Lighthouse mobile | ≥ 90 | Accessibility 100, SEO 100, Best Practices 96–100; Performance 99–100 on most pages, 83–88 on map pages | Partly met |

**Why the optimizer indicator is not met.** The sample trip has only 2–3 stops per day, so there are few possible orders and a random order is rarely bad; there is little to save. On longer days the exact search and 2-opt matter more, but I did not have time to build a larger benchmark set. The Lighthouse gap on map pages comes from loading OpenStreetMap tiles under Lighthouse's simulated slow 4G.

**Manual testing.** Every feature was checked in the browser at phone size after it was built (screenshots in `docs/screenshots/`). Examples: the sample trip shows real weather and a rain warning; tips shared by QR code arrive on a second browser; Plan B at a Gangnam café now returns three cafés within 1–9 minutes' walk.

## 8. Limitations and future work

- **Curated data is draft.** 97 of the 99 Seoul places are not yet checked on Naver Map; hours and prices may be out of date, and Plan B and the optimizer depend on them. The app says so ("Not checked"). Checking them with `npm run data:verify` is the first job of future work.
- **Public data has no hours or prices**, so Plan B and the meal planner can only label those places "hours unknown".
- **No user study.** The planned hallway test with 5 people was not done in time.
- Expense sharing between phones does not carry deletions; backup import has no merge mode; every day starts at 10:00.
- Possible next steps: an Electron desktop build, a larger optimizer benchmark, live exchange rates if a free source appears.

## 9. Conclusion

Plan Korea does what the proposal promised: it keeps a Korea trip going when a plan breaks, with every algorithm running in the browser and every visible word in two languages. The most useful lesson was about **data, not code**: the algorithms were quick to build and test, but their answers are only as good as the opening hours and prices behind them, and collecting and checking those took far longer than expected. Being honest about missing data (hiding and counting places instead of guessing, labelling draft data) turned out to be a design feature in itself. I also learned how to work with an AI coding agent: write clear rules first (pure functions, tests, i18n, file size), ask for one feature at a time, and check every result in the browser myself.

---

## Appendix A. How to run

1. Unzip `plan-korea-final.zip`, open `plan-korea/app/index.html` in Chrome (works offline; map tiles need internet).
2. Choose **Visitor** (English) or **Local** (한국어), then gear icon → **Load sample trip**.
3. From source: `npm install`, then `npm run dev` (http://localhost:5173), `npm test`, `npm run build`.
4. **On a phone:** open https://jerrrykj.github.io/plan-korea/ or scan the QR code below with the camera. To use it like an app: in Safari tap Share → **Add to Home Screen** (iPhone), or in Chrome tap ⋮ → **Install app** (Android). It then opens full screen with the Plan Korea icon. (`localhost` addresses only work on the computer that runs the dev server.)

![QR code to open Plan Korea](screenshots/qr-live-link.png)

## Appendix B. Screenshots

All in `docs/screenshots/` (phone size 390 × 844): Home with day cards (01), Plan day view (02), Plan B (03), Explore map (04), all places (05), Famous & MICHELIN (06), Wallet (07, 08), Memories (09), translator (10), Arrival Guide (11), checklist and calendar (12), Apps to have (13), wishes planner (14), Settings (15), money exchange (16), dark theme (17), Local mode in Korean (18), desktop Home and Plan (19, 20).

## Appendix C. Demo video

A 3:45 promo video (1920 × 1080, English voice and captions) walks through one demo trip: four friends, four days in Seoul, Busan and Jeju in April 2027. Every screen in it is a screenshot of the real app, taken automatically with the demo trip loaded. Two notes: the trip is months ahead, so the weather scene uses a sample forecast to show the rain warning; and the background music was made in code (no licensed track).

Script of the live demo: `docs/demo-script.md`. Video link: https://drive.google.com/file/d/1BPgOtyOHw3kTjPbhsk8oHnCn1tecccE7/view?usp=sharing
