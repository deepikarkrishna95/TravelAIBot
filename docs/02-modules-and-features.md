# 02 — Modules & Features

Source: rough idea + 12-module PRD in `TravelAIBot.docx`. Module 10 (BNPL) deferred post-MVP — kept here for completeness, marked DEFERRED.

## Module priority matrix

| Module | MVP | Why |
|--------|:---:|-----|
| 1. AI Trip Planner | ✅ Core | Product reason-to-exist |
| 2. Transport Options | ✅ Core | Required input to itinerary |
| 3. Stays & Accommodation | ✅ Core | Required input to itinerary |
| 4. Intercity / Local Commute | ✅ Core | Required for day-by-day plan |
| 5. Cafés & Dining | ✅ Core | Key differentiator (Insta-vibe) |
| 6. Group Expense Tracker | ✅ Core | Differentiator + retention driver |
| 7. Checklists | ✅ Core | High-utility, low-build cost |
| 8. Adventure Activities | 🟡 Should | Important but not blocker |
| 9. Group Media Sharing | 🟡 Should | Retention driver, post-trip value |
| 10. Travel Now Pay Later | ⛔ DEFERRED | RBI compliance non-trivial |
| 11. (Reserved) | — | Modules 11–12 not visible in source PRD |
| 12. (Reserved) | — | — |

---

## Module 1 — AI Trip Planner

The orchestrator agent and primary entry point.

| Feature | Priority | Description |
|---------|----------|-------------|
| Natural-language trip input | Must | User types `"Bangalore to Goa, 5 days, ₹8000, solo"`. Orchestrator parses intent, budget, duration, party size. Returns structured itinerary JSON. |
| Voice input | Could | Browser SpeechRecognition API. Defer behind feature flag. |
| Day-by-day itinerary | Must | Time-slotted plan per day: activity, place, est. cost, travel time. Optional items togglable. |
| Budget tier selection | Must | User picks `backpacker` / `mid-range` / `premium`. INR breakdown by category (transport, stays, food, activities, misc). Visual progress bar per category. |
| Drag-and-drop day reorder | Must | Reorder days, add/remove stops, swap stay tier. AI regenerates affected legs. |
| Manual override on any field | Must | User can edit any AI-generated value; AI marks override and skips regen for that field. |
| Optional add-ons toggle | Should | Cafés, detours, activities tagged optional. `+ Add` includes; cost recalculates live. |
| AI saving tips | Could | "Get tips" button → Budget Optimizer agent suggests 5 specific cost-cutting moves for the route. |
| Multi-version plan | Could | Show 2–3 alternative itineraries side-by-side (backpacker vs comfort vs adventure). |
| Plan share link | Should | Public read-only URL with og:image preview. |

---

## Module 2 — Transport Options

Intercity legs only. Local mobility lives in Module 4.

| Feature | Priority | Description |
|---------|----------|-------------|
| Intercity transport listing | Must | Bus (RedBus), train (IRCTC/Ixigo), flight (Skyscanner/MMT), ferry (where applicable), carpool (BlaBlaCar/Quickride). Each entry: operator, departure, arrival, duration, INR price, class, deep-link. |
| Filter by mode | Must | Chips: All / Bus / Train / Flight / Ferry / Carpool. |
| Sort | Must | Price (asc/desc), Duration, Departure time. |
| Recommended badge | Should | Best-value option flagged using a deterministic heuristic: lowest cost-per-hour fitting selected tier. |
| Real-time price fetch | Should | Public scrape with 30-min TTL cache. "Prices as of [time]" disclaimer mandatory. |
| Multi-leg routing | Could | For trips with intermediate cities, plan all legs together. |

---

## Module 3 — Stays & Accommodation

Five-tier model maps to user budget tier.

| Tier | Source | Maps to budget |
|:---:|--------|----------------|
| 1 | Zostel / budget hostels | Backpacker |
| 2 | Mid-range hostels (Hostelworld) | Backpacker / Mid-range |
| 3 | 3★ hotels (Booking.com / MMT) | Mid-range |
| 4 | 4–5★ hotels (Booking.com) | Premium |
| 5 | Airbnb / villas | Mid-range / Premium (group) |

| Feature | Priority | Description |
|---------|----------|-------------|
| Tier-based listing | Must | Each listing: name, area, price/night, rating, tags, deep-link. |
| Filter by tier and price | Must | Tier chips + price slider in INR. |
| Sort | Must | Price / Rating / Distance from city centre. |
| Direct booking deep-link | Must | "Book" CTA opens partner site/app with dates pre-filled where possible. Track click events for future affiliate analytics. |
| Photo carousel | Should | Pull primary listing images via partner CDN. |
| Reviews summary | Could | LLM-summarised user reviews ("guests praise X, complain about Y"). |
| Map view | Should | Stays plotted on map relative to itinerary stops. |

---

## Module 4 — Intercity / Local Commute

At-destination mobility.

| Feature | Priority | Description |
|---------|----------|-------------|
| Local transport listing | Must | At destination: auto (Ola/Rapido), cab (Uber/Ola), bike rental (Rapido/Bounce), bicycle (Yulu), metro/bus pass, ferry. Each: per-km rate or flat fare, availability hours, deep-link. |
| Fare estimator | Should | User enters from/to within city. App estimates fare per mode using public price-per-km tables and Google distance matrix. |
| Day-leg suggestions | Should | Itinerary day-builder uses these modes between stops automatically. |
| Public transport schedules | Could | Metro/bus timings where API/scrape available. |

---

## Module 5 — Cafés & Dining

Differentiator. Instagram-vibe discovery.

| Feature | Priority | Description |
|---------|----------|-------------|
| Curated database | Must | Cafés/restaurants per city, tagged by neighbourhood and vibe (rooftop / beach shack / cosy bookstore café / etc.). Populated by offline pipeline (see Module 5 pipeline below). |
| At-your-stop tagging | Must | Cafés near itinerary locations flagged "At your stop". User taps `+ Add to itinerary` → inserted as optional item; cost added to budget. |
| Filter by vibe and diet | Should | veg / non-veg / vegan, vibe tags, price range. |
| Sort | Should | Rating or Instagram post-count. |
| Show metadata | Must | Insta handle, must-try dish, price for two, rating. |
| Reels embed | Could | Inline embed of representative reel/post. |

### Cafés data pipeline (offline)

```
[scheduler]  daily
    │
    ▼
[ingest worker]
    ├─ Google Places search per city + tag
    ├─ Public Instagram location-tag scrape (legal review)
    ├─ Manual curation queue (Notion CMS)
    │
    ▼
[normaliser]
    └─ Vibe classification via Claude Haiku 4.5 + photo analysis
    │
    ▼
[indexer]
    └─ Meilisearch + pgvector embeddings
```

Live IG Graph API is not used (post-2018 restrictions, ToS risk). All Insta data is offline + manual.

---

## Module 6 — Group Expense Tracker

Replaces Splitwise for trip duration.

| Feature | Priority | Description |
|---------|----------|-------------|
| Trip group creation | Must | Owner creates group, invites via link or contact. Members join, see shared itinerary + expense dashboard. |
| Expense logging | Must | Log: paid by, amount, category (food/transport/stay/activity), description, receipt photo. |
| Splitting | Must | Equal split, custom amounts, or share-based (`A: 2 shares, B: 1 share`). |
| Running balance | Must | Per-person net balance. "Who owes whom" summary. |
| UPI settlement deep-link | Should | Each owed amount → "Pay via UPI" button → opens GPay/PhonePe/Paytm with amount + UPI ID pre-filled. |
| Multi-currency expenses | Should | Per-expense currency, FX-converted to trip-base for balance. |
| Export CSV | Could | Download expense log. |
| Splitwise import | Could | Reduce switching friction. |

---

## Module 7 — Checklists

Travel + packing.

| Feature | Priority | Description |
|---------|----------|-------------|
| Travel checklist templates | Must | Pre-built sets: documents, health & safety, tech, money. Custom items addable. Group-shareable. |
| Weather-adaptive packing list | Must | Fetch forecast for destination dates → auto-generate items. Snowy → thermals, gloves, boots. Rainy → umbrella, waterproof. >35°C → sunscreen, cottons. |
| Weather banner | Must | Per-day weather summary. Alert if extreme. |
| Per-member packing lists | Should | Each member ticks their own. Group-shared visibility optional. |
| Past-trip learnings | Could | "You forgot ear plugs last time. Pack again?" |

---

## Module 8 — Adventure Activities

| Feature | Priority | Description |
|---------|----------|-------------|
| Activity discovery | Must | List activities at destination: trekking, rafting, paragliding, scuba, bungee, etc. Provider, price, duration, difficulty, deep-link. |
| Add to itinerary | Should | "+ Add to day X" inserts as optional item; cost added to budget. |
| Filter by intensity | Should | Easy / Moderate / Hard. |
| Group capacity check | Could | Filter activities that need min-group-size or max-age. |

Sources: BanBanjara, GetYourGuide, Thrillophilia (public listings).

---

## Module 9 — Group Media Sharing

| Feature | Priority | Description |
|---------|----------|-------------|
| Lossless upload | Must | Original-quality photo / video. No compression. Direct-to-R2 via presigned multi-part. |
| Group-only access | Must | Shared with trip group only. Auth required. |
| Quota | Must | 100 GB per trip group. Per-user quota TBD. Quota enforced at presign time. |
| Auto-organise by day | Must | EXIF or upload date → bucketed into trip days. |
| Album view | Should | Timeline UI by trip day. |
| ZIP export | Should | Download whole album as ZIP (streamed concat). |
| Watermark-free | Must | We never overlay branding on user media. |
| Offline thumbnail cache | Should | PWA service worker caches thumbs. |
| Dedup via SHA-256 | Must | Avoid double-billing storage for re-uploads. |

---

## Module 10 — Travel Now, Pay Later (DEFERRED)

Out of MVP. Kept for plan continuity.

| Feature | Priority | Description |
|---------|----------|-------------|
| BNPL booking option | Deferred | "Book now, pay in 3 EMIs" via LazyPay / ZestMoney / Simpl. |
| Trip-budget financing | Deferred | Short-term travel loan via partner API for trip cost > ₹10,000. |

Pre-launch survey will measure demand. Re-evaluated post Year-1.

---

## Cross-cutting features

These are not modules but apply across the product.

| Feature | Priority | Description |
|---------|----------|-------------|
| Auth (phone OTP) | Must | MSG91 in India. Twilio for global. |
| Public share link for itinerary | Should | Read-only URL. og:image generated. |
| Notification system | Must | Push (FCM / APNs eventually) + email (Postmark). |
| Search (global) | Should | Search across past trips, cafés, stays. |
| Settings + user profile | Must | Currency, locale, privacy. |
| In-app feedback | Should | Bug report / feature request form. |
| Admin tooling | Must | Internal: cancel runaway agent jobs, view trace, refund quota. |
| Telemetry / analytics | Must | PostHog or Plausible + custom events. |

---

## Module dependency graph

```
Module 1 (AI Planner / Orchestrator)
   ├── depends on → 2 (Transport)
   ├── depends on → 3 (Stays)
   ├── depends on → 4 (Local Commute)
   ├── depends on → 5 (Cafés)
   ├── depends on → 7 (Checklists / Weather)
   └── depends on → 8 (Activities)

Module 6 (Group Expenses)
   └── independent of itinerary; needs Trip + Group only

Module 9 (Media Sharing)
   └── independent of itinerary; needs Group only

Module 7 (Checklists)
   └── needs Weather data

Module 10 (BNPL — deferred)
   └── needs 2 (Transport) + 3 (Stays) booking deep-links + KYC stack
```

Implication: Group + Media are independent of itinerary AI. They can be built in parallel by a separate stream.

---

## Non-feature commitments

| Commitment | Why | How enforced |
|------------|-----|--------------|
| No PCI scope (no card data) | Compliance simplicity | Only deep-link to OTAs; never accept card |
| All AI URL claims must come from tool results | Hallucination prevention | Post-hoc validator strips URLs not in tool output |
| Scraped content sandboxed before LLM context | Prompt-injection defence | Strip + label all scraper output |
| No user data shared cross-trip without consent | Privacy | RLS at DB level + explicit grants |
| Indemnify "indicative price" disclaimer | Legal cover for stale scrapes | Mandatory UI element |
