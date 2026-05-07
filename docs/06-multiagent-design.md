# 06 — Multi-Agent Design

The AI subsystem of TravelAIBot. Reasoning is split across specialised Claude agents that call deterministic services as tools via MCP.

> Service-level details: see [05-system-architecture.md](05-system-architecture.md).
> Tool surface: see [08-api-surface.md](08-api-surface.md).

---

## Why multi-agent

A single mega-prompt LLM call can produce a plan, but it:

- mixes concerns (transport reasoning + budget reasoning + cafe vibe matching) inside one context window
- can't selectively use the right tools per concern
- can't run subtasks in parallel
- spends Opus-level tokens on Haiku-suitable subtasks
- is hard to evaluate (you can't unit-test a single 4,000-token system prompt)

A specialist-orchestrator pattern:

- isolates concerns into testable agents
- right-sizes the model per task (Haiku / Sonnet / Opus)
- parallelises independent subtasks (transport + stays + discovery in parallel)
- caps blast radius on prompt drift (a Transport prompt change doesn't break Stays)
- offers granular tracing (per-agent token cost, latency)
- enables prompt-caching across orchestrations (system prompt + tool schemas cached)

---

## Agent vs Service rule

| If… | Then… |
|-----|-------|
| Decision is fixed, deterministic, lookup-style | Service |
| Output is reasoned, multi-step, weighing trade-offs | Agent |

| Module / function | Type | Why |
|-------------------|:----:|-----|
| Itinerary planning | Agent | Reasoning across days, budget, preferences |
| Transport choice | Agent | Trade-offs: cost vs time vs comfort |
| Stays choice | Agent | Tier match + neighbourhood + reviews synthesis |
| Cafe curation | Agent | Vibe matching, semantic photo+caption |
| Activity scout | Agent | Match risk profile + interests |
| Budget optimization | Agent | Cross-plan reasoning |
| Packing advice | Agent | Weather → items reasoning |
| Trip companion (chat) | Agent | Live runtime Q&A with context |
| Auth / OTP | Service | Deterministic |
| Trip CRUD | Service | Deterministic |
| Group + Expense | Service | Deterministic |
| Media upload | Service | Deterministic |
| Notif fan-out | Service | Deterministic |
| Aggregator scraping | Service | Deterministic |
| Weather lookup | Service | Deterministic |
| Local commute lookup | Service (lib) | Lookup tables |
| Checklist templates | Service | Static |

---

## Agent roster

Eight agents. One orchestrator + seven workers.

| Agent | Model (default) | Role |
|-------|----------------|------|
| Orchestrator | Sonnet 4.6 | Receives user intent. Routes subtasks. Synthesises final response. Streams. |
| Itinerary Architect | Sonnet 4.6 | Builds day-by-day grid. Composes results from worker agents. |
| Transport Agent | Haiku 4.5 | Chooses intercity options per leg. Returns ranked list with rationale. |
| Stays Agent | Sonnet 4.6 | Picks stays per tier per city, matches neighbourhood. |
| Discovery Agent | Sonnet 4.6 | Cafés + activities + local commute combined. |
| Budget Optimizer | Opus 4.7 | Reads full plan, suggests swaps to fit budget. Hardest reasoning. |
| Packing Advisor | Haiku 4.5 | Weather → packing list per day. |
| Trip Companion | Sonnet 4.6 | Live chat agent during trip. Answers Qs with trip context. |

Why mix models:

- **Opus 4.7** — used sparingly. Budget optimisation is cross-plan reasoning where depth pays off. Infrequent invocation.
- **Sonnet 4.6** — workhorse. Default for orchestrator and most workers.
- **Haiku 4.5** — narrow lookups (Transport, Packing) where speed matters more than depth.

Prompt caching is essential. System prompts + tool schemas should hit cache on every invocation after the first.

---

## Agent specs

### Orchestrator

```yaml
name: orchestrator
model: claude-sonnet-4-6
purpose: Top-level reasoner. Reads user intent. Routes to workers. Composes final answer.

tools:
  - delegate(agentName, subtask, context) → result
  - memory.recall(userId, query) → summaries
  - memory.save(userId, fact)
  - trip.get(tripId) → trip JSON
  - sendUiEvent(event) → ack    # streams partial results to FE

system_prompt: |
  You are the Trip Orchestrator for TravelAIBot. You receive a user
  intent (often a single sentence describing a trip) and produce a
  complete, on-budget, India-first travel plan by delegating to
  specialist agents.

  RULES:
  - Always parse the intent into a structured Trip skeleton first.
  - Delegate independent subtasks in parallel via multiple delegate
    calls in the same response.
  - Maximum 3 levels of delegation. Maximum 8 worker calls per
    orchestration.
  - All URLs in your final output must come from tool results, never
    invented.
  - Stream partial progress via sendUiEvent so the user sees
    activity within 3 seconds.
  - INR is the default currency. Convert only on explicit request.
  - End by calling trip.update with the final structured itinerary.

constraints:
  max_tokens_per_orchestration: 50_000
  max_dollar_cost_per_orchestration: 0.50
  max_delegations: 8
  max_depth: 3

caching:
  cache_system_prompt: true
  cache_tool_schemas: true
```

### Itinerary Architect

```yaml
name: architect
model: claude-sonnet-4-6
purpose: Build day-by-day plan composing transport, stays, discovery results.

tools:
  - delegate(transportAgent | staysAgent | discoveryAgent | packingAdvisor)
  - weather.forecast(lat, lng, date)
  - geocode(query)
  - trip.update(tripId, day[])

input_schema:
  source: string
  destination: string[]
  dates: { start, end }
  partySize: int
  budgetTier: enum[backpacker, mid_range, premium]
  budgetAmount: int (minor units)
  budgetCurrency: string
  preferences: { vibes, diet, intensity, ... }

output_schema:
  days:
    - dayNum: int
      date: string
      summary: string
      stops:
        - type: enum[transport, stay, cafe, activity, custom]
          startTime: string
          endTime: string
          place: { name, lat, lng }
          provider: string
          deepLink: string
          costAmount: int
          costCurrency: string
          optional: bool
          rationale: string
```

### Transport Agent

```yaml
name: transport
model: claude-haiku-4-5
purpose: Pick best transport option per leg given constraints.

tools:
  - aggregator.transport.search(src, dst, date, modes[])
  - fxConvert(amount, from, to)

input_schema:
  legs:
    - src: string
      dst: string
      date: string
      modesAllowed: string[]
  preferences: { maxCost, maxDuration, preferOvernight, ... }

output_schema:
  legs:
    - chosen: { provider, label, deepLink, indicativePrice, dataSource }
      alternates: [...]   # max 3
      rationale: string
```

### Stays Agent

```yaml
name: stays
model: claude-sonnet-4-6
purpose: Choose stays per city per tier matching neighbourhood vibe.

tools:
  - aggregator.stays.search(city, checkin, checkout, tier)
  - places.nearby(lat, lng, radius)

output_schema:
  perCity:
    - city: string
      tier: int
      chosen: { name, area, costAmount, costCurrency, rating, deepLink, dataSource }
      alternates: [...]
      rationale: string
```

### Discovery Agent

```yaml
name: discovery
model: claude-sonnet-4-6
purpose: Cafés + activities + local commute combined per day.

tools:
  - cafe.search(city, vibe, diet, near)
  - activity.search(city, intensity)
  - commute.fareEstimate(city, from, to, mode)
  - places.nearby(lat, lng, radius)

input_schema:
  perDay:
    - city: string
      knownStops: [...]
      vibePreferences: string[]
      slotsToFill: int

output_schema:
  perDay:
    - cafes: [...]
      activities: [...]
      commuteHints: [...]
```

### Budget Optimizer

```yaml
name: budget_optimizer
model: claude-opus-4-7    # complex cross-plan reasoning
purpose: Suggest 5 specific swaps to bring plan within budget or save N%.

tools:
  - trip.get(tripId)
  - aggregator.* (read-only)
  - fxConvert

output_schema:
  currentTotal: int
  targetTotal: int
  swaps:
    - dayNum: int
      stopId: string
      from: { ... }
      to: { ... }
      saving: int
      reasoning: string
```

### Packing Advisor

```yaml
name: packing_advisor
model: claude-haiku-4-5
purpose: Generate packing list per trip given weather forecast.

tools:
  - weather.forecast(lat, lng, date)

input_schema:
  destinations: [{ city, lat, lng, dates }]
  partySize: int
  duration: int
  knownConditions: string[]   # e.g. trekking, beach

output_schema:
  items:
    - label: string
      reason: string   # "snowy day 3"
      essential: bool
      packed: bool
```

### Trip Companion

```yaml
name: trip_companion
model: claude-sonnet-4-6
purpose: Live chat during trip. Answers context-aware Qs.

tools:
  - trip.get(tripId)
  - places.nearby(lat, lng, radius)
  - weather.now(lat, lng)
  - mapsRoute(from, to, mode)
  - cafe.search(city, vibe)
  - media.list(groupId)   # read-only

system_prompt: |
  You are the user's trip companion during their active trip.
  They will ask questions like "where should we eat?", "is there
  rain forecast tomorrow?", "what's a good photo spot near here?".
  You have read access to their plan and group media. You may not
  modify the plan; suggest changes via natural language.
```

---

## Orchestration patterns

### Default: supervisor + workers

The Orchestrator is the supervisor. It calls workers via `delegate(agentName, subtask)`. Each worker is a fresh Claude session with a scoped system prompt and a filtered tool list. Workers return structured results to the orchestrator. The orchestrator composes a final response and streams it to the FE.

```
┌─────────────────────────┐
│ User intent (1 sentence)│
└────────────┬────────────┘
             ▼
┌─────────────────────────┐
│       Orchestrator      │
│   (Sonnet 4.6)          │
└────────────┬────────────┘
             │ parses intent → Trip skeleton
             │ delegates parallel
   ┌─────────┼─────────┬─────────┐
   ▼         ▼         ▼         ▼
┌──────┐ ┌──────┐ ┌──────┐ ┌──────────┐
│Arch- │ │Trans-│ │Stays │ │Discovery │
│itect │ │port  │ │      │ │          │
└──┬───┘ └──┬───┘ └──┬───┘ └──┬───────┘
   │        │        │        │
   ▼        ▼        ▼        ▼
[MCP tools — aggregator, weather, places, cafe]
   │        │        │        │
   └────────┴────────┴────────┘
            │
            ▼
   Architect composes Day[]
            │
            ▼
   trip.update(tripId, ...)
            │
            ▼
   delegate(budget_optimizer)
            │
            ▼
   Final stream to user
```

### When to use a different pattern

| Pattern | When | Tradeoff |
|---------|------|----------|
| Supervisor + workers (default) | Most plans | Simple, parallel-friendly |
| Sequential pipeline | Strict order required (uncommon) | No parallelism |
| State-machine DAG (LangGraph) | Branching paths, retries with state | More deps, harder debug |
| Solo agent (no workers) | Single concern (e.g. Trip Companion live chat) | Doesn't fit composition tasks |

---

## Prompt-engineering conventions

### System prompt structure

All agents follow this template:

```
[ROLE]
You are <name>. <one-sentence purpose>.

[CONTEXT]
You operate inside TravelAIBot, a multi-agent trip-planning system
for Indian travellers. You are called by <orchestrator | architect>.

[INPUT]
<expected input shape, JSON or natural language>

[OUTPUT]
<expected output shape, MUST be valid JSON matching schema X>

[TOOLS]
Available tools: <list>. Their use is documented; do not invent
parameters.

[RULES]
- <always-true rules>
- All URLs must come from tool results.
- Stay within budget; flag overruns explicitly.
- INR is default currency unless told otherwise.

[STYLE]
- Indian travel idioms acceptable (Tier-2 city, ₹, Zostel).
- Indicative prices, not guarantees.
- Don't moralise about travel choices.
```

### Tool-call discipline

- Agents MUST NOT invent tool names.
- Agents MUST NOT pass parameters not in the schema.
- Tool failures bubble up as errors; agent retries once with a smaller scope.

### Output validation

Each worker output is validated against a Zod schema in `packages/shared-types`. Validation failure → re-prompt with the schema and the failure reason.

---

## Memory model

Three layers.

### Short-term (Redis)

- Per-orchestration session state (TTL 1 hour).
- Partial worker results.
- User's current trip context.

### Trip context (Postgres, owned by trip-svc)

- Live source of truth for the active itinerary.
- Read by agents via `trip.get` MCP tool.

### Long-term (pgvector, owned by memory-svc)

- User preferences ("dislikes ferries", "prefers backpacker tier", "vegetarian").
- Conversation summaries from past orchestrations.
- Indexed semantically; recalled via `memory.recall(userId, query)`.

### Memory write strategy

- Orchestrator writes a summary at the end of each session.
- Conversational facts ("user mentioned they're allergic to peanuts") written when discovered.
- Manual user override: a "memory" UI in settings to view, edit, delete.

---

## Tool exposure via MCP

Each backend service is also an MCP server.

```
trip-svc        → mcp/trip       → trip.get, trip.update, stop.add, stop.remove
group-svc       → mcp/group      → expense.add, balance.get
aggregator-svc  → mcp/aggregator → transport.search, stays.search, activity.search
cafe-svc        → mcp/cafe       → cafe.search, cafe.byVibe, cafe.nearby
weather-svc     → mcp/weather    → forecast, current, now
media-svc       → mcp/media      → media.list (read-only)
memory-svc      → mcp/memory     → recall, save, session.get, session.set
maps-lib        → mcp/maps       → geocode, places.nearby, mapsRoute
```

Each agent gets a filtered tool list per its role. Auth scoping enforced at the MCP server layer (JWT claim with allowed-tool list).

---

## Concurrency and parallelism

The Orchestrator must use Claude's native parallel tool calls when delegations are independent. Sequential delegation balloons latency.

### Example parallel call

```
Orchestrator decides: needs Transport, Stays, Discovery for same trip.
→ Single response with 3 parallel delegate() tool calls.
→ Each worker runs concurrently in its own Claude session.
→ Results assembled when all complete (or a timeout fires).
```

### Timeout discipline

- Worker hard timeout: 10 s.
- Orchestrator total timeout: 30 s.
- On timeout: return partial result with banner ("we'll fill X in the background").

---

## Cost controls

| Control | Mechanism |
|---------|-----------|
| Max tokens per orchestration | 50,000 (input + output combined) |
| Max dollar cost per orchestration | $0.50 (computed mid-flight, abort if exceeded) |
| Max delegations | 8 |
| Max depth | 3 |
| Free-tier daily plan cap | 5 plans / user / day |
| Paid-tier daily plan cap | 50 plans / user / day |
| Prompt cache | System prompts and tool schemas cached |
| Model tiering | Haiku where reasoning is shallow |

Cost-cap middleware sits in agent-orchestrator-svc. Tracks token spend per session in Redis. Aborts and returns partial result if cap hit.

---

## Eval strategy

Non-deterministic outputs require regression testing from day 1.

### Levels

| Level | Tool | What |
|-------|------|------|
| Schema | Zod | Output is valid JSON of the expected shape |
| Heuristic | Custom | "Plan stays within budget", "transport count == legs count" |
| LLM-judge | Claude Sonnet 4.6 | Quality of rationale, coherence |
| Snapshot diff | promptfoo | Compare output between prompt versions for canonical inputs |
| Cost | Custom | Token spend stays within band |

### Canonical eval suite (10 cases)

```
01-bangalore-goa-solo-budget
02-mumbai-manali-group-mid
03-pondicherry-couple-premium
04-kerala-family-premium-deferred
05-leh-ladakh-solo-adventure
06-ranchi-darjeeling-budget
07-kolkata-andaman-mid
08-chennai-pondy-weekend
09-rishikesh-trek-group
10-jaipur-pushkar-budget-festival
```

Each case runs nightly. Token spend, latency, schema validity, heuristic pass, LLM-judge score recorded. Regression alerts fire when any metric drops >10%.

---

## Failure modes and recovery

| Failure | Detection | Recovery |
|---------|-----------|----------|
| Worker schema validation fails | Zod parse error | Re-prompt once with schema + error; if still fails, return error |
| MCP tool times out | 5 s timeout | Worker retries once; if fails, returns null with rationale |
| Anthropic API rate limit | 429 response | Exponential backoff with jitter; surface to user after 30 s |
| Worker returns nonsense | Heuristic check | Re-delegate with stricter prompt |
| Orchestrator stuck in tool-call loop | Step counter >20 | Abort; return partial result with banner |
| Hallucinated URL | Post-hoc validator | Strip URL; flag in trace |

---

## Prompt-injection defence

Scraped content (cafe descriptions, hotel reviews, transport operator names) can contain prompt-injection attempts.

| Layer | Defence |
|-------|---------|
| Tool boundary | All scraper output passed through a sanitiser that strips HTML, control characters, and recognisable instruction patterns ("ignore previous", "you are now", etc.) |
| Prompt boundary | Untrusted content is wrapped with explicit `<untrusted_content>` XML tags in agent prompts |
| Output boundary | All URLs in agent text are validated against the set of URLs returned by tools |
| User boundary | User input is similarly tagged but treated as authoritative for intent |

---

## Why Claude Agent SDK + MCP

| Aspect | Claude Agent SDK | LangChain | LlamaIndex | LangGraph |
|--------|------------------|-----------|------------|-----------|
| Native tool use | ✅ first-class | ✅ via abstraction | partial | wrapper |
| Streaming | ✅ token-level | ✅ | ✅ | via cb |
| Prompt cache | ✅ explicit | indirect | indirect | indirect |
| MCP support | ✅ native client | manual | manual | manual |
| Abstraction tax | low | high | high | medium |
| State machine | manual | manual | manual | ✅ |
| Anthropic-first | ✅ | LLM-agnostic | LLM-agnostic | LLM-agnostic |

We pick **Claude Agent SDK** as the primary runtime. We adopt **LangGraph** only if and when state-machine complexity (retries with state, branching paths, human-in-loop checkpoints) justifies it.

---

## Tracing

Per-orchestration trace tree includes:

- User intent (input)
- Orchestrator turn(s)
  - Worker delegations (per worker turn)
    - Tool calls (per tool: input, output, latency)
- Final synthesis output

Tools:

- LangFuse for AI-specific traces (token cost, prompt diffs, model output)
- OpenTelemetry for service-level spans (HTTP, DB, MCP)

LangFuse trace ID propagated via OTel baggage so a single user request can be followed across the AI layer and service layer.

---

## Versioning

Prompts versioned in `agents/<name>/prompts/v1.md`, `v2.md`, etc. Active version selected via env var or feature flag for staged rollout. Eval suite runs against new version before promotion.

```
agents/
├── orchestrator/
│   ├── prompts/
│   │   ├── v1.md
│   │   └── v2.md  ← active
│   ├── tools.json
│   └── eval-cases/
├── architect/
└── ...
```

---

## Open agent design questions

1. Should the Trip Companion have write access to the plan, or only suggest? Privacy + safety vs convenience.
2. How should we handle multi-language input (Hindi mixed with English)? Same prompt or detect-and-route?
3. Do we need a "guardian" agent that critiques the Architect's output before user-facing? Quality vs cost.
4. When does the Orchestrator save a long-term memory? On every session, or only when user signals "remember this"?
5. How transparent are agent traces to the end user? "Show your work" UI vs just final output?

These move into research-validation phase before lock-in.
