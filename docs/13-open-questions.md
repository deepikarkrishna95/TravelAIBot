# 13 — Open Questions

Decisions deferred until research, prototyping, or external information arrives.

---

## Question status

| Status | Meaning |
|--------|---------|
| 🔴 **Blocking** | Must answer before further design |
| 🟠 **Pre-build** | Must answer before scaffolding repo |
| 🟡 **In-build** | Can decide while building, before launch |
| 🟢 **Post-launch** | Can wait until after MVP ships |

---

## Product

### Q-P1 — Persona ratio in primary segments

**Status**: 🟠 Pre-build
**Question**: Are P1 (solo backpacker) and P2 (group organiser) genuinely the dominant target segments, or do P3 (couples) or P4 (families) emerge larger?
**How to answer**: Survey + interview synthesis (research sprint).
**Deciding**: Default UX, copy tone, marketing channel mix.
**Owner**: Product

### Q-P2 — Wedge feature

**Status**: 🟠 Pre-build
**Question**: What's the single most pain-relieving feature that drives initial signup?
**Hypothesis**: AI itinerary generation. Could also be: cafe discovery, group expense, lossless media.
**How to answer**: Research H1, H4 directly; reaction test in interviews.
**Deciding**: Where to put first impression budget.
**Owner**: Product

### Q-P3 — Pricing model

**Status**: 🟡 In-build
**Question**: Free + ads, freemium subscription (₹99 / ₹299), pay-per-plan, or hybrid?
**How to answer**: Survey Q10 + post-launch experiment.
**Deciding**: Auth flow, paywall placement, business model.
**Owner**: Product + Founders

### Q-P4 — Hindi / regional language UI

**Status**: 🟢 Post-launch
**Question**: Required at MVP or post-launch?
**How to answer**: Survey Q13. If >40% mark "required", advance to MVP.
**Deciding**: i18n investment timing.
**Owner**: Product

### Q-P5 — Plan-share UX

**Status**: 🟡 In-build
**Question**: Should the public share link require auth on the recipient side, or be fully open with unguessable token?
**Hypothesis**: Token-only. Lower friction, higher virality.
**Deciding**: Auth complexity for share endpoints.
**Owner**: Product + Security

### Q-P6 — AI plan trust UX

**Status**: 🟠 Pre-build
**Question**: What needs to be on the page for users to trust an AI-generated plan?
**Hypothesis**: Source attribution (which provider, "as of [time]") + edit affordance + budget transparency.
**How to answer**: Reaction test in research sprint (interviews 35-50 min).
**Deciding**: UI density, source-citation strategy, default tier exploration.
**Owner**: Design + Product

---

## Multi-agent / AI

### Q-A1 — Trip Companion write access

**Status**: 🟡 In-build
**Question**: Should the Trip Companion be able to modify the plan, or only suggest?
**Tradeoff**: Convenience vs safety. If users invite a friend, the friend's chat agent could modify the plan unintentionally.
**Recommendation**: Read + suggest only at MVP. Write access post user-research signal.
**Owner**: AI Eng + Product

### Q-A2 — Multi-language input handling

**Status**: 🟡 In-build
**Question**: User types Hindi mixed with English ("Goa jana hai 5 days, ₹8000 budget"). Same prompt or detect-and-route?
**Hypothesis**: Same prompt; Claude handles code-switched input well.
**How to answer**: Eval suite case for Hinglish input.
**Owner**: AI Eng

### Q-A3 — Guardian agent

**Status**: 🟢 Post-launch
**Question**: Add a critique agent that reviews Architect output before user-facing?
**Tradeoff**: Quality vs cost vs latency.
**Decision**: Skip MVP; add only if eval / user feedback shows quality gaps.
**Owner**: AI Eng

### Q-A4 — Memory write triggers

**Status**: 🟡 In-build
**Question**: When does Orchestrator save long-term memory? Every session, or only on user signal?
**Hypothesis**: Auto-save preference signals (currency, budget tier, dietary); user-triggered for explicit "remember this".
**Owner**: AI Eng

### Q-A5 — Agent trace transparency

**Status**: 🟡 In-build
**Question**: Show the user the agent's reasoning ("show your work") or just final output?
**Hypothesis**: Default-collapsed activity log → expandable. Users who want it can see, others ignore.
**Owner**: Design + AI Eng

### Q-A6 — Eval baseline

**Status**: 🟠 Pre-build
**Question**: What constitutes a passing eval score for a new prompt version?
**Hypothesis**:
- Schema validity: 100%
- Heuristic checks: ≥95%
- LLM-judge score: ≥4.0/5
- Token cost: within 10% of baseline
**Owner**: AI Eng

### Q-A7 — Streaming UI granularity

**Status**: 🟡 In-build
**Question**: Stream at token level, agent-step level, or both?
**Recommendation**: Both — token stream within agent turns, plus agent-step events for UI structure.
**Owner**: Frontend + AI Eng

---

## Architecture

### Q-X1 — Microservices rollback option

**Status**: 🟡 In-build
**Question**: At month 2 review, if microservices ops drag is unsustainable, what's the rollback path?
**Plan**: All services share Node + Fastify stack; can be merged into one process behind a Fastify register-plugin pattern. Each service module already exposes init function. Rollback ≤1 sprint.
**Owner**: Eng Lead

### Q-X2 — Internal RPC: REST or tRPC

**Status**: 🟠 Pre-build
**Question**: Stay on REST for service-to-service, or adopt tRPC?
**Tradeoff**: tRPC = full type safety; less portable to non-TS services.
**Recommendation**: REST for inter-service. tRPC for browser ↔ BFF (if BFF emerges).
**Owner**: Eng Lead

### Q-X3 — BFF layer

**Status**: 🟢 Post-launch
**Question**: Add a Backend-for-Frontend service to aggregate calls?
**Decision**: Skip MVP; gateway + direct service calls suffice.
**Owner**: Eng Lead

### Q-X4 — Single Postgres or per-service Postgres

**Status**: 🟠 Pre-build
**Question**: Currently one Postgres instance with per-service schemas. Switch to per-service instances?
**Recommendation**: Single instance, multiple databases (logical isolation). Per-service instances at >25k MAU or compliance need.
**Owner**: Platform

### Q-X5 — Message broker choice

**Status**: 🟠 Pre-build
**Question**: NATS JetStream vs RabbitMQ vs Redis Streams.
**Recommendation**: NATS JetStream — lightweight, durable, simple ops.
**Owner**: Platform

### Q-X6 — WebSocket vs SSE

**Status**: 🟠 Pre-build
**Question**: WebSocket vs Server-Sent Events for streaming.
**Recommendation**: WebSocket. Need bidirectional channel for chat and live group editing.
**Owner**: Frontend + Backend

### Q-X7 — Map provider

**Status**: 🟡 In-build
**Question**: MapLibre + open tiles vs Mapbox vs Google Maps.
**Recommendation**: MapLibre with OpenStreetMap tiles for MVP. Switch to Mapbox if styling needs are heavy.
**Owner**: Frontend

---

## Data

### Q-D1 — Itinerary blob vs normalised

**Status**: 🟡 In-build
**Question**: Itinerary stored as both versioned JSON blob and normalised Day/Stop tables. Single source of truth?
**Recommendation**: Both — blob for snapshot/rollback, normalised for queries. Reconciliation enforced in trip-svc.
**Owner**: Backend

### Q-D2 — Memory consolidation

**Status**: 🟢 Post-launch
**Question**: When does the system summarise multiple memory entries into one? How aggressively?
**Owner**: AI Eng

### Q-D3 — Recurring expenses

**Status**: 🟢 Post-launch
**Question**: Should expense logging support recurring (e.g., shared cab over 3 days)?
**Recommendation**: Skip MVP. Manual re-entry acceptable.
**Owner**: Backend + Product

### Q-D4 — External media linking (Google Photos)

**Status**: 🟢 Post-launch
**Question**: Allow MediaAsset to point to external sources (Google Photos URL) instead of R2?
**Recommendation**: Skip MVP. Lossless promise requires our storage.
**Owner**: Backend + Product

---

## Legal / Compliance

### Q-L1 — Counsel sign-off on scraping

**Status**: 🔴 Blocking
**Question**: Specific go/no-go on scraping each top-tier provider.
**How to answer**: Engage IT/IP counsel; written assessment per provider.
**Deciding**: Whether MVP scraping plan is viable.
**Owner**: Legal + Founders

### Q-L2 — Counsel sign-off on Instagram

**Status**: 🔴 Blocking
**Question**: Is offline scraping of public IG location-tagged posts viable?
**Deciding**: Cafe data pipeline depth.
**Owner**: Legal

### Q-L3 — DPDP Act readiness

**Status**: 🟠 Pre-build
**Question**: Specific obligations under India's DPDP Act 2023 for our user count and data types.
**Deciding**: Privacy policy text, consent flow, data residency.
**Owner**: Legal

### Q-L4 — Brand-name display

**Status**: 🟠 Pre-build
**Question**: Specific UI guidance on displaying provider names + logos.
**Owner**: Legal + Design

### Q-L5 — Affiliate partnerships

**Status**: 🟢 Post-launch
**Question**: When and which affiliate deals to pursue?
**Recommendation**: Top 3 (Booking.com, Skyscanner, MMT) post-launch once usage data justifies negotiation leverage.
**Owner**: Founders

---

## Operations

### Q-O1 — Ops on-call rotation

**Status**: 🟡 In-build
**Question**: Who is on call for production incidents?
**Recommendation**: Eng team rotates weekly post-S3.
**Owner**: Eng Lead

### Q-O2 — Backup + restore drill cadence

**Status**: 🟡 In-build
**Recommendation**: Quarterly restore drill from production backups.
**Owner**: Platform

### Q-O3 — Metric SLOs

**Status**: 🟡 In-build
**Question**: Define formal SLOs for: gateway availability, plan latency, agent success rate, media upload success.
**Recommendation**: Set after first month of telemetry data.
**Owner**: Platform + Eng

### Q-O4 — Customer support tooling

**Status**: 🟡 In-build
**Question**: Where do bug reports and questions go? Email, chat, in-app?
**Recommendation**: In-app bug-report form → Linear; email feedback@ → manual triage; no live chat at MVP.
**Owner**: Product

### Q-O5 — Status page

**Status**: 🟡 In-build
**Question**: Required for MVP or skip until first incident?
**Recommendation**: Required from day 1. BetterStack free tier sufficient.
**Owner**: Platform

---

## Financial

### Q-F1 — Budget for first 12 months

**Status**: 🔴 Blocking
**Question**: What's the runway? Determines: hiring, scope, paid tier cap thresholds, etc.
**Owner**: Founders

### Q-F2 — Burn rate per service

**Status**: 🟡 In-build
**Question**: Cost-per-service tracking and alerting?
**Recommendation**: Tag every Fly.io machine, R2 bucket, Anthropic call with cost-tracking metadata.
**Owner**: Platform + Finance

### Q-F3 — Free tier vs paid tier limits

**Status**: 🟡 In-build
**Question**: 5 plans / day free, 50 / day paid — confirmed?
**Recommendation**: Validated in research; finalise before launch.
**Owner**: Product

---

## Hiring / Team

### Q-T1 — Team size and shape

**Status**: 🔴 Blocking
**Question**: Solo dev, 2-4 people, or larger team?
**Impacts**: Microservices viability (R-02), velocity, parallelism, scope.
**Owner**: Founders

### Q-T2 — Specialty roles

**Status**: 🟠 Pre-build
**Question**: Do we need a dedicated AI engineer, or can a senior generalist cover the agent layer?
**Owner**: Founders + Eng Lead

### Q-T3 — Designer

**Status**: 🟠 Pre-build
**Question**: In-house designer vs contract?
**Recommendation**: Contract for first 3 months (research + initial UI); evaluate in-house need at month 4.
**Owner**: Founders

### Q-T4 — Researcher

**Status**: 🟠 Pre-build
**Question**: Dedicated researcher or PM-led?
**Recommendation**: Contract user researcher for the 2-week sprint; PM owns ongoing.
**Owner**: Founders

---

## Decision log discipline

For every closed question, append entry to `docs/adr/`:

```
ADR-NNN: <Question title>

Status: Accepted | Superseded
Date: YYYY-MM-DD
Decided by: <names>

Context: ...

Decision: ...

Consequences: ...

Alternatives considered: ...
```

---

## Currently blocking everything

These three answers gate further design lock-in:

1. **Q-T1** — Team size
2. **Q-L1 / Q-L2** — Counsel sign-off on scraping (legal viability of MVP)
3. **Q-F1** — Budget / runway

All other questions can be answered in parallel with these.
