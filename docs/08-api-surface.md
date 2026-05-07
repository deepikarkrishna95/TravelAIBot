# 08 — API Surface

External (gateway → frontend / public) and internal (service-to-service, MCP) APIs.

> Contracts live in code at `packages/shared-types` (Zod schemas) and `packages/sdk` (typed client).

---

## Conventions

| Aspect | Rule |
|--------|------|
| Versioning | URL prefix `/v1`. Breaking changes → `/v2`. |
| Auth | JWT in `Authorization: Bearer <token>` header. Refresh-token cookie for web. |
| Body | JSON only. No form-encoded. |
| Pagination | Cursor-based: `?cursor=...&limit=20`. Default 20, max 100. |
| Errors | `{ error: { code, message, details? } }`. HTTP status reflects category. |
| Idempotency | `Idempotency-Key` header on POST that retries. |
| Date format | ISO 8601 with timezone (`2026-04-01T10:30:00+05:30`). |
| Currency | Money as `{ amountMinor: int, currency: "INR" }`. |
| Trace propagation | OpenTelemetry standard headers. |

---

## Error format

```json
{
  "error": {
    "code": "TRIP_NOT_FOUND",
    "message": "Trip with id abc123 not found.",
    "details": { "tripId": "abc123" },
    "traceId": "trace-id-xyz"
  }
}
```

Standard error codes:

| Code | HTTP | Meaning |
|------|:----:|---------|
| `UNAUTHENTICATED` | 401 | No or invalid token |
| `FORBIDDEN` | 403 | Token valid, action not allowed |
| `NOT_FOUND` | 404 | Entity does not exist |
| `VALIDATION_ERROR` | 400 | Body fails Zod schema |
| `RATE_LIMITED` | 429 | Per-user rate limit exceeded |
| `CONFLICT` | 409 | Optimistic concurrency or unique violation |
| `UPSTREAM_FAILED` | 502 | Provider call failed |
| `AGENT_BUDGET_EXCEEDED` | 402 | Token / cost cap hit |
| `INTERNAL` | 500 | Unhandled |

---

## Authentication endpoints

```
POST   /v1/auth/otp/send
       body:  { phone: "+91..." }
       resp:  { sent: true, expiresInSec: 300 }

POST   /v1/auth/otp/verify
       body:  { phone, code }
       resp:  { accessToken, refreshToken, user }

POST   /v1/auth/refresh
       body:  { refreshToken }
       resp:  { accessToken, refreshToken }

POST   /v1/auth/logout
       resp:  204

GET    /v1/me
       resp:  { id, phone, name, email, locale, currency, prefs }

PATCH  /v1/me
       body:  { name?, email?, locale?, currency?, prefs?, upiId? }
       resp:  { ...user }
```

---

## Trip endpoints

```
POST   /v1/trips
       body:  {
         title, source, destinations[], startDate, endDate,
         partySize, budget: { amountMinor, currency }, budgetTier
       }
       resp:  { trip }

GET    /v1/trips
       query: status?, cursor?, limit?
       resp:  { trips, nextCursor }

GET    /v1/trips/:id
       resp:  { trip, itinerary }

PATCH  /v1/trips/:id
       body:  partial trip update
       resp:  { trip }

DELETE /v1/trips/:id
       resp:  204

POST   /v1/trips/:id/regenerate
       body:  { reason?, hints? }    -- triggers orchestrator
       resp:  202 Accepted
       (subscribe to WS for streamed result)

GET    /v1/trips/:id/itineraries
       resp:  { versions: [{ id, version, generatedBy, createdAt }] }

POST   /v1/trips/:id/itineraries/:versionId/restore
       resp:  { trip }

POST   /v1/trips/:id/share
       resp:  { url, expiresAt }

GET    /v1/trips/share/:token
       resp:  { trip, itinerary }   -- public read-only
```

---

## Itinerary editing

```
POST   /v1/trips/:id/days/:n/stops
       body:  { type, placeName, placeLat?, placeLng?, startTime?, endTime?,
                costAmount?, costCurrency?, optional?, meta? }
       resp:  { stop }

PATCH  /v1/stops/:id
       body:  partial stop update
       resp:  { stop }

DELETE /v1/stops/:id
       resp:  204

POST   /v1/trips/:id/days/:n/reorder
       body:  { stopIds: [string] }
       resp:  { day }

POST   /v1/trips/:id/reorderDays
       body:  { dayIds: [string] }
       resp:  { trip }

POST   /v1/stops/:id/toggle-optional
       resp:  { stop }
```

---

## Aggregator endpoints (cached, indicative)

```
GET    /v1/transport
       query: src, dst, date, modes[]?, sort?
       resp:  { results: [{ provider, label, indicativePrice, deepLink, dataSource, fetchedAt, ttlSec }] }

GET    /v1/stays
       query: city, checkin, checkout, tier?, minPrice?, maxPrice?, sort?
       resp:  { results }

GET    /v1/commute
       query: city, fromQ?, toQ?
       resp:  { modes: [{ mode, perKmRate?, flatFare?, hours, deepLink? }] }

GET    /v1/cafes
       query: city, vibe[]?, diet[]?, near?lat,lng, radius?
       resp:  { results }

GET    /v1/activities
       query: city, intensity?, category?
       resp:  { results }

GET    /v1/weather
       query: lat, lng, date
       resp:  { date, summary, tempMin, tempMax, conditions, raw }
```

All return `dataSource: "PUBLIC_API" | "PUBLIC_SCRAPE" | "CACHED" | "MANUAL"` for transparency.

---

## Group + expense endpoints

```
POST   /v1/trips/:id/groups
       resp:  { group }

POST   /v1/groups/:id/invite
       resp:  { inviteUrl, code }

POST   /v1/groups/join
       body:  { code }
       resp:  { group }

GET    /v1/groups/:id
       resp:  { group, members }

GET    /v1/groups/:id/dashboard
       resp:  {
         members,
         totalsByMember,
         balances,                        -- who owes whom (minimised set)
         recentExpenses
       }

POST   /v1/groups/:id/expenses
       body:  {
         paidById, amount: { amountMinor, currency },
         category, description?, splitMode, shares
       }
       resp:  { expense }

GET    /v1/groups/:id/expenses
       query: cursor?, category?
       resp:  { expenses, nextCursor }

PATCH  /v1/expenses/:id
       body:  partial
       resp:  { expense }

DELETE /v1/expenses/:id
       resp:  204

GET    /v1/groups/:id/balances
       resp:  { balances: [{ from, to, amountMinor, currency }] }

POST   /v1/groups/:id/settlements
       body:  { fromUserId, toUserId, amountMinor, currency }
       resp:  { settlement, upiDeepLink }     -- upi:// link

PATCH  /v1/settlements/:id
       body:  { upiTxnRef }
       resp:  { settlement }
```

---

## Checklist endpoints

```
GET    /v1/trips/:id/checklists
       resp:  { checklists }

POST   /v1/trips/:id/checklists
       body:  { kind, title, isShared, items? }
       resp:  { checklist }

PATCH  /v1/checklists/:id
       body:  partial
       resp:  { checklist }

DELETE /v1/checklists/:id
       resp:  204

POST   /v1/checklists/:id/items
       body:  { label, reason?, essential? }
       resp:  { item }

PATCH  /v1/checklist-items/:id
       body:  { packed?, label?, essential? }
       resp:  { item }

DELETE /v1/checklist-items/:id
       resp:  204

POST   /v1/trips/:id/packing/regenerate
       resp:  202 Accepted     -- triggers Packing Advisor agent
```

---

## Media endpoints

```
POST   /v1/groups/:id/media/presign
       body:  { fileName, mime, sizeBytes, sha256, takenAt? }
       resp:  {
         uploadId,
         parts: [{ partNumber, url, expiresAt }],
         completeUrl
       }

POST   /v1/groups/:id/media/complete
       body:  { uploadId, parts: [{ partNumber, etag }] }
       resp:  { media }

GET    /v1/groups/:id/media
       query: dayNum?, cursor?, limit?
       resp:  { media, nextCursor }

GET    /v1/media/:id/url
       resp:  { url, expiresAt }     -- signed R2 url

DELETE /v1/media/:id
       resp:  204

GET    /v1/groups/:id/media/album.zip
       resp:  application/zip stream
```

---

## Notifications endpoints

```
GET    /v1/notifications
       query: cursor?, unreadOnly?
       resp:  { notifications, nextCursor }

POST   /v1/notifications/read-all
       resp:  204

PATCH  /v1/notifications/:id/read
       resp:  { notification }

POST   /v1/devices/web-push
       body:  { endpoint, keys }       -- VAPID
       resp:  { device }
```

---

## Admin endpoints

Gated on admin scope JWT.

```
GET    /v1/admin/orchestrations
       query: status?, since?
       resp:  { orchestrations }

POST   /v1/admin/orchestrations/:id/abort
       resp:  204

GET    /v1/admin/users/:id
       resp:  { user, trips, totalSpend }

POST   /v1/admin/users/:id/quota
       body:  { dailyPlanCap, mediaQuotaGb }
       resp:  { user }
```

---

## WebSocket protocol

Endpoint: `/ws` (gateway forwards to agent-orchestrator-svc).

### Connection

Upgrade with `Authorization: Bearer <token>` query param or header. On accept, server sends:

```
{ "type": "connected", "userId": "..." }
```

### Subscribe

```
→ { "type": "subscribe", "channel": "trip:abc123" }
← { "type": "subscribed", "channel": "trip:abc123" }
```

Channels: `trip:<id>`, `group:<id>`.

### Plan a trip (token-streamed)

```
→ {
    "type": "plan",
    "tripId": "abc",
    "intent": "Bangalore to Goa, 5 days, ₹8000, solo"
  }

← { "type": "plan.started", "orchestrationId": "orc_..." }
← { "type": "agent.delegate", "agent": "architect", "subtask": "..." }
← { "type": "agent.delegate", "agent": "transport", "subtask": "..." }
← { "type": "agent.tool_call", "agent": "transport", "tool": "transport.search" }
← { "type": "agent.partial", "data": { "day": 1, "stops": [...] } }
← { "type": "agent.partial", "data": { "day": 2, "stops": [...] } }
← { "type": "plan.completed", "tripId": "abc", "itineraryVersion": 2 }
```

### Errors

```
← { "type": "error", "code": "AGENT_BUDGET_EXCEEDED", "message": "..." }
```

### Group live edit (for collaborative editing — optional MVP)

```
→ { "type": "edit", "stopId": "...", "patch": { "startTime": "10:30" } }
← { "type": "edit.applied", "stopId": "...", "by": "userId" }
```

### Trip Companion chat

```
→ { "type": "chat", "tripId": "abc", "message": "Where should we eat tonight?" }
← { "type": "chat.tokens", "delta": "Based on your day-3..." }
← { "type": "chat.done", "messageId": "msg_..." }
```

---

## MCP tool surface

Each backend service exposes an MCP server. Tool names are global within the agent runtime; each agent's allowed-tool list is filtered.

### `mcp/trip` (trip-svc)

| Tool | Input | Output | Notes |
|------|-------|--------|-------|
| `trip.get` | `tripId` | full Trip | |
| `trip.update` | `tripId, partial` | Trip | only certain fields editable by agents |
| `trip.itinerary.create` | `tripId, days[]` | Itinerary | creates a new version |
| `stop.add` | `dayId, stop` | Stop | |
| `stop.remove` | `stopId` | void | |
| `itinerary.versions.list` | `tripId` | versions[] | |

### `mcp/group` (group-svc)

| Tool | Input | Output | Notes |
|------|-------|--------|-------|
| `expense.add` | `groupId, expense` | Expense | not used by Architect; only Trip Companion |
| `balance.get` | `groupId` | balances[] | read-only |

### `mcp/aggregator` (aggregator-svc)

| Tool | Input | Output |
|------|-------|--------|
| `transport.search` | `src, dst, date, modesAllowed[]` | results[] |
| `stays.search` | `city, checkin, checkout, tier?` | results[] |
| `activity.search` | `city, intensity?, category?` | results[] |

### `mcp/cafe` (cafe-svc)

| Tool | Input | Output |
|------|-------|--------|
| `cafe.search` | `city, vibe[]?, diet[]?` | results[] |
| `cafe.byVibe` | `city, vibe` | results[] |
| `cafe.nearby` | `lat, lng, radius` | results[] |

### `mcp/weather` (weather-svc)

| Tool | Input | Output |
|------|-------|--------|
| `weather.forecast` | `lat, lng, date` | forecast |
| `weather.current` | `lat, lng` | current |
| `weather.now` | `lat, lng` | current (alias for Trip Companion) |

### `mcp/media` (media-svc)

| Tool | Input | Output | Notes |
|------|-------|--------|-------|
| `media.list` | `groupId, dayNum?` | media[] | read-only; only Trip Companion |

### `mcp/memory` (memory-svc)

| Tool | Input | Output | Notes |
|------|-------|--------|-------|
| `memory.recall` | `userId, query` | summaries[] | semantic search |
| `memory.save` | `userId, text, kind` | void | |
| `memory.session.get` | `sessionId` | state | |
| `memory.session.set` | `sessionId, key, value` | void | |

### `mcp/maps` (maps lib)

| Tool | Input | Output |
|------|-------|--------|
| `geocode` | `query` | { lat, lng, components } |
| `places.nearby` | `lat, lng, radius, category?` | places[] |
| `mapsRoute` | `from, to, mode` | { duration, distance, steps[] } |

### `delegate` (orchestrator-only)

| Tool | Input | Output |
|------|-------|--------|
| `delegate` | `{ agentName, subtask, context }` | structured result |

---

## Rate limits

| Scope | Limit | Notes |
|-------|-------|-------|
| Per IP, anonymous | 20 req / min | Mostly auth endpoints |
| Per user, authenticated | 60 req / min | Burst 10 |
| Per user, /regenerate | 5 / day free, 50 / day paid | Cost cap |
| Per user, WS connections | 3 concurrent | Avoid abuse |
| Provider scrape | per-provider quotas (see [09-third-party-integrations.md](09-third-party-integrations.md)) | |

Implemented in Redis at gateway with sliding-window counter.

---

## Webhooks (in)

For deferred BNPL flows:

```
POST   /v1/hooks/lazypay
POST   /v1/hooks/zestmoney
```

Out of MVP. Path documented for future continuity.

---

## SDK

Generated TypeScript SDK in `packages/sdk` consumed by:

- Web app
- Future Expo app
- Internal admin dashboards
- Tests

```ts
import { TravelAIBotClient } from "@travelbot/sdk";

const client = new TravelAIBotClient({ baseUrl, getToken });

const trip = await client.trips.create({ ... });
client.trips.regenerate(trip.id);

const ws = client.ws.subscribe(`trip:${trip.id}`);
ws.on("plan.completed", () => { ... });
```

---

## OpenAPI

OpenAPI 3.1 spec generated from Zod schemas via `zod-to-openapi`. Served at `/v1/openapi.json` for dev tooling. Regenerated on every PR.

---

## Versioning policy

- Additive changes (new fields, endpoints) — non-breaking, no version bump.
- Field type changes — breaking, requires `/v2` and dual-version support during transition.
- Field removal — deprecation header for 90 days, then removal in next major.
- Internal MCP tools follow same policy.

---

## Open API questions

1. WebSocket vs SSE for token streaming? (WSS picked; SSE simpler but no client→server channel.)
2. GraphQL for read endpoints? (No for MVP; complexity not justified.)
3. Public read API for the share link — should it require an unguessable token only, or also auth? (Token-only for MVP.)
4. Webhook secret rotation policy (relevant only when BNPL un-deferred).
