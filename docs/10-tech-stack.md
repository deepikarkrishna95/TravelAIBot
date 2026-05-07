# 10 — Tech Stack

Every technology in TravelAIBot, with rationale and alternatives considered.

---

## Stack at a glance

```
Frontend          Next.js 15 + React 19 + TypeScript + Tailwind + shadcn/ui
                  + PWA (next-pwa) + Zustand + TanStack Query
                  + framer-motion

Backend            Node.js 22 LTS + TypeScript
                  + Fastify (HTTP) + tRPC (optional internal) + Zod
                  + WebSocket via @fastify/websocket

Agents            Claude Agent SDK (TypeScript)
                  + Model Context Protocol (MCP)
                  + LangFuse (observability)
                  + promptfoo (eval)

Data              Postgres 16 + Prisma 5 + pgvector
                  + Redis 7 (cache, queue, sessions)
                  + Meilisearch (full-text + filtered cafe search)
                  + Cloudflare R2 (S3-compatible object store)

Infra             Fly.io (compute) + Cloudflare (CDN, DNS, gateway)
                  + GitHub Actions (CI) + Doppler (secrets)
                  + Docker + docker-compose / Tilt (local dev)

Observability     OpenTelemetry → Grafana Cloud (Tempo, Loki, Prometheus)
                  + Sentry + LangFuse + PostHog + BetterStack

Repo              Turborepo + pnpm workspaces + ESLint + Prettier
                  + Vitest (unit) + Playwright (E2E)
                  + Changesets (versioning, future)
```

---

## Frontend

### Framework: Next.js 15

**Why**

- React Server Components for fast first-paint
- App Router with nested layouts fits group/trip nesting
- Built-in PWA story via `next-pwa`
- Excellent TypeScript support
- Best-in-class deployment options

**Alternatives considered**

- Remix — strong, but smaller ecosystem
- SvelteKit — smaller talent pool in IN
- Nuxt — Vue is fine but team likely React

### UI

| Layer | Pick | Why |
|-------|------|-----|
| Component library | shadcn/ui | Copy-paste, fully customisable, headless under the hood |
| Styling | Tailwind CSS | Velocity, no CSS-in-JS overhead |
| Design tokens | CSS variables | Theme-friendly, dark mode ready |
| Animation | framer-motion | Smooth interactive plan editing |
| Charts | Recharts | Budget breakdown visualisations |
| Maps | MapLibre GL JS | Open source, no vendor lock |
| Forms | React Hook Form + Zod | Type-safe, performant |

### State

| Concern | Pick | Why |
|---------|------|-----|
| Server state | TanStack Query | Caching, suspense, optimistic |
| Client state | Zustand | Minimal API, no boilerplate |
| WebSocket | Custom hook over native WebSocket | Direct control of streaming |

### PWA

- `next-pwa` for service worker
- Web app manifest with installable promo
- Offline fallback for last-cached itinerary
- Background sync for queued actions
- Web Push for notifications

### Voice (Could-have)

- Browser SpeechRecognition API
- Defer behind feature flag

---

## Backend (services)

### Runtime: Node.js 22 LTS + TypeScript

**Why**

- Single language across services and frontend (shared types)
- Mature ecosystem, fast iteration
- Native fetch, performance close to Bun
- Stable LTS releases

**Alternatives considered**

- Bun — faster, but less mature ecosystem; revisit at S5+
- Go — better for high-perf services, mostly only justified for aggregator-svc; defer
- Deno — strong but no team familiarity assumed

### HTTP framework: Fastify

**Why**

- Fastest mainstream Node framework
- Schema-driven validation with Zod-via-zod-to-json-schema
- Plugin ecosystem (auth, websockets, OpenAPI)
- TypeScript-first

**Alternatives considered**

- Express — slower, looser
- Hono — minimal, edge-friendly; pick this if Cloudflare Workers becomes preferred runtime
- NestJS — too opinionated for microservices

### Validation: Zod

- Single source of truth for runtime + compile-time types
- Schemas live in `packages/shared-types`
- Used for: API requests/responses, MCP tool schemas, agent output validation, event payloads

### Internal API style

REST with JSON for service-to-service. Could move to tRPC for fully-typed Node-to-Node calls later — not adopted MVP because not all services may stay TS forever.

### MCP server impl

- `@modelcontextprotocol/sdk` (TypeScript)
- Each service exposes MCP server as a sibling endpoint to its REST API

---

## Agent layer

### Claude Agent SDK

```
claude-agent-sdk@latest  (TypeScript)
@anthropic-ai/sdk@latest
@modelcontextprotocol/sdk@latest
```

**Why**

- Native tool use, streaming, prompt caching
- First-class Anthropic features (extended thinking, parallel tool use, citations)
- Cleanest fit for MCP

### Models

| Use | Model | Cost ratio |
|-----|-------|-----------|
| Orchestration, Architect, Stays, Discovery, Companion | claude-sonnet-4-6 | 1× |
| Transport, Packing | claude-haiku-4-5-20251001 | 0.2× |
| Budget Optimizer | claude-opus-4-7 | 5× |

### Embeddings

| Use | Pick | Cost |
|-----|------|------|
| Memory, cafe semantic search | Voyage AI `voyage-3` | mid |
| Fallback | OpenAI `text-embedding-3-small` | low |

Both are 1024-dim — pgvector index sized accordingly.

### Eval

- `promptfoo` for canonical regression suite
- Custom Zod-schema validators
- LangFuse for trace inspection

### Cost control (custom middleware)

- Token spend tracker per session in Redis
- Hard caps enforced
- Sampling for traces (10% by default in prod)

---

## Data layer

### Postgres 16

- Per-service schema (logical separation)
- Managed via Supabase or Neon
- pgvector extension for embeddings
- PostGIS extension for geo queries (cafes near a stop)

### Prisma 5

**Why**

- Type-safe queries
- Migrations
- Studio for inspection

**Alternatives considered**

- Drizzle — lighter, more SQL-friendly; consider if Prisma migrations cause friction
- Kysely — even lighter; consider for hot-path services

### Redis 7

| Use | Lib |
|-----|-----|
| Cache | `ioredis` |
| Queue | `bullmq` |
| Sessions | `ioredis` |
| Rate limit | `@fastify/rate-limit` |
| Pub-sub | `ioredis` (NATS preferred for durable events) |

Managed via Upstash or self-hosted on Fly.

### Meilisearch

- For café search by city + vibe + diet + geo radius
- Fast typo-tolerant search
- Self-hosted on Fly (small footprint)

### Cloudflare R2

- S3-compatible
- Zero egress fees
- Critical for media-svc (lossless album downloads)
- SDK: `@aws-sdk/client-s3` configured for R2 endpoint

### NATS JetStream

- Event bus
- Durable streams, at-least-once delivery
- Lightweight ops vs Kafka
- Self-hosted on Fly

---

## Infra and deployment

### Container hosting: Fly.io

**Why**

- Mumbai region (BOM)
- Per-process scale
- Internal DNS (no service-discovery layer needed)
- Postgres + Redis managed offerings
- Web sockets supported well
- Pricing predictable

**Alternatives considered**

- Cloud Run — fast cold starts, but agent worker latency on cold path
- AWS ECS Fargate — more boilerplate
- Kubernetes (GKE/EKS) — overkill MVP

### CDN and edge: Cloudflare

- DNS, TLS termination
- WAF and bot management
- Workers for gateway (alternative to Kong)
- R2 for storage

### CI/CD: GitHub Actions

- Lint, typecheck, test on every PR
- Build + deploy on merge to `main`
- Per-service Docker builds; cached layers via Buildkit
- `flyctl deploy` per service in matrix

### Secrets: Doppler

- Centralised secrets across staging + prod
- Per-service scoping
- No secrets in env files

**Alternatives considered**: AWS Secrets Manager, GCP Secret Manager — both fine; Doppler better DX for multi-cloud.

### Local dev: Tilt + docker-compose

- All services + Postgres + Redis + NATS up with one command
- Live reload on code change
- Full environment under 90 seconds

---

## Observability

| Layer | Tool | What |
|-------|------|------|
| Metrics | Prometheus → Grafana | Request rate, latency, error rate, DB pool, Redis ops |
| Logs | Loki → Grafana | Structured JSON, OTel-correlated |
| Traces | Tempo → Grafana | OTel spans across services |
| Errors | Sentry | Stack traces, performance |
| AI traces | LangFuse | Per-agent token cost, model output diffs |
| Product analytics | PostHog | Funnel, feature flags |
| Uptime | BetterStack | Public status page + alerts |

OpenTelemetry SDK preconfigured in `packages/otel`. Every service imports it. Single trace ID propagated from gateway through agents to MCP tools.

---

## Repo and tooling

### Monorepo: Turborepo + pnpm workspaces

**Why**

- Fast incremental builds
- Shared dev workflows
- Native pnpm integration

**Alternatives**: Nx, Rush — both fine, more opinionated.

### TypeScript

- Strict mode everywhere
- ESM throughout
- `tsx` or `tsup` for service bundling

### Linting / formatting

- ESLint with `@typescript-eslint`, custom rules in `packages/eslint-config`
- Prettier for formatting
- Pre-commit hook via Husky + lint-staged

### Testing

| Layer | Tool |
|-------|------|
| Unit | Vitest |
| Integration | Vitest + Testcontainers (Postgres, Redis) |
| Contract / API | supertest |
| E2E | Playwright |
| Agent eval | promptfoo + custom scripts |

### Git

- Conventional Commits
- Trunk-based with short-lived feature branches
- PR template with: change summary, screenshots/videos, eval results when prompts change

---

## Versioning conventions

| Item | Rule |
|------|------|
| Public API | URL `/v1`, `/v2` prefix |
| Internal MCP tools | Tool name suffix `_v2` if breaking |
| Prompts | `agents/<name>/prompts/v1.md`, etc. |
| Database | Forward-only Prisma migrations |
| Packages | Synchronous bump (not Changesets MVP) |

---

## Browsers / devices supported

| Browser | Versions |
|---------|----------|
| Chrome / Edge | last 2 |
| Safari | last 2 |
| Firefox | last 2 |
| iOS Safari | last 2 |
| Chrome Android | last 2 |

PWA install supported on all of the above. No legacy browser support.

---

## Why these choices, summarised

| Theme | Pick rationale |
|-------|---------------|
| Single language | Node.js + TypeScript everywhere — shared types, smaller hiring net |
| Anthropic-first | Best tool use, prompt caching, MCP support |
| Minimal vendor lock | Postgres + R2 + Fly are all replaceable |
| Public scrape + deep-link | Matches MVP product decision; no PCI scope |
| OpenTelemetry standard | Future-proofs observability |
| Trunk-based + monorepo | Velocity for small team |
| MCP standard | Tool surface debuggable with Claude Code itself |

---

## Hire-against / community considerations

- TypeScript + Node — large IN talent pool
- Next.js — very large
- Fastify — moderate
- Claude Agent SDK + MCP — small but growing; willing to train
- Fly.io — small but learnable in days
- pgvector — moderate
- Meilisearch — small

No exotic stack choice. Team should be hireable.

---

## What is NOT in the stack

- GraphQL (rejected: complexity unjustified)
- Kubernetes (rejected: ops overhead)
- Microservices in 5 languages (rejected: simplicity)
- Server-side React rendering on Cloudflare Workers (rejected: edge constraints)
- Native mobile (Expo) (deferred post-MVP)
- LangChain (rejected: abstraction tax)
- LlamaIndex (rejected: not needed at MVP)
- Pinecone or Weaviate (rejected: pgvector suffices)

---

## Future stack additions

| When | Add | Replaces |
|------|-----|----------|
| Mobile launch | Expo + EAS | Web-only PWA |
| Cross-LLM portability | Vercel AI SDK or LiteLLM | Direct Anthropic SDK |
| Multi-region | Fly.io multi-region or AWS / GCP | Single-region Fly |
| State machine agents | LangGraph | Tool-call loop |
| Heavy long flows | Temporal | BullMQ |
| Search scale | OpenSearch | Meilisearch |

---

## Open stack questions

1. tRPC for internal RPC over REST — adopt now or wait?
2. Drizzle vs Prisma — switch on first migration friction?
3. MapLibre vs Mapbox vs Google Maps for the maps layer — depends on usage cap concerns
4. Postmark vs Resend for email — both fine; Resend has cleaner DX
5. Doppler vs Infisical for secrets — both fine; Doppler more mature
