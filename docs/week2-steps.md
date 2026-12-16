# Week 2 (2026-12-04 to 12-10) — Core algorithms

One step = one feature. After each step `npm test` and `npm run build` must pass, then commit.
Source: `docs/proposal.txt` (M3, M4, M5, M6).

## Step 9 — Plan B Recommender (M3)
- [x] `src/core/features.ts` (feature vector + cosine), `src/core/taste.ts` (taste score), `src/core/recommender.ts` (hard constraints, weighted score, radius widened from 800 m to 1,500 m, over-budget label) + unit tests.
- [x] **Plan B** button in the place detail (Explore): choose a reason → up to 3 suggestions with a one-line explanation; "Go here" opens Naver Map; "Details"; "Show more"; the map shows only the original place and the suggestions.
- [x] Plan B from an itinerary stop: replaces the stop (REPLACED), saves a PlanBEvent, never suggests a place already in the day or trip (done in Step 10).
- **Commit:** `git add . && git commit -m "Step 9: Plan B recommender"`

## Step 10 — Itinerary Optimizer (M4)
- [x] Prompt: "Build M4: travel time (walking / public transport), day split with k-means, order each day from the hotel (exhaustive search up to 8 stops, nearest neighbor + 2-opt beyond), insert lunch and dinner; a Plan screen with day tabs and an Auto-plan button. Connect Plan B to itinerary stops."
- [x] Core: `geo.ts` (travelEstimate), `schedule.ts`, `route.ts`, `kmeans.ts`, `meals.ts`, `optimizer.ts`, `itinerary.ts` + unit tests.
- [x] Plan: day tabs, route map of the day, timeline from the hotel, Auto-plan + "saved X min", stop menu (Check in, Skip, Lock day, Remove, Plan B). Explore: "Add to plan" button. Home: "Next stop".
- [x] F4.7 manual override (done 2026-12-16): ↑ ↓ buttons on every stop plus drag-and-drop on a computer (`moveStopTo`), "Set time" fixes a start time and locks the stop to its day (`setFixedTime`, `fixedStart` in `schedule.ts`: waits for the time, a late arrival keeps the lock and shows a warning, the optimizer orders the other stops around it). Checklist done in week 3 (Step 15).
- **Commit:** `git add . && git commit -m "Step 10: itinerary optimizer"`

## Step 11 — Ratings and taste learning (M5)
- [x] Prompt: "Build M5: checking in at a stop asks for 1–5 stars and updates the taste profile with formula F5.2, used by Plan B."
- [x] Core `taste.ts`: applyRating (F5.2), buildTasteProfile, tasteSignals (ratings + Plan B "Not my taste" counted as 2 stars), topTastes, upsertRating + tests.
- [x] Check in → 1–5 stars (skippable, editable); "Your taste" card on Plan; taste used by Plan B (Explore and itinerary) and by Auto-plan meal insertion. The sample data includes 3 ratings.
- **Commit:** `git add . && git commit -m "Step 11: ratings and taste learning"`

## Step 12 — Group wallet (M6)
- [x] Prompt: "Build M6: log expenses, equal or custom split, balance per person, Settle up with the fewest transfers (settlement.ts) + tests."
- [x] Core: `settlement.ts` (equalSplit gives the rounding remainder to the payer, balances, greedy settleUp, budgetLevel 80 % / 100 %), `expenseForm.ts` (amount checks, custom shares that do not add up show the difference), `money.formatHome` + tests.
- [x] Wallet: budget bars for today and the whole trip, balance per person, Settle up, expenses grouped by day, add/edit/delete expenses, home-currency amounts. A traveler with expenses cannot be removed. The sample data has 6 expenses. The "Add expense" quick action on Home (Local mode) opens the form directly.
- [x] Moved to week 3 (M9 Insights): spending charts by day and category, automatic insight sentences (done in Step 13).
- **Commit:** `git add . && git commit -m "Step 12: group wallet"`

## In parallel: place data
- Target by the end of week 2: **80–100 places**. Plan B needs many places close to each other to make good suggestions.
