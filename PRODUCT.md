# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two equal audiences, chosen at first launch and switchable in Settings:
- **Visitor mode** (English UI): a foreign traveller in Korea, often on a first trip, planning before the trip and checking the plan on the street during it.
- **Local mode** (Korean UI): a Korean traveller on a domestic trip, often with friends who share costs.
Both plan at home on a computer and use the app on a phone during the trip. The final demo video shows the phone layout first (portrait, about 390 px wide); the desktop layout is secondary but must still look intentional, not like a stretched phone.

## Product Purpose
Plan Korea keeps a Korea trip on track when plans break. It suggests a context-aware Plan B when a place is closed, crowded or not to taste; orders each day from the hotel; finds restaurants with filters; splits group costs; and keeps per-place memories (trend links, photos, a memories video). Success: a traveller can rescue a broken plan in a few taps and end the trip with clear costs and memories.

## Positioning
Plan B is built into the itinerary itself: every stop can be swapped for a nearby, open, taste-matched alternative that respects the day's route, using curated Seoul data plus 44,215 public places from the Korea Tourism Organization. Everything runs in the browser with no account and no backend.

## Operating Context
Course final project (Sogang University, "Data & AI"). Used on phones outdoors (one hand, sunlight, mobile data) and on laptops while planning. Links out to Naver Map, Kakao Map, Google Maps, Tabling/CatchTable and official ticket sites; never sells or books inside the app.

## Capabilities and Constraints
- Bottom navigation with five tabs: Home, Plan, Explore, Wallet, Memories. Settings from a gear on Home.
- Visitor-only features: Arrival Guide, money exchange, Phrasebook with audio, Emergency, Taxi card.
- Extras: tickets and season guide, Famous & MICHELIN list with crowded-place tips, wishes-to-itinerary planner, hotel address geocoding with route links, memories slideshow with MP4/WebM export, manual reorder and fixed-time stops.
- Every visible string goes through i18n in both English and Korean. Korean text wraps at spaces.
- Stack is fixed: Vite, React, TypeScript, Tailwind v4, Zustand, React Router (HashRouter), Leaflet with OpenStreetMap tiles, Recharts. No backend, no paid keys.
- Every feature, route, i18n key and test must keep working through any redesign.

## Brand Commitments
Name "Plan Korea". Bilingual English / 한국어. Plan B is the signature action. No other binding visual assets.

## Evidence on Hand
Real data in `public/data/` (curated Seoul places, 16 regional public-data files, tickets, highlights, phrases, arrival guide) and a sample trip "Seoul in 4 days (sample)". MICHELIN entries are copied from guide.michelin.com only. No testimonials, user counts or reviews exist; do not invent any.

## Product Principles
1. The plan can always be rescued: a Plan B is one tap away from any stop.
2. Honest data: show sources and checked dates; never guess ratings, prices or awards.
3. Works offline-first in the browser; nothing about the user leaves the device.
4. Two languages are equal citizens; no screen is designed for one and patched for the other.

## Accessibility & Inclusion
Touch targets at least 44 px, visible focus rings, reduced-motion respected, readable contrast outdoors.
