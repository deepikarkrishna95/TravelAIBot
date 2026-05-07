# 11 — Repo Layout

Monorepo, pnpm workspaces, Turborepo. All apps, services, agent definitions, shared packages, and infra in one repo.

---

## Top-level structure

```
travelBot/
├── apps/                       # user-facing apps
│   └── web/                    # Next.js 15 PWA
│
├── services/                   # backend microservices (each Dockerfile + entry)
│   ├── auth-svc/
│   ├── trip-svc/
│   ├── group-svc/
│   ├── aggregator-svc/
│   ├── cafe-svc/
│   ├── weather-svc/
│   ├── media-svc/
│   ├── notif-svc/
│   ├── memory-svc/
│   ├── agent-orchestrator-svc/
│   └── agent-worker-svc/
│
├── agents/                     # agent definitions (prompts + tool wiring + evals)
│   ├── orchestrator/
│   ├── architect/
│   ├── transport/
│   ├── stays/
│   ├── discovery/
│   ├── budget-optimizer/
│   ├── packing-advisor/
│   └── trip-companion/
│
├── packages/                   # shared libraries
│   ├── shared-types/           # Zod schemas, DTOs
│   ├── sdk/                    # generated TypeScript client
│   ├── money/                  # Money + FX helpers
│   ├── otel/                   # tracing setup
│   ├── mcp-client/             # shared MCP client config
│   ├── eslint-config/
│   ├── tsconfig/
│   ├── ui/                     # shared shadcn components, design tokens
│   └── eval-harness/           # promptfoo configs, custom evaluators
│
├── infra/                      # IaC + deployment
│   ├── docker-compose.yml      # local dev
│   ├── tilt/                   # Tilt configs
│   ├── fly/                    # Fly.io configs per service
│   ├── github-actions/         # workflow files
│   └── scripts/                # ops scripts (seed, migrate, rotate, ...)
│
├── docs/                       # this folder
│   ├── README.md
│   ├── 01-vision-and-problem.md
│   ├── ...
│   └── diagrams/
│
├── research/                   # populated during research sprint
│   ├── personas-final.md
│   ├── synthesis-report.md
│   └── transcripts/
│
├── .github/                    # PR template, codeowners
├── .vscode/                    # workspace settings
├── package.json                # root, workspace + scripts
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
├── .nvmrc                      # node version
└── README.md                   # repo-level
```

---

## Per-service structure

Every backend service follows the same layout for consistency.

```
services/<svc>/
├── src/
│   ├── index.ts                # entry, starts Fastify server + MCP server
│   ├── routes/                 # REST handlers grouped by feature
│   │   ├── trips.ts
│   │   ├── stops.ts
│   │   └── ...
│   ├── mcp/                    # MCP server tool definitions
│   │   ├── server.ts
│   │   └── tools/
│   ├── domain/                 # business logic, no IO
│   ├── repo/                   # Prisma queries, no business logic
│   ├── events/                 # NATS publishers + consumers
│   ├── plugins/                # Fastify plugins (auth, error handler, etc.)
│   ├── jobs/                   # BullMQ workers
│   └── lib/                    # internal helpers
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── test/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
├── Dockerfile
├── fly.toml
├── package.json
└── tsconfig.json
```

---

## Per-agent structure

Each agent definition is self-contained — prompt, tool list, eval cases.

```
agents/<name>/
├── prompts/
│   ├── v1.md                   # versioned, append-only
│   ├── v2.md                   # active version
│   └── ACTIVE                  # symlink or constant
├── schema/
│   ├── input.zod.ts
│   └── output.zod.ts
├── tools.json                  # MCP tools allowed for this agent
├── eval-cases/
│   ├── 01-bangalore-goa.json
│   ├── 02-mumbai-manali.json
│   └── ...
├── evaluators/                 # custom Zod + heuristic checks
│   └── budget-fits.ts
├── README.md                   # purpose, contract
└── package.json                # if installable as workspace
```

---

## Per-app structure (web)

```
apps/web/
├── app/                        # Next.js App Router
│   ├── (auth)/
│   ├── (app)/
│   │   ├── trips/
│   │   │   ├── [id]/
│   │   │   ├── new/
│   │   │   └── page.tsx
│   │   ├── groups/
│   │   ├── settings/
│   │   └── layout.tsx
│   ├── share/
│   │   └── [token]/page.tsx    # public read-only itinerary
│   └── layout.tsx
├── components/
│   ├── trip/
│   ├── group/
│   ├── media/
│   ├── checklist/
│   └── ui/
├── lib/
│   ├── api/                    # uses @travelbot/sdk
│   ├── ws/                     # WebSocket hooks
│   └── stores/                 # Zustand stores
├── public/
│   ├── manifest.webmanifest
│   ├── icons/
│   └── og/
├── next.config.mjs
├── tsconfig.json
└── package.json
```

---

## Workspace package conventions

### Naming

- Apps: `@travelbot/web`
- Services: `@travelbot/<svc>` (e.g. `@travelbot/trip-svc`)
- Agents: `@travelbot/agent-<name>`
- Packages: `@travelbot/<pkg>` (e.g. `@travelbot/shared-types`)

### Imports

```ts
// Always reference workspace packages by name, never relative
import { TripSchema } from "@travelbot/shared-types";
import { createMcpClient } from "@travelbot/mcp-client";
```

### Internal package versioning

- All workspace packages share `0.1.0` until first release
- No internal package publishing in MVP
- Public SDK package published on first beta

---

## Build pipeline (Turborepo)

`turbo.json` declares the build graph.

```json
{
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"]
    },
    "lint": { "dependsOn": ["^build"] },
    "typecheck": { "dependsOn": ["^build"] },
    "test": { "dependsOn": ["^build"], "outputs": ["coverage/**"] },
    "dev": { "cache": false, "persistent": true }
  }
}
```

CI runs `turbo run lint typecheck test build` — only changed packages rebuild.

---

## Shared package responsibilities

### `@travelbot/shared-types`

- Zod schemas for every API contract, every event, every MCP tool input/output, every agent input/output
- Inferred TypeScript types
- Exports OpenAPI definitions

### `@travelbot/sdk`

- Typed REST client built atop `shared-types`
- WebSocket hook helpers
- Used by `apps/web` and tests

### `@travelbot/money`

- `Money` type + arithmetic
- FX conversion helpers
- Currency formatting per locale

### `@travelbot/otel`

- One `initTelemetry()` call per service entry
- Auto-instruments Fastify, Prisma, ioredis, undici, NATS

### `@travelbot/mcp-client`

- Standard MCP client init for agents
- Logging, retry, timeout config

### `@travelbot/ui`

- Shared shadcn components customised once
- Design tokens (colors, spacing, typography)
- Reused in web and any future Expo app

### `@travelbot/eval-harness`

- promptfoo configs
- Common evaluators (schema validity, budget fits, no-hallucinated-URL, etc.)

---

## Local dev experience

```
git clone …
pnpm install
docker compose up -d         # postgres, redis, nats, meilisearch
pnpm db:migrate              # all per-service migrations
pnpm dev                     # turbo run dev, all services + web

# alternative
tilt up                      # if Tilt configured
```

Auto-reload on code change. All services log to one terminal stream. Trace IDs visible.

---

## Per-PR checks

CI runs:

- Lint
- Typecheck
- Unit tests
- Integration tests (Testcontainers)
- E2E smoke (Playwright, headless)
- Agent eval suite (when prompt files changed)
- Build all containers
- OpenAPI lint

Branch protection on `main`: require all green + 1 review.

---

## Codeowners

```
.github/CODEOWNERS

/services/auth-svc/                @backend
/services/trip-svc/                @backend
/services/agent-*/                 @ai-team
/agents/                           @ai-team
/apps/web/                         @frontend
/infra/                            @platform
/packages/shared-types/            @backend @frontend
/docs/                             @everyone
/research/                         @design @product
```

Adjust to actual team handles.

---

## File-naming conventions

| Kind | Convention | Example |
|------|-----------|---------|
| Routes | kebab-case | `trips-routes.ts` |
| Components | PascalCase | `TripPlannerCanvas.tsx` |
| Utilities | camelCase | `formatMoney.ts` |
| Zod schemas | `<entity>.zod.ts` | `trip.zod.ts` |
| Tests | `<file>.test.ts` | `trip-routes.test.ts` |
| Prompts | `vN.md` | `v2.md` |
| Diagrams | kebab-case `.mmd` | `service-topology.mmd` |

---

## Documentation in code

- README per service: how to run locally, what it owns
- README per agent: purpose, prompt notes, eval coverage
- TSDoc on exported functions (lightly; not every internal helper)
- ADRs (Architecture Decision Records) in `docs/adr/` for major choices that change later

---

## Migration story

When this repo is initialised:

```bash
# Step 1
git init
git remote add origin git@github.com:<org>/travelbot.git

# Step 2
pnpm init
pnpm add -D turbo typescript prettier eslint
# ...scaffold turbo.json, pnpm-workspace.yaml, tsconfig.base.json

# Step 3
mkdir apps services agents packages infra docs research

# Step 4 — create services from a template
pnpm dlx scaffold-svc trip-svc
# (custom scaffolder script in infra/scripts/)
```

Day-1 deliverable: `pnpm dev` brings up gateway + auth + trip + planner with hello-world endpoints.

---

## What goes in `infra/scripts/`

| Script | Purpose |
|--------|---------|
| `seed-cafes.ts` | Seed CafePlace from a CSV |
| `migrate-all.ts` | Run all per-service Prisma migrations |
| `rotate-secrets.ts` | Cycle Doppler tokens |
| `gen-sdk.ts` | Regenerate `@travelbot/sdk` from OpenAPI |
| `bench-orchestrator.ts` | Run agent eval suite locally |
| `r2-cleanup.ts` | Lifecycle review of media |
| `fx-refresh.ts` | Manual FX rate fetch |

---

## Branch and merge strategy

- Default branch: `main`
- Short-lived feature branches: `feat/<issue>-short-name`
- Hotfix branches: `fix/<issue>-short-name`
- No long-running develop branch
- Squash-merge default; rebase ok for one-commit PRs
- No force-push to `main`

---

## Open repo-layout questions

1. Do agent definitions live in `services/agent-worker-svc/agents/` instead of top-level `agents/`? Top-level chosen for visibility.
2. Should `apps/web` get its own repo eventually? Possibly, when build times exceed 5 min.
3. Should research transcripts (PII-bearing) live in this repo at all? Recommendation: separate private repo.
