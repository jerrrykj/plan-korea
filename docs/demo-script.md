# Demo video script — 5 minutes

Goal: show the data loop (input → processing → storage → visualization) and the two core AI features
(Plan B, itinerary optimizer). Record the browser at a phone size (e.g. 390 × 844) with narration in English.

Before recording:
- Open the live URL or `app/index.html` in a fresh browser profile (or Settings → Reset all data).
- Have 3–4 travel photos with GPS ready (taken near seed places), plus one without GPS.
- Have one TikTok / Reels / Shorts link copied.

| Time | Scene | What to show | What to say (idea) |
|---|---|---|---|
| 0:00–0:20 | Intro | Title screen of the app | Problem: Korea trips break (full, closed, long queue). Plan Korea fixes the plan in the browser, no backend |
| 0:20–0:45 | S1 Mode + sample | Choose Visitor → gear → Load sample trip → Home "Day 2 of 4" | Two modes (EN/KO); sample trip so the demo starts mid-trip |
| 0:45–1:30 | S2 Optimizer | Plan → "Plan from my wishes" → pick interests + pace → picks with reasons → Plan my days → a day's route map + timeline → Auto-plan → "time saved" | Wishes are scored (interest, fame, season, distance); k-means splits days with the pace as a cap, exact search orders stops from the hotel, lunch/dinner added, days kept before 21:00 |
| 1:30–2:15 | S3 Plan B | On a stop → Plan B → reason "Full" → 3 cards with explanations → accept | Input = reason + time + location; processing = cosine similarity + distance + budget + taste; stop replaced and history saved |
| 2:15–2:40 | S4 Rate → taste | Check in a stop → 4 stars → "Your taste" card changes | The rating updates the taste profile, so the next Plan B ranking changes (loop closes) |
| 2:40–3:05 | S5 Finder | Explore → filters: open now, price, walking time → "hidden: missing data" count | Honest filtering: no guessing when data is missing |
| 3:05–3:40 | S6 Wallet + Insights | Add an expense (custom split) → Settle up → Insights charts | Fewest transfers; charts read the same stored data |
| 3:40–4:20 | S7 Memories | Add a trend link to a place → import photos → auto-matched by GPS/time, one in Unassigned → album | EXIF matching on the device, photos never uploaded, trend links only |
| 4:20–4:40 | Visitor kit + Local | Phrasebook audio, taxi card → Settings → switch to Local (한국어) → Appearance: Dark | Visitor-only tools; whole UI in Korean; light/dark by the clock |
| 4:40–5:00 | Wrap-up | Settings → Export backup; README indicators table | Storage: localStorage + IndexedDB + JSON backup; tests and measured indicators; known gaps |

Tips: keep each scene to one idea, cut waiting time, and show the numbers (time saved, Plan B explanation) on screen.
