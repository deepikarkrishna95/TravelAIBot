# 05 — System Architecture

Microservices + multi-agent AI layer. Web-first PWA. India MVP, global-ready.

> Multi-agent details live in [06-multiagent-design.md](06-multiagent-design.md). This doc covers everything else.

---

## Architectural principles

1. **Microservices day-1** (chosen explicitly; tradeoffs documented in [12-risks](12-risks-and-mitigations.md)).
2. **Polyglot is OK; default Node + TypeScript everywhere.** Same lib, lint, test stack across services.
3. **Data per service.** Each service owns its database schema. No cross-service DB reads. Communicate via API or event bus.
4. **Public deep-link out, never PCI in.** No payment flow lives in our system in MVP.
5. **MCP for agent tools.** Every service exposes a Model Context Protocol server in addition to its REST API.
6. **Events are first-class.** NATS JetStream for async coordination.
7. **Observability is non-negotiable.** OpenTelemetry from day-1.
8. **Multi-currency-ready.** Money values carry currency code; FX table maintained.

---

## High-level system context

```
                ┌────────────────────────┐
                │  TravelAIBot Platform  │
                └───────────┬────────────┘
       ┌────────────────────┼────────────────────┐
       ▼                    ▼                    ▼
┌────────────┐      ┌──────────────┐    ┌────────────────┐
│   Users    │      │  External    │    │ Anthropic API  │
│ (web PWA)  │◀────▶│  providers   │    │ (Claude models)│
└────────────┘      │  (RedBus,    │    └────────────────┘
                    │   Booking,   │
                    │   etc.)      │
                    └──────────────┘
```

See `diagrams/system-context.mmd` for Mermaid source.

---

## Service topology

11 deployable services. Container per service. All services share a monorepo.

### Service catalogue

| # | Service | Type | Owns | Stores | Notes |
|---|---------|:----:|------|--------|-------|
| 1 | **gateway** | Edge | Auth, rate-limit, CORS, routing | (stateless) | Kong or Cloudflare Workers |
| 2 | **auth-svc** | App | OTP, JWT, sessions | Postgres (users, sessions) | MSG91 IN, Twilio global |
| 3 | **trip-svc** | App | Trip, Itinerary, Day, Stop CRUD | Postgres + MCP server | Source of truth for plans |
| 4 | **group-svc** | App | Groups, members, expenses, settlements | Postgres + MCP | UPI deeplink generator |
| 5 | **aggregator-svc** | App | Public scrapers, deep-links | Postgres (price_quotes) + MCP | Adapters per provider |
| 6 | **cafe-svc** | App | Cafe DB, vibe tagging, IG offline pipeline | Postgres + Meilisearch + pgvector + MCP | Scheduled jobs |
| 7 | **weather-svc** | App | OpenWeather wrapper, cache | Redis + MCP | Thin |
| 8 | **media-svc** | App | R2 presigned uploads, album, ZIP | Postgres + R2 + MCP read-only | Media stays in R2 |
| 9 | **notif-svc** | App | Push, email, in-app | Postgres (notif_log) | FCM, APNs (later), Postmark |
| 10 | **memory-svc** | App | Long-term agent memory | pgvector + Redis + MCP | Embeddings store |
| 11 | **agent-orchestrator-svc** | Agent | Orchestrator runtime, WSS to FE, spawns workers | Stateless, uses memory-svc | Claude Agent SDK |
| 12 | **agent-worker-svc** | Agent | All worker agent types in one deploy | Stateless | Scaled per concurrent sessions |

(Counted as 12 with the 2 agent services.)

### Topology diagram

```
                        ┌──────────────────┐
                        │ Next.js 15 PWA   │
                        └────────┬─────────┘
                                 │ HTTPS / WSS
                      ┌──────────▼──────────┐
                      │   API Gateway       │
                      │   (auth, RL, CORS)  │
                      └──────────┬──────────┘
                                 │
   ┌──────┬──────┬───────────────┼───────────────┬──────┬──────┐
   ▼      ▼      ▼               ▼               ▼      ▼      ▼
 auth   trip   group         agent-          aggregator  cafe   media
 -svc   -svc   -svc          orchestrator-   -svc        -svc   -svc
                              svc                                │
   │      │      │              │              │         │       │
   │      │      │     spawns   │              │         │       │
   │      │      │              ▼              │         │       │
   │      │      │    ┌──────────────┐         │         │       │
   │      │      │    │ agent-worker │         │         │       │
   │      │      │    │ -svc         │         │         │       │
   │      │      │    └──────┬───────┘         │         │       │
   │      │      │           │                 │         │       │
   │      │      │           ▼ MCP             │         │       │
   │      │      │   ┌────────────────────┐    │         │       │
   │      │      │   │ memory-svc + tools │    │         │       │
   │      │      │   └────────────────────┘    │         │       │
   │      │      │                             │         │       │
   └──────┴──────┴─────────────────────────────┴─────────┴───────┘
                                 │
                        ┌────────┴────────┐
                        ▼                 ▼
                  NATS JetStream      Postgres (per-svc)
                  (event bus)         Redis (cache/queue)
                                      R2 (media)
                                      Meilisearch (cafe search)
                                 │
                                 ▼
                  Anthropic API + OpenWeather + Google Places
                  + provider scrapers + MSG91 + Postmark
```

See `diagrams/service-topology.mmd`.

---

## Communication patterns

### Sync (REST / HTTPS)

Used for: user-facing API, gateway → service, service → service when reply is required immediately.

- JSON, REST. `/v1` prefix.
- Internal calls authenticated with mTLS or signed JWT.
- Timeout default: 5 s. Retry on idempotent calls only.

### Streaming (WebSocket)

Used for: agent-orchestrator-svc → frontend (token streaming, partial agent step events), live group editing of itinerary.

- Single WSS endpoint at `/ws`.
- Authenticated on upgrade with JWT.
- Per-session room (trip ID + user ID).
- Events typed via Zod schema in `packages/shared-types`.

### Async (NATS JetStream events)

Used for: post-write fan-out, cross-service updates, scheduled jobs.

- Topic naming: `<svc>.<entity>.<event>` (e.g., `trip.itinerary.regenerated`).
- Persistent streams, at-least-once delivery, idempotent consumers.
- Worker services subscribe with consumer groups.

### Tool calls (MCP)

Used for: agents calling backend services as tools.

- Each service exposes an MCP server (TypeScript, `@modelcontextprotocol/sdk`).
- Agent runtime uses MCP client to discover and invoke tools.
- Per-tool auth scoping via JWT claims.
- Same MCP servers usable in dev mode by Claude Code for debugging.

### Search (HTTP to Meilisearch)

Used for: café search by city + vibe + diet.

- Direct HTTP from cafe-svc to Meilisearch.
- Index keyed by city + vibe; filters and ranking applied at query time.

---

## Per-service responsibilities

### gateway

- TLS termination, request routing, edge auth check (JWT signature only)
- Rate limiting (Redis-backed): 60 req/min per user, burst 10
- CORS for the web app
- Forwards OpenTelemetry trace context
- No business logic

### auth-svc

- Phone OTP via MSG91 (IN) / Twilio (global)
- JWT issuance (access + refresh)
- Session management (revocation list in Redis)
- User profile basics (name, phone, avatar URL, locale, currency)

### trip-svc

- CRUD on Trip, Itinerary, Day, Stop, Booking entities
- Versioned itinerary snapshots
- Publishes `trip.itinerary.regenerated` events
- Exposes MCP tools: `trip.get`, `trip.update`, `stop.add`, `stop.remove`, `itinerary.versions.list`

### group-svc

- Group, Member, Expense, Settlement CRUD
- Invite-link generation
- UPI deeplink string formatter
- "Who-owes-whom" computation (greedy minimisation algorithm)
- Publishes `group.expense.added`, `group.member.joined`

### aggregator-svc

- Per-provider scraper adapters (RedBus, IRCTC via Ixigo, Skyscanner, Booking.com, Zostel, Hostelworld, BlaBlaCar, Quickride, Thrillophilia, GetYourGuide)
- Normalised DTOs for transport, stays, activities
- Cache layer (Postgres + Redis hot)
- 30-min TTL for price quotes
- Circuit breaker per provider
- Exposes MCP tools: `transport.search`, `stays.search`, `activity.search`

### cafe-svc

- Café entity store
- Daily ingestion job (Google Places + manual curation queue + offline IG curation)
- Vibe classification via Claude Haiku 4.5 (offline)
- Embedding generation for semantic search
- Meilisearch index maintenance
- Exposes MCP tools: `cafe.search`, `cafe.byVibe`, `cafe.nearby`

### weather-svc

- OpenWeather forecast wrapper
- Cache: 6-hour TTL per (lat, lng, date)
- Exposes MCP tools: `weather.forecast`, `weather.current`

### media-svc

- Presigned multipart upload URLs for R2
- Album listing with pagination
- ZIP streaming export (concat-on-the-fly)
- SHA-256 dedup before quota commit
- Quota enforcement at presign time
- Exposes MCP tools: `media.list` (read-only for Trip Companion agent)

### notif-svc

- Push (FCM web push, APNs later)
- Email transactional (Postmark)
- In-app notification feed (Postgres)
- Topic subscription model
- Reads `*.notify` events on NATS

### memory-svc

- Short-term: Redis with session TTL (1h)
- Trip context: live read of trip-svc state via REST
- Long-term: pgvector store of user prefs and conversation summaries
- Exposes MCP tools: `memory.recall`, `memory.save`, `memory.session.get`, `memory.session.set`

### agent-orchestrator-svc

- WebSocket endpoint to frontend
- Maintains active orchestration session per user
- Spawns worker agent invocations
- Aggregates worker results and streams to frontend
- Uses Claude Agent SDK
- Cost-cap middleware (max delegations, max tokens per orchestration)

### agent-worker-svc

- Stateless. Single binary runs all worker agent types (Architect, Transport, Stays, Discovery, Budget Optimizer, Packing Advisor, Trip Companion).
- Receives invocation request from orchestrator with agent type + context
- Loads agent-specific system prompt, tool list (MCP server URLs)
- Runs Claude Agent SDK loop until done
- Returns structured result (Zod-validated)
- Auto-scales horizontally on concurrent sessions

---

## Communication patterns by use case

### "Create a plan" flow

```
1. PWA → POST /v1/trips                            (gateway → trip-svc)
2. trip-svc creates skeleton, returns trip ID
3. PWA → WSS /ws (subscribe to trip:{id})         (gateway → agent-orchestrator-svc)
4. PWA → WSS message: { type: "plan", tripId, intent }
5. agent-orchestrator-svc spawns Architect worker
6. Architect calls Transport, Stays, Discovery workers in parallel
7. Workers call MCP tools (aggregator-svc, cafe-svc, weather-svc)
8. Workers return; Architect composes Day[]
9. Architect calls trip.update via MCP
10. trip-svc emits trip.itinerary.regenerated
11. Orchestrator streams completion to PWA via WSS
12. PWA renders updated plan
```

### "Add expense" flow

```
1. PWA → POST /v1/groups/{id}/expenses (gateway → group-svc)
2. group-svc validates, persists, recomputes balances
3. group-svc emits group.expense.added
4. notif-svc consumes, sends push to other members
5. group-svc returns 200 with updated balances
```

### "Generate weather-aware packing" flow

```
1. PWA invokes "Refresh packing list" on a trip
2. trip-svc → invokes Packing Advisor agent via orchestrator
3. Packing Advisor calls weather-svc MCP for forecast
4. Packing Advisor outputs items[]
5. trip-svc updates Checklist
6. PWA updates view
```

---

## Data ownership rules

| Entity | Owner | Read-only access |
|--------|-------|------------------|
| User | auth-svc | All services via /v1/me cached header |
| Trip, Day, Stop | trip-svc | agent services via MCP |
| Group, Expense, Settlement | group-svc | trip-svc may read group ID; not contents |
| Booking (deep-link record) | trip-svc | aggregator-svc writes via API |
| MediaAsset | media-svc | trip-svc may reference by ID |
| CafePlace | cafe-svc | trip-svc may store cafe ID in Stop |
| WeatherSnapshot | weather-svc | trip-svc reads via MCP |
| PriceQuote | aggregator-svc | not exposed externally |
| Memory entries | memory-svc | agents only |

---

## Identity and auth

- **End user auth**: phone OTP. JWT short-lived (15 min), refresh token (30 days).
- **Service-to-service**: signed JWT or mTLS depending on infra. Both via gateway.
- **Agent → MCP tools**: scoped JWT with allowed-tool list claim.

### Authorisation

- Trip access: owner + members
- Group access: members only
- Media access: group members only (R2 signed URLs short-lived 5 min)
- Admin: separate JWT scope, gated on admin email allowlist

Postgres row-level security (RLS) where feasible.

---

## Caching strategy

| Data | Layer | TTL | Notes |
|------|-------|-----|-------|
| Price quotes (transport, stays) | Postgres + Redis | 30 min | PRD spec. Show "as of" disclaimer. |
| Weather forecasts | Redis | 6 h | Per (lat, lng, date) |
| Café listings | Meilisearch (in-memory) | n/a | Index refreshed daily |
| User session | Redis | 1 h | Token introspection cached |
| Itinerary read | None | n/a | Single read per session, cached client-side |
| Currency FX | Postgres | 24 h | Daily cron from openexchangerates.org |

---

## Background jobs

| Job | Frequency | Service | Notes |
|-----|-----------|---------|-------|
| Café ingest | Daily | cafe-svc | Google Places + manual queue + IG offline |
| Café vibe re-classification | Weekly | cafe-svc | Run new entries through Haiku |
| FX rate refresh | Daily | trip-svc | openexchangerates.org |
| Provider scraper warm | Hourly off-peak | aggregator-svc | Top routes / dates |
| Weather refresh per active trip | 6 h | weather-svc | Only for trips in next 14 days |
| Stale-quote sweeper | 30 min | aggregator-svc | Mark expired |
| Notification batch | 1 min | notif-svc | Group similar notifs |
| Eval suite (offline) | On commit | CI | promptfoo against agent prompts |

Job runner: BullMQ on Redis.

---

## Deployment topology

Two environments: `staging` and `production`. India region (ap-south-1) primary.

### Container hosting options

| Option | Pros | Cons |
|--------|------|------|
| Cloud Run / Fly.io | Serverless, fast, cheap | Cold starts on agent worker hot path |
| AWS ECS Fargate | Standard, scales | More plumbing |
| GKE / EKS | Full control, mesh | Operational overhead, overkill MVP |
| Railway | Simplest, great DX | Less control, vendor lock |

Recommendation: **Fly.io for MVP** (good IN region presence; web socket support good; cost ok). Re-evaluate at 25k MAU.

### Storage

- Postgres: managed (Supabase or Neon). Per-service schema; can split to per-service DB later.
- Redis: managed (Upstash IN region or self-hosted on Fly).
- R2: Cloudflare R2 (zero egress fees critical for media).
- Meilisearch: self-hosted on Fly.

---

## Observability

| Concern | Tool |
|---------|------|
| Distributed tracing | OpenTelemetry → Tempo (Grafana Cloud) |
| Metrics | Prometheus (Grafana Cloud) |
| Logs | Loki (Grafana Cloud) |
| Errors | Sentry |
| Agent traces (token-level) | LangFuse |
| Product analytics | PostHog |
| Uptime | BetterStack |

OTel SDK preconfigured in `packages/otel`. Every service imports it.

---

## Architectural tradeoffs

| Decision | Picked | Alternative | Rationale | Revisit when |
|----------|--------|-------------|-----------|--------------|
| Microservices day-1 | ✅ | Modular monolith | User chose explicitly. Allows polyglot later. | Velocity craters with <3 devs |
| MCP for tools | ✅ | Direct REST from agents | Standard, debuggable, scope auth | If overhead measurable on hot path |
| Per-service DB schema | ✅ | One shared DB | Data ownership clarity, easier independent migrations | Cross-service joins start hurting |
| WebSocket streaming | ✅ | Polling | Token streaming and live group edits need it | Connection cost > benefit |
| pgvector for memory | ✅ | Pinecone or Weaviate | One DB to run, no extra ops | >10M vectors |
| NATS JetStream | ✅ | Kafka, Rabbit, SQS | Right balance of durability and simplicity | Throughput >50k msg/s |
| Public scrape over affiliate APIs | ✅ | Affiliate APIs | User mandate for MVP | Revenue model demands it |
| Fly.io | ✅ | Cloud Run, ECS, GKE | DX, IN region presence | Geo expansion or compliance needs |
| Cloudflare R2 | ✅ | S3 | Egress fees kill "download album" UX | R2 outage tolerance unacceptable |
| Postgres-only DB | ✅ | Add Mongo for itinerary blobs | jsonb suffices, one ops surface | Itinerary doc >1 MB common |

---

## Scale ceilings

Designed for: 10k MAU Year-1. Quick scale steps to 100k MAU Year-2.

| Bottleneck | First sign | Next step |
|-----------|------------|-----------|
| Agent worker concurrency | Plan latency >30s p95 | Scale worker replicas, parallel tool calls |
| Anthropic token budget | Spend exceeds $0.50/plan | Tiered model routing, prompt cache hit-rate audit |
| Postgres connections | Pool exhaustion | PgBouncer, read replica |
| R2 egress | Album download slow | Cloudflare CDN in front |
| Meilisearch QPS | Search >300ms p95 | Shard by city; or move to OpenSearch |
| Notif fan-out | Push delivery lag >30s | Worker pool sharding |

---

## Failure modes and fallbacks

| Failure | Fallback |
|---------|----------|
| Anthropic API down | Show last-known plan; queue regeneration; UI banner |
| Provider scrape blocked | Show deep-link only; mark "price unavailable" |
| OpenWeather down | Use cached forecast; downgrade packing list to generic |
| R2 upload failure | Retry with exponential backoff; client-side staging |
| MCP tool timeout | Agent gets error, retries once with smaller scope |
| Worker crash mid-orchestration | Orchestrator retries; if 2x failure, returns partial plan with banner |
| Database write conflict | Optimistic concurrency; UI shows "refresh and retry" |
| Gateway down | Health page from Cloudflare; status page automated |

---

## Security posture

See [12-risks-and-mitigations.md](12-risks-and-mitigations.md) for full register. Headlines:

- All external input strictly validated via Zod schemas (`packages/shared-types`)
- All scraped content stripped + sandboxed before passing to LLM (prompt-injection defence)
- All AI-output URLs validated against tool result set (hallucination defence)
- No PCI scope (card data never enters our system)
- TLS everywhere, HSTS, secure cookies
- Secrets via Doppler or AWS Secrets Manager
- Postgres RLS for tenant isolation

---

## Future extraction points

If a service needs independent scaling, compliance isolation, or language change:

| Likely first to extract | Reason |
|------------------------|--------|
| BNPL (when un-deferred) | Compliance blast radius |
| Media | Cost surface; possibly own region |
| Cafe ingestion pipeline | Long-running, language-agnostic |
| Agent worker (per agent type) | If one agent dominates load |

Current architecture supports extraction without major refactor.
