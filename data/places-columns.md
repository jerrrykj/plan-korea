# How to fill in data/places-template.csv

Each row is one place. The `EXAMPLE-001` row is only an example (made-up data); the script skips it. Do not delete the header.
Open the file in Numbers or Google Sheets, fill it in, then **export it again as CSV** over the old file.
For each place: open it on Naver Map, check the information, menu and reviews, then fill in the row (about 5 minutes per place).

| Column | Meaning | Example / how to fill in |
|---|---|---|
| id | Unique code | SC-001 (SC = Sinchon), HD-001 (Hongdae)... |
| nameKo | Korean name (copied from Naver Map) | 연남토마 |
| nameEn | English name or romanization | Yeonnam Toma |
| category | One of: restaurant, cafe, dessert, bar, sight, shopping, activity | restaurant |
| cuisine | Food type (restaurants): korean, bbq, chicken, noodles, seafood, japanese, chinese, asian, western, cafe, dessert, bar | bbq |
| area | Neighborhood | Hongdae / Sinchon / Yeonnam / Seongsu |
| lat, lng | Latitude, longitude. How to get them: Google Maps → right-click the place → click the first line (the numbers) to copy | 37.5559, 126.9368 |
| addressKo | Korean address (from Naver Map) | 서울 마포구 ... |
| priceMin, priceMax | Price per person (KRW), estimated from the menu: cheapest dish / usual order | 9000, 15000 |
| maxGroupSize | Largest party one table can seat (estimated from photos or reviews) | 6 |
| soloFriendly | Comfortable to eat alone (혼밥) | true / false |
| dietary | vegetarian, halal, mild — separate several with ; | mild |
| englishMenu | English menu available | true / false |
| reservable | Reservations possible | true / false |
| hours | Opening hours, including closed days | Mon-Sun 11:00-22:00; Tue closed |
| busyHours | Usually busy hours (0–23), separated by ; | 12;13;19 |
| visitMinutes | Expected time spent (minutes) | restaurant 60, cafe 45, sight 90 |
| tags | quiet, group-friendly, photo-spot, late-night, view... separated by ; | photo-spot;quiet |
| naverUrl | Link to the place on Naver Map (Share button → copy link) | https://naver.me/... |
| sourceUrl | Link to the source of the information (article, Michelin Guide, Visit Seoul...) | https://... |
| noteEn, noteKo | **A note written in your own words** (what to order, tips, queues). Never copy reviews. | Order the set menu... |
| verifiedAt | Date you checked the place on Naver Map | 2026-11-27 |

Notes:
- If unsure, leave the cell empty — the app then shows "no info", which is better than a wrong guess.
- Do not use commas (,) inside a cell, because CSV uses commas to separate columns; use semicolons (;) instead.

## Candidate places (data/places-candidates.csv)

- `npm run data:geocode`: gets coordinates from OpenStreetMap Nominatim (1 request per second, cached in `data/geocode-cache.json`
  so nothing is requested twice), converts opening hours to the format above, and appends the rows to `places-template.csv` with an empty `verifiedAt`.
  Price, party size, tags and Korean address stay empty — fill them in while checking each place on Naver Map.
- `npm run data:build -- --include-unverified`: also loads unverified places into the app for testing (an empty Korean name shows the English name;
  empty hours show "hours unknown"). **Testing only.**
- `npm run data:build`: the submission build — only rows with `verifiedAt`. `npm run zip:final` stops if the JSON still contains unverified places.

## Checking tool (npm run data:verify)

`npm run data:verify` opens a checklist at http://localhost:5180 that saves straight into this CSV
(a backup is written to `data/places-template.backup.csv` on start). Places of the sample trip come first,
then places without coordinates. Each place has buttons for Naver Map, Google Maps (to copy coordinates),
the current pin and the source. "Save + mark verified today" only works when the row passes the same checks
as `npm run data:build`. Do not edit the CSV in another app while the tool is running.
