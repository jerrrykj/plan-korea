# Progress Check — 2026-12-03

**Live demo (no install): https://jerrrykj.github.io/plan-korea/** — open in any browser on a computer or phone, choose Visitor, then gear icon → Load sample trip.

> Written with the help of Claude Code (AI coding agent), reviewed by the student.

- **Done:** app shell with bottom navigation, Visitor (English) / Local (한국어) modes, every UI string in i18n files.
- **Done:** place data pipeline: CSV template → validated JSON (zod schema, opening-hours parser); 102 sourced candidate places added (Hongdae-Hapjeong-Yeonnam-Mangwon and Seongsu; each row links to its source; still being verified on Naver Map before the final submission).
- **Done:** Explore map (Leaflet + OpenStreetMap) with place list sorted by distance and a detail view (hours, open now, price, Naver Map links).
- **Done:** restaurant finder filters (open now, price, walking time, cuisine, dietary, party size, open late); places with missing data are hidden and counted, not guessed.
- **Done:** trip setup (dates, travelers, hotel on map, budget) and a Home countdown in Korea time; sample trip, backup export/import, reset in Settings.
- **Quality:** 380 automated tests pass (98 % statement coverage of `src/core`); all algorithms are pure functions in `src/core/`.
- **Started early:** Plan B recommender (top 3 open alternatives with a one-line reason) and Auto-plan (k-means day split, route order from the hotel, meal insertion, travel time saved), and 1–5 star ratings that teach the app the group's taste, a group wallet with Settle up, insight charts (spending, travel time, Plan B use), a visited list, trip sharing by QR code or link, a packing/to-do checklist, a Visitor phrasebook with audio, taxi card and emergency numbers, Memories (trend links + photos matched to places by GPS), and an Arrival Guide with official source links.
- **Remaining:** verify the 102 candidate places on Naver Map (hours, price per person, group size); move the sample trip to Hongdae and Seongsu, where the data is dense; check guide sources and phrases; public data script; user test with 5 people; demo video and final report.
- **Difficulties:** entering accurate place data (hours, prices) takes time and still needs checking on Naver Map; handling places with unknown data fairly in filters.

## Screenshots

Taken from the single-file build (`app/index.html` in this zip) at phone size (390 x 844).
The map background is grey in these shots because the capture machine was offline; map tiles load normally with internet.

| File | Screen |
|---|---|
| 01-mode-choice.png | First launch: choose Visitor (English) or Local (한국어) |
| 02-home.png | Home with the sample trip: "Day 2 of 4", next stop, quick actions |
| 03-plan.png | Plan: trip card, Auto-plan, day tabs and route map |
| 04-planb-reasons.png | Plan B: choose what went wrong (full, long queue, closed, taste, price) |
| 05-taste-and-insights.png | Learned taste profile and travel time per day (best order vs your order) |
| 06-explore.png | Explore: 102 places on the map, finder bar |
| 07-finder-6-people.png | Restaurant finder with party size 6 |
| 08-wallet.png | Wallet: budget used today and for the trip |
| 08b-wallet-settle-up.png | Balances and Settle up with the fewest transfers |
| 09-memories.png | Memories: places with photo counts, photo import |

## How to run this submission

- **Online:** https://jerrrykj.github.io/plan-korea/
- **Offline, no install:** open `app/index.html` with Google Chrome (right-click → Open With → Google Chrome), choose Visitor, then gear icon → Load sample trip.
- **From source:** `npm install`, then `npm run dev` and open http://localhost:5173. Tests: `npm test`.
