# 09 — Third-Party Integrations

Every external system we depend on. MVP uses **public-data + deep-link** strategy. No affiliate API contracts.

> Legal review required before scraping any provider. Strategy below is a working assumption.

---

## Strategy

| Path | Use when | Risk |
|------|----------|------|
| **Official API** | Provider offers free or low-cost public API | Lowest. Rate limits to manage. |
| **Public-data scrape** | No public API, listings are publicly browsable | ToS risk. CAPTCHAs, IP blocks possible. |
| **Deep-link only** | Search not feasible; just hand off to provider | Lowest reward (no price visibility). |
| **Manual curation** | Long-tail content (cafés) | Slow, but high quality. |

Every aggregator response includes `dataSource: "PUBLIC_API" | "PUBLIC_SCRAPE" | "CACHED" | "MANUAL"` so the UI can correctly disclaim ("indicative price", "as of [time]", etc.).

---

## Provider matrix

### Transport

| Provider | Type | Modes | Strategy | Risk | Fallback |
|----------|------|-------|----------|------|----------|
| **RedBus** | Bus | Intercity buses | Public scrape | ToS yellow flag; CAPTCHAs | Deep-link only |
| **IRCTC** (via Ixigo) | Train | Indian railways | Ixigo public listings (more usable than IRCTC) | Stable | Direct IRCTC deep-link |
| **Ixigo** | Multi-modal | Trains, flights, buses | Public listings | Stable | — |
| **Skyscanner** | Flight | International + domestic | Public scrape (search results); Partner API requires sign-up | Anti-bot strong | Deep-link to Skyscanner search URL |
| **MakeMyTrip** | Multi | Flights, trains, hotels | Public scrape | Anti-bot strong | Deep-link |
| **EaseMyTrip** | Multi | Flights, trains | Public scrape | Medium | Deep-link |
| **BlaBlaCar** | Carpool | Long-distance carpool | Public scrape | Light coverage in IN | Skip if low data |
| **Quickride** | Carpool | IN urban carpool | Public scrape | App-only? Investigate | Skip |

### Stays

| Provider | Tier | Strategy | Risk | Fallback |
|----------|------|----------|------|----------|
| **Zostel** | 1 (Backpacker) | Public listings on zostel.com | Stable | Deep-link |
| **Hostelworld** | 2 (Mid hostel) | Public listings | Stable | Deep-link |
| **Booking.com** | 3, 4 (Hotels) | Public listings | Anti-bot strong | Deep-link to filtered search URL |
| **MakeMyTrip Hotels** | 3, 4 | Public listings | Anti-bot strong | Deep-link |
| **Airbnb** | 5 (Villas/homes) | Public listings | Anti-bot strong | Deep-link to search URL with dates pre-filled |

### Local mobility

| Provider | Use | Strategy | Notes |
|----------|-----|----------|-------|
| **Ola** | Auto, cab | Public price-per-km tables (no live ETA) | Deep-link `ola://` for app users |
| **Uber** | Cab | Public price-per-km tables | Deep-link |
| **Rapido** | Bike, auto | Public listings | Deep-link |
| **Yulu** | Bicycle, EV scooter | Static availability info | Deep-link to app |
| **Bounce** | Bike rental | Public listings | Deep-link |
| **Metro / Bus passes** | Public transport | Static info per city | Inline display |

### Cafés / Dining

| Source | Strategy | Notes |
|--------|----------|-------|
| **Google Places API** | Official API | Geo lookup, ratings, photos |
| **Instagram (offline)** | Manual curation queue | No live API. Periodic public-page scrape with legal review. |
| **Manual curation** | In-house Notion CMS | Highest-quality picks |
| **Zomato** | Public listings (deep-link only) | For dish-level info |

### Activities

| Provider | Strategy | Notes |
|----------|----------|-------|
| **Thrillophilia** | Public listings | Adventure activities |
| **GetYourGuide** | Public listings | Tours, day trips |
| **BanBanjara** | Public listings | Tier-2 city activities |
| **Treebo (homestay-led)** | Skip MVP | |

### Weather

| Provider | Strategy |
|----------|----------|
| **OpenWeather** | Official API. One Call API 3.0 (free tier 1000 calls/day, paid above). |

### Geocoding / Places

| Provider | Strategy |
|----------|----------|
| **Google Places + Maps Distance Matrix** | Official APIs, paid pay-as-you-go |
| **Foursquare (Future)** | Alternative, cheaper |

### Communication

| Provider | Use | Strategy |
|----------|-----|----------|
| **MSG91** | Phone OTP IN | API |
| **Twilio** | Phone OTP global | API (post-MVP) |
| **Postmark** | Transactional email | API |
| **FCM (web push)** | Push to web app | Web Push protocol |
| **APNs** | iOS push | Post-Expo |

### Storage / Compute

| Provider | Use |
|----------|-----|
| **Cloudflare R2** | Lossless media storage, zero egress |
| **Cloudflare CDN** | Static assets, gateway routing |
| **Fly.io** | Container hosting (recommended) |
| **Supabase or Neon** | Managed Postgres |
| **Upstash Redis** | Managed Redis |

### AI

| Provider | Use |
|----------|-----|
| **Anthropic Claude API** | All agent reasoning |
| **Voyage AI** | Embeddings for memory + cafe search (preferred) |
| **OpenAI text-embedding-3-small** | Embeddings fallback |

### Observability

| Provider | Use |
|----------|-----|
| **Grafana Cloud** | Metrics, logs, traces (Tempo) |
| **Sentry** | Error tracking |
| **LangFuse** | Per-agent token traces |
| **PostHog** | Product analytics |
| **BetterStack** | Uptime + status page |

### Identity (deferred)

| Provider | Use |
|----------|-----|
| **LazyPay / ZestMoney / Simpl** | BNPL — DEFERRED post-MVP |

### Settlement

| Provider | Use |
|----------|-----|
| **UPI deeplink** (`upi://pay?...`) | No partner; we generate the deep-link string per UPI spec. |

---

## Per-provider integration plan

### RedBus

```
Type:          Public scrape
Endpoint:      https://www.redbus.in/<source>-to-<destination>
Key data:      Operator, departure, arrival, duration, fare, deep-link
Rate limit:    1 req / 5 sec per route per origin
Auth:          None (public)
Cache TTL:     30 min
Fallback:      Deep-link only with no price (UI shows "Check on RedBus")
Risk:          ToS yellow. Use rotating proxies, respect robots.txt.
Legal:         Counsel review before launch.
```

### Ixigo

```
Type:          Public scrape (results page)
Endpoint:      https://www.ixigo.com/trains, /flights, /buses
Key data:      Class, price, schedule
Rate limit:    1 req / 10 sec per query per origin
Cache TTL:     30 min
Fallback:      Deep-link only
Notes:         Ixigo has had a partner / affiliate program historically.
               Re-explore once revenue path matters.
```

### Skyscanner

```
Type:          Hybrid — public scrape OR partner API
Public:        Anti-bot strong, scrape unreliable
Partner API:   Travel Search API (paid). Apply post-MVP if revenue justifies.
Strategy MVP:  Deep-link to Skyscanner search URL with src/dst/date params.
Cache TTL:     n/a (no live price scrape)
```

### Booking.com

```
Type:          Public scrape
Anti-bot:      Aggressive (Cloudflare, hCaptcha)
Strategy MVP:  Cautious scrape via headless browser pool with proxy rotation;
               failures → deep-link only.
Cache TTL:     30 min
Fallback:      Deep-link to search results page with pre-filled dates.
Affiliate:     Post-MVP — Booking.com partnership API exists; ROI dependent.
```

### Zostel

```
Type:          Public listings
Endpoint:      https://www.zostel.com/<city>
Key data:      Property name, price, photos, room types
Cache TTL:     1 hour
Risk:          Low. Indian-owned, less anti-bot.
Fallback:      Deep-link.
```

### Airbnb

```
Type:          Public scrape (search results page)
Anti-bot:      Aggressive
Strategy MVP:  Listings render-block — fall back to deep-link to filtered
               search URL with dates and price range. No live price.
Cache TTL:     1 hour (when scrape succeeds)
```

### OpenWeather

```
Type:          Official API
Endpoint:      https://api.openweathermap.org/data/3.0/onecall
Auth:          API key
Free tier:     1,000 calls/day. Sufficient at MVP.
Cache TTL:     6 h
Failure:       Show generic packing list; banner "weather data unavailable".
```

### Google Places API

```
Type:          Official API
Auth:          API key + restricted referrer/origin
Cost:          Pay-as-you-go. Place Search ~$17 per 1k requests.
Cache:         Aggressive — café metadata cached in cafe-svc indefinitely;
               periodic refresh.
Failure:       Show curated cafés only (no Google enrichment).
```

### Anthropic Claude API

```
Type:          Official API (SDK)
Auth:          API key per environment
Models:        claude-opus-4-7, claude-sonnet-4-6, claude-haiku-4-5-20251001
Caching:       Use prompt cache — system prompts and tool schemas
                 marked with cache_control.
Streaming:     SSE / Anthropic native streaming
Rate limits:   Per-org tier. Increase via support if needed.
Failure:       Per-call retry with backoff. If sustained outage,
               UI banner "AI unavailable; manual planning still works".
```

### MSG91

```
Type:          Official API (OTP)
Auth:          Auth key
Cost:          ~₹0.20 per SMS in India
Failure:       Fallback to email OTP for users with email.
```

### Cloudflare R2

```
Type:          S3-compatible API
Auth:          Account-scoped access keys
Pricing:       Storage $0.015/GB/month. Class A ops $4.50/M. Class B $0.36/M.
                 Egress: free. (vs S3 ~$0.09/GB)
Strategy:      Direct-to-R2 multipart presigned uploads.
                 Lifecycle: 60 d hot → IA → cold archive 6 mo.
Failure:       Client-side staging; retry queue.
```

### LangFuse

```
Type:          Self-hostable; managed cloud available
Strategy:      Cloud at MVP. Self-host on Fly when scale demands.
Cost:          Free for <50k traces/mo at this writing.
```

---

## Caching architecture

```
┌──────────────────────────────────────────────────┐
│ Application service (e.g. aggregator-svc)        │
└──────────────────────────────────────────────────┘
            │
            ▼  cache lookup
   ┌───────────────────┐
   │ Redis hot cache   │ ← 5-min TTL
   └─────────┬─────────┘
            │ miss
            ▼
   ┌───────────────────┐
   │ Postgres          │ ← 30-min TTL (PriceQuote)
   │ PriceQuote rows   │
   └─────────┬─────────┘
            │ miss
            ▼
   ┌───────────────────┐
   │ Provider API /    │ ← live fetch
   │ scraper           │
   └───────────────────┘
            │ store
            ▼
       Postgres + Redis
```

Cache key: `sha256(provider + normalised_query)`.

---

## Failure handling

Each provider adapter implements:

```ts
async function search(query): Promise<Result[] | NullResult> {
  try {
    const cached = await cache.get(query);
    if (cached && !cached.stale) return cached;
    const fresh = await provider.fetch(query);
    await cache.set(query, fresh);
    return fresh;
  } catch (err) {
    metrics.providerFailure(provider.name);
    if (cached) return { ...cached, dataSource: "CACHED" };  // stale-while-revalidate
    return { results: [], deepLink: provider.searchUrl(query), dataSource: "NONE" };
  }
}
```

### Circuit breaker

Per provider:

- Closed → calls go through
- Open → calls fail fast, return deep-link only
- Half-open → trial calls every 30s

Trips to open: 5 failures in 60 s.

---

## Provider compliance and legal

**Critical**: every provider listed above is subject to its own Terms of Service. Public scraping has legal implications that vary by provider and jurisdiction.

### Pre-launch legal checklist

- [ ] Counsel review for each provider's ToS
- [ ] robots.txt audit per provider
- [ ] Rate-limit conformance per provider's stated bounds
- [ ] Review India IT Act 2000 / DPDP Act 2023 for scraping implications
- [ ] Trademark and brand-name usage review (we display "RedBus", etc.)
- [ ] Privacy implications of caching user-targetable data (none in MVP — no user account data scraped)
- [ ] Affiliate program evaluation: cost-benefit of formal partnership for top 3 providers (Skyscanner, Booking.com, MMT)

### What scraping does NOT do

- We do not scrape user accounts, bookings, or PII.
- We do not bypass authentication walls.
- We do not save provider's HTML or images at rest.
- We display indicative pricing only; we never claim authoritative pricing.

### "Indicative price" disclaimer

UI mandatory text:

> Prices shown are indicative, sourced from public listings as of HH:MM. Final price is confirmed at the provider's site.

---

## Cost estimates (rough, monthly, at 10,000 MAU)

| Provider | Estimate | Notes |
|----------|----------|-------|
| Anthropic Claude | $1,500–3,000 | 10k MAU × 3 plans avg × $0.10–$0.30 |
| OpenWeather | $0 | Free tier sufficient |
| Google Places | $200–500 | Cafe enrichment + maps |
| MSG91 (OTP) | $50 | At ₹0.20/SMS, ~25k OTPs/mo |
| Postmark | $15 | 10k emails |
| Cloudflare R2 storage | $300–600 | 20–40 TB at 100 GB/group × ~5k groups |
| Fly.io compute | $200–500 | 12 svcs, autoscaled |
| Postgres (Supabase) | $50–150 | Pro tier sufficient |
| Redis (Upstash) | $20–50 | |
| Meilisearch | self-host (~$30 in Fly resources) | |
| LangFuse | $0–100 | Mostly free tier |
| Sentry, PostHog, Grafana, BetterStack | $50–150 | |
| **TOTAL** | **$2,400–5,100/mo** | |

(Excludes proxies, CAPTCHA solvers if scraping requires.)

---

## Provider rotation / replacement path

If a provider becomes unscraping-hostile:

| Provider | Replacement |
|----------|-------------|
| RedBus | AbhiBus, Ixigo Bus |
| Booking.com | Agoda (different ToS), MMT Hotels |
| Skyscanner | Kiwi.com, Google Flights URL deep-link |
| Airbnb | Vrbo, Stayz (post-MVP global) |
| Google Places | Foursquare, Mapbox |
| OpenWeather | WeatherAPI, Tomorrow.io |
| MSG91 | Twilio, AWS SNS |

Adapter pattern means any one swap is a localised change.

---

## Open integration questions

1. Should we sign Booking.com or Skyscanner affiliate now (despite "no affiliate APIs MVP" decision) given conversion would inform revenue model? Block on research signal H3.
2. Should Instagram offline pipeline use third-party scraping service (e.g., ScrapingBee, Bright Data) or in-house? Cost vs maintenance.
3. UPI deeplink format — are there per-app variations (GPay vs PhonePe) requiring branching? Test post-S1.
4. CAPTCHA / proxy provider — which one? (2Captcha, Bright Data, Smartproxy)
5. India email deliverability — does Postmark have IN warm IPs, or do we need a local provider (Pepipost)?
