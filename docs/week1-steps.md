# Plan Korea — Week 1 (until the Progress Check on 2026-12-03)

How this file is used: steps are done in order. For each step: paste the prompt into Claude Code → follow "Check" → run the commit command.
If a step still fails after three fixes: run `git checkout .` to discard the changes and ask Claude Code to redo the step another way.
Tip: typing **"continue"** makes Claude Code read this file and do the first unchecked step.

---

## Step 0 — Setup (done by the student, without Claude Code)
- [x] Install Homebrew, Node.js and Git (in Terminal, one line at a time):
  ```
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  brew install node git gh
  ```
- [x] Install Claude Code: `curl -fsSL https://claude.ai/install.sh | bash` (requires a paid Claude plan).
- [x] Create a GitHub account and log in from Terminal: `gh auth login` (GitHub.com → HTTPS → Login with a web browser).
- [x] Unzip this `plan-korea` folder into `~/Projects/plan-korea`.
- [x] In Terminal:
  ```
  cd ~/Projects/plan-korea
  git init
  claude
  ```
- **Check:** Claude Code opens in Terminal and summarizes the project correctly from CLAUDE.md.

---

## Step 1 — Project scaffold
- [x] Prompt:
  > Read CLAUDE.md and docs/proposal.txt section 7. Scaffold a Vite + React + TypeScript (strict) project in this folder, keeping CLAUDE.md, docs/ and data/. Install Tailwind CSS, Zustand, React Router (HashRouter), i18next + react-i18next, zod, Vitest + Testing Library and ESLint. Create the folder structure of section 7.2 (src/core, src/data, src/store, src/components, src/features, src/i18n, src/config, tests). Add one sample test and a .gitignore (node_modules, dist, .env). No UI yet. Then run npm test and npm run build and tell me how to open the site.
- **Check:** `npm run dev` opens http://localhost:5173; `npm test` passes.
- **Commit:** `git add . && git commit -m "Step 1: project scaffold"`, then `gh repo create plan-korea --public --source=. --push`

## Step 2 — App shell: Home + 4 tabs, two modes, two languages
- [x] Prompt:
  > Build the app shell from proposal section 6.1: a bottom navigation bar with 5 items (Home, Plan, Explore, Wallet, Memories), each tab a placeholder page with a title. On first launch show a mode choice: Visitor (English) or Local (Korean). Save the mode in a Zustand store persisted to localStorage. Create src/config/modeFeatures.ts listing which modules each mode shows (section 3 table). All visible text goes through i18n en.json/ko.json. Mobile-first, light, card-based UI. Add tests for modeFeatures.
- **Check:** after choosing a mode, all 5 tabs work; switching the mode in Settings switches the language; the choice survives a reload; the layout works at phone width.
- **Commit:** `git add . && git commit -m "Step 2: app shell, modes, i18n" && git push`

## Step 3 — Place data (schema + CSV to JSON)
- [x] First: enter at least **10 real places** in `data/places-template.csv` (see `data/places-columns.md`).
- [x] Prompt:
  > Following proposal sections 4.1 and 5.3: create a zod Place schema (including the restaurant fields) in src/data/. Write scripts/csv-to-json.ts that reads data/places-template.csv, validates every row (report which row is wrong and why), skips EXAMPLE rows and writes public/data/places.seoul.json. Add npm run data:build. Add tests: the JSON is valid and coordinates lie inside South Korea.
- **Check:** `npm run data:build` reports the number of valid places; fix the CSV if a row is reported.
- **Commit:** `git add . && git commit -m "Step 3: place schema and CSV pipeline" && git push`

## Step 4 — Explore: map and place detail
- [x] Prompt:
  > Build the Explore tab from proposal M2 (F2.1, F2.5, F2.6, F2.9) and section 6.2: full-screen Leaflet + OpenStreetMap map with markers for the places in public/data/places.seoul.json (colored by category); a bottom sheet listing places by distance; tapping a marker or card opens the detail: Korean + English name, category, price per person, opening hours, note, "Open in Naver Map", "Copy Korean name", "Read reviews on Naver". Put haversine distance in src/core/geo.ts with tests.
- **Check:** the Seoul map shows markers; tapping one opens its detail; the Naver Map button opens the right place.
- **Commit:** `git add . && git commit -m "Step 4: explore map and place detail" && git push`

## Step 5 — Restaurant finder filters
- [x] Prompt:
  > Build the Restaurant Finder from proposal F2.7, F2.8, F2.12: a party-size stepper (1–8) and a price-per-person slider at the top; filter chips below (cuisine, open now, distance, dietary, English menu, reservable). All filtering and sorting logic in src/core/filters.ts and src/core/hours.ts (isOpenAt, including places open past midnight) as pure functions. Show total price = price x party size. Places without a price are hidden while the price filter is active, with a note "N places hidden: no price info". Write full tests including the edge cases in section 8.1.
- **Check:** with 6 people only places that seat 6 remain; moving the price slider updates the list at once; `npm test` passes.
- **Commit:** `git add . && git commit -m "Step 5: restaurant finder filters" && git push`

## Step 6 — Trip setup + Home
- [x] Prompt:
  > Build M1 Trip Setup (F1.1–F1.3) in the Plan tab: a trip form (name, city, start/end dates, traveler names, hotel picked on the map, daily budget per person in KRW) with the input checks of section 8.1, saved in a persisted store. Home from section 6.2: header, countdown or "Day X of N" card, next-stop card (empty until there is an itinerary), quick-action grid that differs by mode. With no trip, show only "Create a trip" and "Load Sample Data".
- **Check:** after creating a trip, Home shows the correct countdown; it survives a reload; Local mode shows different quick actions.
- **Commit:** `git add . && git commit -m "Step 6: trip setup and home" && git push`

## Step 7 — Sample data + Settings
- [x] Prompt:
  > Build the basic M10 in Settings: Load Sample Data (public/data/sample-trip.json: a 4-day Seoul trip for 4 people using places from places.seoul.json), Export JSON, Import JSON (validated with zod, readable errors), Reset with confirmation. Ask before overwriting existing data.
- **Check:** Reset → Load Sample Data → Home shows the sample trip; Export then Import works.
- **Commit:** `git add . && git commit -m "Step 7: sample data and settings" && git push`

## Step 8 — Progress Check package (due 2026-12-03 23:59)
- [x] Prompt:
  > Write a draft README.md: what Plan Korea is, how to run it (npm install, npm run dev, npm test), what works so far and the plan for weeks 2–3, the folder structure and data sources. Create docs/progress/ and tell me which screens to capture. Then create progress-check.zip with git archive (no node_modules).
- [x] Screenshots of the main screens saved in docs/progress/.
- [x] Progress notes in docs/progress/notes.md (done, remaining, difficulties).
- [ ] Submit the zip on Cyber Campus (or a .txt with a public Google Drive link if the zip is too large).
- **Commit:** `git add . && git commit -m "Progress check" && git tag v0.1-progress && git push --tags`

---

## In parallel during the week: place data
- Target: 30–40 places by the end of week 1 and 80–100 by the end of week 2.
- After each batch: run `npm run data:build`, then commit.
