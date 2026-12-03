# Progress Check — 2026-12-03

> Draft written with Claude Code. Edit it in your own words before submitting.

- **Done:** app shell with bottom navigation, Visitor (English) / Local (한국어) modes, every UI string in i18n files.
- **Done:** place data pipeline: CSV template → validated JSON (zod schema, opening-hours parser); 10 curated Seoul places entered.
- **Done:** Explore map (Leaflet + OpenStreetMap) with place list sorted by distance and a detail view (hours, open now, price, Naver Map links).
- **Done:** restaurant finder filters (open now, price, walking time, cuisine, dietary, party size, open late); places with missing data are hidden and counted, not guessed.
- **Done:** trip setup (dates, travelers, hotel on map, budget) and a Home countdown in Korea time; sample trip, backup export/import, reset in Settings.
- **Quality:** 380 automated tests pass (98 % statement coverage of `src/core`); all algorithms are pure functions in `src/core/`.
- **Started early:** Plan B recommender (top 3 open alternatives with a one-line reason) and Auto-plan (k-means day split, route order from the hotel, meal insertion, travel time saved), and 1–5 star ratings that teach the app the group's taste, a group wallet with Settle up, insight charts (spending, travel time, Plan B use), a visited list, trip sharing by QR code or link, a packing/to-do checklist, a Visitor phrasebook with audio, taxi card and emergency numbers, Memories (trend links + photos matched to places by GPS), and an Arrival Guide with official source links.
- **Remaining:** checking guide sources and phrases, public data script, 80–100 places.
- **Difficulties:** entering accurate place data (hours, prices) takes time and still needs checking on Naver Map; handling places with unknown data fairly in filters.

## Screenshots

| File | Screen |
|---|---|
| 01-mode-choice.png | First launch: choose Visitor or Local |
| 02-home.png | Home with the sample trip (countdown / day N) |
| 03-explore-map.png | Explore: map + place list |
| 04-filters.png | Restaurant finder filters |
| 05-place-detail.png | Place detail |
| 06-trip-form.png | Create / edit trip |
| 07-home-local.png | Home in Local mode (한국어) |
