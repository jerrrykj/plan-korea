# Final report — outline

The student writes the report. This outline lists the sections and where to find the facts in the repository.

1. **Introduction** — problem (trip plans break), target users (visitors and locals), goal. Source: `docs/proposal.txt` §1–2.
2. **Requirements and scope** — modules M1–M13 with MUST / SHOULD / COULD and final status. Source: README "Features".
   Explain what changed from the proposal (M13 Deals and Tier B public data not built; video export removed earlier).
3. **Data** — Tier A curated places (schema, CSV → JSON pipeline, validation), sample trip, phrases, guide.
   Ethics: no review scraping, trend links only, photos stay on the device. Source: `src/data/`, `scripts/csv-to-json.ts`.
4. **System design** — architecture diagram (core / data / store / features), data loop, mode config,
   storage (localStorage, IndexedDB, backup, share link). Source: README "Architecture" and "Data loop".
5. **Algorithms (AI part)**
   - Plan B: feature vectors, cosine similarity, scoring terms, explanations (`src/core/recommender.ts`).
   - Optimizer: k-means day split, exact search vs. nearest neighbor + 2-opt (`src/core/kmeans.ts`, `optimizer.ts`).
   - Taste learning from ratings (`src/core/taste.ts`); settlement (`settlement.ts`); photo matching (`photos.ts`).
6. **Implementation** — tech stack, build order (layout → styling → logic → tests), file-size rule, i18n, screenshots.
7. **Testing and evaluation** — test counts and core coverage; table of measured indicators vs. targets
   (`npm run metrics`), with honest discussion of the two indicators not met and why (small seed data).
   Add Lighthouse and hallway test results if done.
8. **Limitations and future work** — README "Known gaps".
9. **Conclusion** — what was learned.

Appendix: how to run (zip / Pages URL / source), link to the demo video.
