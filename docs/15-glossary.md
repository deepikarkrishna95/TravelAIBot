# 15 — Glossary

Domain and technical terminology used across these docs.

---

## Product / domain

| Term | Definition |
|------|-----------|
| Trip | A user-defined travel plan with source, destinations, dates, party size, budget. |
| Itinerary | A versioned snapshot of a Trip's day-by-day plan. Multiple versions exist; one is "active". |
| Day | One day of a trip. Holds an ordered list of Stops. |
| Stop | A single item within a day — transport leg, stay, café, activity, or custom. |
| Budget tier | One of: backpacker, mid-range, premium. Drives default stay tier and transport choice. |
| Stay tier (1–5) | 1: budget hostel/Zostel. 2: mid-range hostel. 3: 3★ hotel. 4: 4–5★ hotel. 5: Airbnb / villa. |
| Group | A set of users collaborating on a Trip. Created from a Trip; one Trip may have one or more groups (usually one). |
| Member | A user's role within a Group (owner / editor / member). |
| Expense | A logged spend entry within a Group, with split rules. |
| ExpenseShare | Per-member portion of an expense. |
| Settlement | Recorded UPI payment from one member to another. |
| Booking | A click-out event from our app to a provider's deep-link. Tracked but not transactional in MVP. |
| Indicative price | A non-authoritative price displayed from cached scrape data. Always disclaimed. |
| Aesthetic café | A user-facing label for cafés tagged by vibe (rooftop, beach shack, specialty coffee, etc.). |
| Vibe | A categorical descriptor for a café's atmosphere. Validated via card sort in research. |
| Lossless media | Photos / videos uploaded without compression. Stored in original quality in R2. |
| Trip Companion | The chat agent that answers Qs during the trip. |
| Plan-share link | A public read-only URL of a Trip itinerary. |
| Tier-1 / Tier-2 city | Indian city classification by population and economic indicators. Tier-1 = top 8 metros; Tier-2 = next ~100. |
| WATG | Weekly Active Trip Groups — the North Star metric. |
| TTFP | Time To First Plan — median seconds from signup to saved plan. |

## Agents and AI

| Term | Definition |
|------|-----------|
| Agent | An LLM-driven actor with a system prompt, scoped tools, and a defined input/output contract. |
| Orchestrator | The supervisor agent. Receives user intent and delegates to workers. |
| Worker agent | A specialist agent invoked by the Orchestrator (Architect, Transport, Stays, Discovery, Budget Optimizer, Packing Advisor, Trip Companion). |
| Delegation | Orchestrator's call to a worker via the `delegate` tool. |
| Tool | A function exposed to an agent, typically via MCP. |
| Tool call | An agent's invocation of a tool with structured arguments. |
| MCP | Model Context Protocol. A standard for exposing tools to LLM agents. |
| MCP server | A service endpoint exposing tools per the MCP spec. |
| MCP client | The agent-side library that talks to MCP servers. |
| Prompt cache | Anthropic's feature that caches prompt prefixes to reduce token cost on repeated calls. |
| System prompt | The role-defining message at the start of an agent's context. |
| Eval / evaluation | Automated testing of agent output against schema, heuristics, and LLM-judge scores. |
| LLM-judge | A separate Claude call that scores another agent's output (used in evals). |
| Trace | A nested record of an agent orchestration: user intent → orchestrator → workers → tools. |
| LangFuse | The trace-and-eval observability tool used for AI-specific metrics. |
| Hallucination | Fabricated output (e.g., a fake URL or operator). |
| Prompt injection | Adversarial content embedded in untrusted input intended to manipulate an agent. |
| Token | A unit of LLM input/output. Cost is metered in tokens. |
| Streaming | Sending output incrementally as the model generates. |
| Cost cap | A hard limit on tokens/dollars per orchestration. |

## Architecture

| Term | Definition |
|------|-----------|
| Microservice | An independently deployable service owning a slice of the domain. |
| Service-per-database | Each microservice owns its own database schema; no cross-service DB reads. |
| BFF | Backend-for-Frontend. A service tailored to a specific UI's needs. (Not used MVP.) |
| Gateway | The edge service that handles auth, rate limiting, and routing. |
| Event bus | The async messaging substrate (NATS JetStream). |
| Idempotency | A request property: repeated submissions produce the same effect. |
| Stale-while-revalidate | Caching pattern: serve stale data while fetching fresh in background. |
| Circuit breaker | A pattern that stops calls to a failing dependency until it recovers. |
| Distributed tracing | Following a request across multiple services using a shared trace ID. |
| OpenTelemetry (OTel) | The standard for distributed tracing, metrics, and logs. |

## Data

| Term | Definition |
|------|-----------|
| Money (type) | A pair of `(amountMinor: int, currency: ISO-4217)`. Always integer. |
| Minor units | The smallest indivisible unit of a currency (paise for INR, cents for USD). |
| FX rate | Foreign-exchange rate; refreshed daily into a versioned table. |
| Postgres | The primary relational database. |
| pgvector | A Postgres extension for vector storage and similarity search. |
| Meilisearch | The full-text + filtered search engine for café data. |
| R2 | Cloudflare's S3-compatible object store (zero egress cost). |
| jsonb | Postgres binary JSON type. |
| RLS | Row-Level Security. Postgres feature for tenant isolation. |
| ULID / cuid2 | Sortable, collision-resistant identifier formats. We use cuid2. |

## User research

| Term | Definition |
|------|-----------|
| Persona | A composite portrait of a target user segment (P1, P2, P3, P4). |
| Screener | A short questionnaire to qualify research participants. |
| Affinity mapping | A synthesis technique grouping observations into themes. |
| Card sort | A research method for validating categorisation taxonomies. |
| Diary study | Longitudinal research where participants record behaviour over time. |
| Reaction test | An interview technique showing a stimulus and capturing user response. |
| Jobs-to-be-done | A framework: what is the user "hiring" the product to do? |
| H1 / H2 / … | Numbered hypotheses to be confirmed or rejected via research. |

## Indian context

| Term | Definition |
|------|-----------|
| INR | Indian Rupee (ISO 4217 code). Default currency MVP. |
| ₹ | Indian Rupee symbol. |
| Paise | 1/100 of a rupee. Money minor units in INR. |
| Tier-1 city | Top metropolitan: Mumbai, Delhi, Bangalore, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad. |
| Tier-2 city | Next-tier cities (Pondicherry, Coimbatore, Kochi, Visakhapatnam, Indore, etc.). |
| UPI | Unified Payments Interface. Real-time inter-bank payments in India. |
| UPI deep-link | The `upi://pay?...` URI format that opens a UPI-capable app pre-filled. |
| GPay / PhonePe / Paytm | Major UPI-capable consumer apps. |
| Zostel | Indian budget hostel chain. Tier-1 stay reference. |
| RedBus | Indian intercity bus aggregator. |
| IRCTC | Indian Railway Catering and Tourism Corporation. The official Indian Railways e-ticketing portal. |
| Ixigo | Indian travel meta-search (trains, flights, buses). |
| Ola / Uber | Cab-hailing apps in India. |
| Yulu | Indian shared bicycle / e-scooter service. |
| Rapido | Indian bike-taxi and auto-rickshaw service. |
| MMT | MakeMyTrip. Major Indian OTA. |
| EMT | EaseMyTrip. Indian OTA. |
| Auto / autorickshaw | Three-wheeled urban taxi common across India. |
| BNPL | Buy Now Pay Later — short-term consumer credit. Module 10 (deferred). |
| RBI | Reserve Bank of India. Regulates BNPL and digital lending. |
| DPDP Act | Digital Personal Data Protection Act 2023 (India). |

## Process / Engineering

| Term | Definition |
|------|-----------|
| ADR | Architecture Decision Record. Markdown doc capturing a major decision and its consequences. |
| Conventional Commits | Commit message format (`feat:`, `fix:`, `refactor:`). |
| Trunk-based development | Short-lived branches merged frequently to `main`. |
| Monorepo | One repo for all apps, services, packages. |
| Turborepo | The monorepo build orchestrator. |
| pnpm workspaces | The package manager and workspace mechanism. |
| CI / CD | Continuous Integration / Continuous Deployment. |
| E2E | End-to-end testing. |
| SLO | Service Level Objective. A target for availability or latency. |
| MTTR | Mean Time To Recovery. |
| SEV-1 / SEV-2 | Incident severity levels. SEV-1 is highest. |

## Acronyms used in these docs

| Acronym | Stands for |
|---------|-----------|
| AI | Artificial Intelligence (LLM-based here) |
| API | Application Programming Interface |
| BNPL | Buy Now Pay Later |
| CDN | Content Delivery Network |
| CTA | Call To Action |
| CTR | Click-Through Rate |
| DAU / MAU / WAU | Daily / Monthly / Weekly Active Users |
| DPO | Data Protection Officer |
| ERD | Entity-Relationship Diagram |
| FCM | Firebase Cloud Messaging |
| FX | Foreign Exchange |
| HSTS | HTTP Strict Transport Security |
| KPI | Key Performance Indicator |
| LLM | Large Language Model |
| LTM | Long-Term Memory |
| MCP | Model Context Protocol |
| MVP | Minimum Viable Product |
| NPS | Net Promoter Score |
| OTA | Online Travel Agency |
| OTP | One-Time Password |
| OWASP | Open Web Application Security Project |
| PCI | Payment Card Industry (compliance scope) |
| PII | Personally Identifiable Information |
| PRD | Product Requirements Document |
| PWA | Progressive Web App |
| RPMU | Revenue Per Monthly User |
| SDK | Software Development Kit |
| SSO | Single Sign-On |
| STM | Short-Term Memory |
| SWR | Stale-While-Revalidate |
| TLS | Transport Layer Security |
| TTL | Time To Live |
| WSS | WebSocket Secure |

---

## Notes

- This glossary is the canonical reference. If a term appears in another doc with a different meaning, fix that doc, not this glossary.
- New terms added during research or build go here within a week of first use.
