# Final report — outline

The student writes the report. This outline lists the sections and where to find the facts in the repository.

1. **Introduction** — problem (trip plans break), target users (visitors and locals), goal. Source: `docs/proposal.txt` §1–2.
2. **Requirements and scope** — modules M1–M13 with MUST / SHOULD / COULD and final status. Source: README "Features".
   Explain what changed from the proposal:
   - **Built as planned:** M1–M12, including Tier B public data (48,759 places, 10 destinations) and Tier C user places with place packs (F2.3, F2.13).
   - **Built last (2026-12-16):** M13 Deals (COULD), 3 deals checked on official pages; pages that could not be read were left out (F13.3). Everything in the proposal is now built.
   - **Scope change:** video export was out of scope in the proposal. It was added back on 2026-12-15 at the student's request (Memories slideshow, MP4/WebM saved on the device, nothing uploaded).
   - **Extras beyond the proposal:** tickets and season guide, hotel address search and route links, money exchange, "Plan from my wishes", Famous & MICHELIN list with crowd tips, memories video, the "Obangsaek glass" redesign with a light/dark theme.
   - **Done late (2026-12-16):** F2.4 "open at a chosen time" and tag filters, F2.8 "best match" and "my rating" sorts, F9.4 visited-places map, F9.6 memories numbers.
3. **Data** — three tiers:
   - **Tier A:** curated Seoul places (schema, CSV → JSON pipeline, validation, Naver Map check with `npm run data:verify`). Source: `src/data/`, `scripts/csv-to-json.ts`.
   - **Tier B:** Korea Tourism Organization open API, downloaded once by `scripts/fetch-public-data.ts`, split into 16 region files (snapshot 2026-12-15). No hours or prices.
   - **Tier C:** places the user adds (map tap or coordinates), shared as place packs. Source: `src/core/customPlace.ts`, `src/data/placePack.ts`.
   - **Other files:** sample trip, phrases, Arrival Guide, tickets and seasons, MICHELIN / famous list (`public/data/`).
   - **Ethics:** no review scraping, trend links only, photos and videos stay on the device, every fact file lists its sources and check date.
4. **System design** — architecture diagram (core / data / store / features), data loop, mode config,
   storage (localStorage, IndexedDB, backup, share link, place packs). Source: README "Architecture" and "Data loop".
   Design system and light/dark theme: `DESIGN.md`.
5. **Algorithms (AI part)**
   - **Plan B:** feature vectors, cosine similarity, scoring terms, explanations (`src/core/recommender.ts`).
   - **Optimizer:** k-means day split with a per-day cap, exact search vs. nearest neighbour + 2-opt, meal insertion, and day balancing so days end by 21:00 (`kmeans.ts`, `route.ts`, `optimizer.ts`, `meals.ts`, `balanceDays.ts`).
   - **Wishes planner:** scoring by interests, fame, season and distance, round-robin between interests (`src/core/wishes.ts`).
   - **Taste learning** from ratings (`src/core/taste.ts`).
   - **Others:** settlement (`settlement.ts`), photo matching (`photos.ts`), expense merge (`mergeExpenses.ts`), place-pack merge (`placePack.ts`).
6. **Implementation** — tech stack, build order (layout → styling → logic → tests), file-size rule, i18n, screenshots, redesign (`DESIGN.md`).
7. **Testing and evaluation** — test counts and core coverage; table of measured indicators vs. targets
   (`npm run metrics`, README "Testing"):
   - **Plan B:** the indicator is met now that the seed data has 99 places.
   - **Optimizer:** the "travel saved" indicator is still not met (4 %). Discuss why: short sample days, and the user's order is already close to the best.
   - Add Lighthouse and hallway test results if done.
8. **Limitations and future work** — README "Known gaps". Say plainly that the 99 curated Seoul places are draft data (web lookups + OpenStreetMap), not checked one by one on Naver Map, and that the app labels them "Not checked". Checking them with `npm run data:verify` is the first item of future work.
9. **Conclusion** — what was learned.

Appendix: how to run (zip / Pages URL / source), link to the demo video.
