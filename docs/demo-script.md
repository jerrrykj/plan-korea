# Demo video script — 5 minutes

Goal: show the data loop (input → processing → storage → visualization) and the two core AI features
(Plan B, itinerary optimizer). Record the browser at a phone size (e.g. 390 × 844) with narration in English.

Before recording:
- Open the live URL or `app/index.html` in a fresh browser profile or a private window, so the first screen (photo slideshow + map) shows. To see it again later, open a new private window (Reset all data deletes trips but keeps the chosen mode).
- Have 3–4 travel photos with GPS ready (taken near seed places), plus one without GPS.
- Have one TikTok / Reels / Shorts link copied.

| Time | Scene | What to show | What to say (idea) |
|---|---|---|---|
| 0:00–0:20 | Intro | First screen: let 2–3 photos change (Hangul city name, the map marker travelling round Korea) | Problem: Korea trips break (full, closed, long queue). Plan Korea fixes the plan in the browser, no backend |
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

---

# Short version — about 2 minutes

The professor asks for a 5-minute video, so use the table above if you need the full length.
This short cut keeps one idea per scene. Record at phone size (390 × 844), sample trip loaded, light theme.
Words to say are in English, about 130 words a minute.

| Time | Screen | Do | Say |
|---|---|---|---|
| 0:00–0:12 | First screen → Home | Let one photo change on the first screen (the map marker moves to the next city), tap Visitor, then show the "Day 2 of 4" card | "This is Plan Korea, a travel app for Korea in English and Korean. It keeps your trip going when a plan breaks. It runs fully in the browser, with no server." |
| 0:12–0:27 | Home | Swipe the day cards Day 1 → 4; the photo changes | "Home shows each day of the trip: what is done, what is next, and what you plan to spend. The photo follows the day." |
| 0:27–0:50 | Plan | Open a day: route map, timeline, weather chips, rain warning; tap Auto-plan | "The optimizer splits places into days with k-means, then orders each day from the hotel with exact search or 2-opt. It adds lunch and dinner, ends days by nine p.m., and warns when rain is coming." |
| 0:50–1:15 | Plan B | On a café stop: Plan B → "Full" → three cards → Go here | "When a place is full, Plan B finds three similar places nearby that are still open. It ranks them by cosine similarity, distance, budget and the group's taste, and explains each one." |
| 1:15–1:30 | Explore | Map, type "quiet cafe for 4 at 9pm", filters, the "hidden: missing data" count | "Explore covers 48,759 public places in ten cities. Filters never guess: places with missing data are hidden and counted." |
| 1:30–1:45 | Wallet | An expense → Settle up → a chart | "The group wallet splits costs and settles up with the fewest transfers." |
| 1:45–1:55 | Memories | Album → Slideshow | "Memories matches photos to places by GPS and makes a video on the phone." |
| 1:55–2:05 | Settings | Switch to Local (한국어) and Dark | "Every word is in English and Korean, with light and dark themes. Thank you." |

Tips: cut all waiting time; zoom in on the Plan B explanation line; keep the cursor still while talking.
