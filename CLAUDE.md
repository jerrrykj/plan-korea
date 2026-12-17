# CLAUDE.md — Plan Korea

This file is read automatically by Claude Code at the start of every session.
It carries over the decisions made while planning this project in a claude.ai chat.

## Who I am working with
- Student: PHAN CONG DUNG (20252256), Sogang University, course "Data & AI", individual final project.
- The student does NOT know how to code. Explain what you do in simple Vietnamese, keep code comments in English.
- Always reply to the student in **Vietnamese**.
- Machine: MacBook Pro (Apple Silicon, M5).

## Project in one sentence
**Plan Korea** is a bilingual (English / 한국어) web app that keeps a Korea trip on track when plans break:
context-aware "Plan B" alternatives, an itinerary optimizer from the hotel, a restaurant finder with filters,
group cost splitting, and per-place memories (trend references + photos).

The full specification is in `docs/proposal.txt` (submitted 2026-11-26). Treat it as the source of truth.
If a request conflicts with it, point that out before coding.

## Deadlines (all 23:59 KST, Cyber Campus)
- 2026-12-03: Progress Check — one `.zip` (or `.txt` with a public Google Drive link) with code, screenshots, notes.
- 2026-12-17: Final — (1) `.zip` of full source + README, (2) 5-minute demo video, (3) final report.

## Key decisions (already agreed — do not reopen without asking)
- UI = **Home + 4 main features** (bottom nav): Home · Plan · Explore · Wallet · Memories. Settings via gear icon on Home.
- **Two modes**: Visitor (English UI) and Local (Korean UI), chosen at first launch, switchable in Settings.
  Visitor-only: Arrival Guide, Deals, Phrasebook with audio (Web Speech API, ko-KR), Emergency, Taxi card.
  Controlled by one config file `src/config/modeFeatures.ts`.
- **Data tiers**: A = 80–100 curated Seoul places (full attributes, entered by the student),
  B = nationwide public data from Korea Tourism Organization open API (downloaded once by a dev script, split per province),
  C = places added/imported by the user ("place packs").
- **No** Naver review scraping, **no** downloading/embedding other creators' videos (trend references are links only).
- Video export was removed from scope in the proposal, then added back on 2026-12-15 at the student's request (memories slideshow + MP4/WebM export, all on the device). Mention this change in the final report.
- No backend, no paid API keys, no GPU, no model training. Everything runs in the browser.

## Tech stack
Vite + React + TypeScript (strict) · Tailwind CSS · Zustand (+ persist to localStorage) · React Router (HashRouter) ·
Leaflet + react-leaflet + OpenStreetMap tiles · Recharts · i18next/react-i18next · zod · Vitest + Testing Library ·
IndexedDB (idb-keyval or Dexie) for photos · exifr for EXIF.
Same family as the professor's sample "Focus Sprint Coach" (Vite, React, TS, Tailwind, Zustand, Recharts, Vitest).

## Engineering rules (from the professor + proposal section 7.3)
1. Build order: layout → styling → logic → tests and edge cases. Web first; Electron only after the web app is stable.
2. Object-oriented / "Lego blocks": all algorithms are pure functions in `src/core/` (no React imports).
   UI components contain no business logic. No copy-paste duplication.
3. One responsibility per file, target ≤ 300 lines per file.
4. No hard-coded UI strings: every visible string goes through i18n keys in BOTH `en.json` and `ko.json`.
5. Every `src/core` function gets unit tests. `npm test` and `npm run build` must pass before each commit.
6. Work on **one feature per request**. After it works, tell the student exactly how to check it in the browser,
   then suggest the git commit command. Never make large unrequested changes.
7. Never put API keys in the repo (`.env` is git-ignored).

## Current status
- [x] Proposal submitted (`docs/proposal.txt`)
- Full history of requirements, professor guidance and decisions: `docs/vi/project-context.md` (Vietnamese; `docs/vi/` holds the student's Vietnamese working notes and is excluded from submission zips via `.gitattributes`)
- [ ] Week 1 steps in `docs/week1-steps.md` — Steps 1–7 done (scaffold, app shell + modes + i18n, place schema + CSV pipeline, Explore map + place detail, restaurant finder filters, trip setup + home, sample data + settings data tools); Step 8: README + notes draft + zip script done, student still needs screenshots, commit, zip, submit (tonight)
- [ ] Week 2 steps in `docs/week2-steps.md` — Steps 9–12 done, F4.7 manual reorder + fixed times added 2026-12-16 (Plan B recommender; itinerary optimizer + Plan day view + Plan B on stops; ratings + taste learning; group wallet + settle up); week 2 feature steps finished; student still needs to grow seed data to 80–100 places
- [ ] Week 3 steps in `docs/week3-steps.md` — Steps 13–16 done (insights charts; visited list + share trip by QR/link; packing/to-do checklist; phrasebook + taxi card + emergency; Memories trend board + photos; Arrival Guide — sources still to be checked by the student); Step 19 code part done (Pages workflow, portable single-file build, zip:final, metrics, final README, demo script, report outline) — student still needs to push, enable Pages, record the video, write the report
- [x] Extra (after Step 19): Lighthouse fixes; expense sharing between phones (Join trip / I am / Send my expenses / merge in `src/core/mergeExpenses.ts`)
- [x] Extra: local place checking tool (`npm run data:verify`), draft Korean addresses (`npm run data:prefill-addresses`), UI redesign (tokens in `src/index.css`: jade accent, warm ink, Pretendard), All places list (`#/explore/places`, `src/core/placeDirectory.ts`)
- [x] Tier B public data: `npm run data:public` (`scripts/fetch-public-data.ts`, key in git-ignored `.env`) downloaded 48,759 places (snapshot 2026-12-16, new key; English API all categories + Korean API restaurants 39, tourist spots 12, culture 14, leisure 28, shopping 38; ids KT-/KK-) into 16 files in `public/data/regions/` (the API merges Gwangju + Jeonnam, code 12; Sejong is 36110). Queries both lDongRegnCd and the old areaCode. 10 destinations (`src/config/destinations.ts`: Seoul, Busan, Jeju, Incheon, Gyeongju, Gangneung, Sokcho, Daegu, Jeonju, Yeosu) with a city picker in Explore and an "Available in …" line on Home; start city from the trip's city name, then hotel; curated places only in Seoul and draws public markers only when zoomed in (≥14, max 400 nearest the view center).
- [x] Extra (2026-12-15): tickets + season guide (`public/data/tickets.json`, `src/core/tickets.ts`, place detail Ticket section, `#/explore/seasons`, Home season card). C done 2026-12-15 (hotel address → Nominatim pin, Kakao/Google route links per stop). F done 2026-12-15 (`#/exchange`, Visitor only, Home tile replaces Deals). B done 2026-12-15 (`#/plan/wishes`, `src/core/wishes.ts`). E done 2026-12-15 (`#/memories/slideshow`, video import, MP4/WebM export: scope change vs the proposal, the student must mention it in the report). D done 2026-12-15 (`#/explore/famous`, `public/data/highlights.json`: MICHELIN 2026 from guide.michelin.com only, Busan Bib list page was 404 so no Busan Bib entries; crowded-place tips in `src/core/highlights.ts`). All extras A–F done; list in `docs/vi/tinh-nang.md`
- [x] UI redesign 2026-12-16 "Obangsaek glass" (Impeccable + Emil Kowalski motion + Taste skill): frosted glass over the five Korean colours, coloured buttons, page/list motion, phone first with a left rail on desktop. Design system in `DESIGN.md`; working files in `.impeccable/` (not committed)
- [x] Light/dark theme 2026-12-16: Settings → Appearance (Automatic by the clock 6:00/18:00, Light, Dark), `src/core/theme.ts`, night sky with stars; landmark backdrop redrawn as architectural pen drawings (one place per tab). See DESIGN.md "Light and dark". 2026-12-17: backdrop redrawn again as clean hand-drawn outlines in the five app colours with soft glows (Namsan, Gwanghwamun, Dol hareubang, Cheomseongdae, Bulguksa; `src/components/landmarks/`); Apps to have grew to 17 apps in 7 groups, each group with a Commons photo (`src/config/appGroupPhotos.ts`, `src/assets/apps/`); season cards show a Wikipedia photo (`src/features/seasons/TicketPhoto.tsx`, ticket lat/lng in `public/data/tickets.json`)
- [x] 2026-12-16: planner fixes (pace = max stops per day; meals fall back to public restaurants, food markets count as meals; days end by 21:00 via move/swap in `src/core/balanceDays.ts`, else a warning). F2.3 custom places (Tier C): `#/explore/add`, `src/core/customPlace.ts`, `src/store/customPlacesStore.ts` (localStorage `plan-korea-custom-places`, ids US-001). F2.13 place packs on the same page: `src/data/placePack.ts` (file format, same checks as backup), `src/core/placePack.ts` (city, merge without duplicates). Later: F2.4 open-at-time + tag filters, F2.8 sorts (`src/core/finderSort.ts`), F9.4 visited map (Plan tab), F9.6 memories numbers (`src/core/memoryStats.ts`, Memories tab). M13 Deals done too (`#/deals`, Home card, `public/data/deals.json` with 3 deals read on official pages 2026-12-16; `src/core/deals.ts`). Every module of the proposal is built. Evening 2026-12-16: translator on Phrases (`src/core/translate.ts`), more emergency numbers, 16-step Arrival guide linked to checklist, checklist calendar + .ics (`src/core/calendar.ts`), typed finder request + Filters panel (`src/core/finderQuery.ts`), stop notes (`src/core/stopNotes.ts`), Wikipedia place photos (`src/core/placePhoto.ts`), rotating backdrop (`src/core/backdrop.ts`), weather per stop + rain warning (`src/core/weather.ts`, Open-Meteo), city photo on the Home hero, Apps to have page (`src/config/usefulApps.ts`, `#/apps`, icons in `public/icons/apps`), place tips shared by link/QR (`src/core/tips.ts`, `src/data/tipShare.ts`, `#/explore/tips`, `#/tips`)
- [x] 2026-12-16 late: Home day cards (swipe Day 1…N, photo follows the day), app logo (`src/components/AppLogo.tsx`, `public/favicon.svg`), Plan B fills short lists with public places marked "hours unknown". Final report written: `docs/final-report.md` + `.docx` + `.pdf` (built from the .md by scratch scripts), 18 screenshots in `docs/screenshots/`, 2-minute script added to `docs/demo-script.md`
- [x] 2026-12-16 night: logo (purple 3D bolt), Add to Home Screen, GitHub Pages live (https://jerrrykj.github.io/plan-korea/), desktop layout A (two columns via `src/components/TwoColumn.tsx`), first screen = full-screen slideshow of 8 places + mini map route (`src/features/onboarding/`). Full feature list for the student: `docs/vi/chuc-nang-hien-tai.md`
- [x] 2026-12-17: visit guide per place (Guide button on stops + place detail): `public/data/visit-guides.json` (18 demo places, tips written for the app, not checked on site), `src/core/visitGuide.ts` (eat nearby, TikTok search link only), user edits in `src/store/visitGuidesStore.ts` (localStorage `plan-korea-visit-guides`). Backdrop drawing softened (34%, 1.5px blur). Map no longer crashes on a new trip with only a hotel. Demo trip plan: `docs/vi/chuyen-di-demo.md`
- [x] 2026-12-17: promo video `video/plan-korea-promo.mp4` (3:45, 16:9; tools in `video/`, not committed: capture, render, Studio; voice from ElevenLabs, captions timed with whisper.cpp, music synthesized in `video/plan-korea-promo/music.js`; weather scene uses a sample forecast). README + final report (md/docx/pdf, PDF now exported with Microsoft Word) updated with the visit guide and Appendix C. Student still needs to upload the video and put the link in Appendix C
- [ ] Seed data: `data/places-template.csv` has 10 hand-entered + 90 sourced candidates (12 not found or closed were removed 2026-12-15; empty fields filled from web lookups, see `docs/vi/place-lookup-review.md`) (`npm run data:geocode` from `data/places-candidates.csv`, Nominatim + cache); none verified yet. Decision 2026-12-16 (student): submit them as draft data, labelled "Not checked" in the app and in README/report; `zip:final` builds with `--include-unverified` and `data:check-final` only reports. Never fill `verifiedAt` without a real check

When the student says "continue", read `docs/week1-steps.md`, `docs/week2-steps.md`, then `docs/week3-steps.md`, find the first unchecked step, and do only that step.
After finishing a step, update the checkbox in the matching steps file and the status list above.
