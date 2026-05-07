# TravelAIBot — Project Plan

**Code name**: PlanMyTrip
**Type**: AI-driven trip planner for Indian travellers, web-first PWA, multi-agent system
**Stage**: Pre-development. Research and design phase.
**Geo MVP**: India. Multi-currency / global-ready architecture.

---

## What this is

A multi-agent AI app that turns a one-line travel intent ("Bangalore to Goa, 5 days, ₹8000, solo") into a complete day-by-day itinerary with budget breakdown, transport options, tiered stay choices, Instagram-vibe cafes, weather-aware packing, group expense tracking, and lossless media sharing — all with deep-links out to existing booking providers.

Distinct from MakeMyTrip / Google Travel / Wanderlog by:
- India-first data: Indian transport (RedBus, IRCTC, BlaBlaCar), Indian stays (Zostel, hostelworld), local mobility (Ola, Yulu, Rapido)
- Multi-agent reasoning rather than single LLM call
- Vibe-driven discovery (Instagram-sourced cafes/places)
- Group-native design (expenses, media, planning)
- INR budget tiers explicit (backpacker / mid / premium)

---

## Document index

| # | File | Purpose |
|---|------|---------|
| 01 | [Vision & Problem](01-vision-and-problem.md) | Why this exists, who it serves, success metrics |
| 02 | [Modules & Features](02-modules-and-features.md) | All product modules, must/should/could classification |
| 03 | [Personas](03-personas.md) | Target users, motivations, pains |
| 04 | [User Research Plan](04-user-research-plan.md) | Pre-build research: methods, screener, guide, survey |
| 05 | [System Architecture](05-system-architecture.md) | Microservice topology, communication |
| 06 | [Multi-Agent Design](06-multiagent-design.md) | Agent roster, tools, memory, orchestration |
| 07 | [Data Model](07-data-model.md) | Entities, relationships, ERD |
| 08 | [API Surface](08-api-surface.md) | REST, WSS, MCP tool surface |
| 09 | [Third-Party Integrations](09-third-party-integrations.md) | Each external provider, strategy, risk |
| 10 | [Tech Stack](10-tech-stack.md) | All technologies and rationale |
| 11 | [Repo Layout](11-repo-layout.md) | Folder structure, workspace conventions |
| 12 | [Risks & Mitigations](12-risks-and-mitigations.md) | Full risk register |
| 13 | [Open Questions](13-open-questions.md) | Decisions to lock before build |
| 14 | [Success Metrics](14-success-metrics.md) | KPIs, evals, telemetry |
| 15 | [Glossary](15-glossary.md) | Domain terminology |

Diagrams (Mermaid sources): [`diagrams/`](diagrams/)

---

## How to use these docs

- Start with **01-vision** to understand the why.
- Read **03-personas** and **04-research-plan** to ground in user reality before design.
- **05-architecture** + **06-multiagent** describe the system.
- **07-data-model** + **08-api** are the contracts to build to.
- **12-risks** lists everything that can go wrong.
- **13-open-questions** lists what must be decided before lock-in.

Files cross-reference. Update together when a decision changes.

---

## Status snapshot

| Item | State |
|------|-------|
| PRD source | `TravelAIBot.docx` (rough idea + 12 modules) |
| Research | Plan drafted (doc 04). Not yet executed. |
| Architecture | Multi-agent + microservices designed (docs 05, 06) |
| Data model | Drafted (doc 07) |
| Repo | Empty. Scaffolding pending research signals. |
| Affiliate partnerships | None. Public-data + deep-links only. |
| BNPL | Deferred post-MVP. |
| Mobile (Expo) | Deferred. PWA first. |

---

## Decisions locked

1. **Microservices, not monolith** (chosen explicitly despite tradeoffs flagged)
2. **Web-first PWA** (Next.js 15, installable). Native mobile later.
3. **Aggregate + visualize** public information only — no affiliate APIs MVP.
4. **BNPL deferred** to post-MVP (RBI compliance non-trivial).
5. **India MVP**, schema and stack designed for global expansion.
6. **Multi-agent AI** (Claude Agent SDK + MCP tools), 8 agents.
7. **No fixed sprint plan**. Deliverables are research-gated.

---

## Owners (TBD)

| Area | Owner |
|------|-------|
| Product | _TBD_ |
| Design / UX | _TBD_ |
| Frontend | _TBD_ |
| Backend services | _TBD_ |
| Agent / AI | _TBD_ |
| Infra / DevOps | _TBD_ |
| Research | _TBD_ |
| Legal / compliance | _TBD_ |
