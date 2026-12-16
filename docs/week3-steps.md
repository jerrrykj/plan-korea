# Week 3 (2026-12-11 to 12-17) — Finishing, testing, submission

One step = one feature. After each step `npm test`, `npm run build` and `npm run lint` must pass, then commit.
Order follows the proposal priorities (section 3): MUST first, then SHOULD, then COULD.

## Step 13 — Insights (M9, MUST)
- [x] Spending charts by day and by category (Recharts) and per person; optimized vs. manual travel time; Plan B statistics (by reason, acceptance rate); automatic insight sentences (F9.5). Core: `src/core/insights.ts` + tests.

## Step 14 — Visited list + trip sharing (M10, MUST)
- [x] F10.5: every place of the trip with status, date and rating; filter by day.
- [x] F10.3: share a trip by compressed link or QR code; the receiver imports it on their own device.

## Step 15 — Preparation and packing checklist (M7 F7.4, both modes)
- [x] To-do and packing lists by group; add, edit, tick items.

## Step 16 — Communication kit (M8, Visitor only)
- [x] Phrasebook by topic + read aloud (Web Speech API, ko-KR) + "Show to staff" mode.
- [x] Taxi card (hotel name and Korean address, full screen). Emergency: 112, 119, 1330.
      Note for the student: review the 92 phrases in `public/data/phrases.json` (Korean + romanization) before submitting.

## Step 17 — Memories & Trend Board (M12, SHOULD)
- [x] Trends (links only), photos in IndexedDB (resized to 1080 px), EXIF reading to match photos to places and days, album.
      (Not done: reference screenshots for trends, optional in F12.1.)

## Step 18 — Arrival Guide (M7, SHOULD) — sources to be checked by the student
- [x] Items by stage, each with an official source link and a last-checked date.
      Student task: open every link in `public/data/guide.json`, read it, correct the text if needed,
      then add `"lastChecked": "YYYY-MM-DD"` to that item. Items without a date show "not checked yet".

## Step 19 — Packaging
- [ ] GitHub Pages, final README, 5-minute demo video, final report.
  - [x] Code part: GitHub Pages workflow (`.github/workflows/deploy.yml`), single-file build (`npm run build:portable`), `npm run zip:final`, metrics (`npm run metrics`, `npm run coverage`), final README, video script (`docs/demo-script.md`), report outline (`docs/final-report-outline.md`).
  - [x] Pushed, GitHub Pages live at https://jerrrykj.github.io/plan-korea/ (2026-12-16), final report written (`docs/final-report.md`, `.docx`, `.pdf`), `npm run zip:final` built; copies in `submission/`.
  - [ ] Student: record the video (`docs/demo-script.md`), upload the report, the zip (or a Drive link .txt if too large) and the video on Cyber Campus. Checklist: `docs/vi/nop-bai.md`.
