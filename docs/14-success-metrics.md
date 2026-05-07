# 14 — Success Metrics

KPIs, evaluation criteria, and telemetry plan. Defines what "working" means.

---

## Metric tiers

| Tier | Cadence | Owner | Audience |
|------|---------|-------|----------|
| North Star | Weekly | Founders | All |
| Product KPIs | Weekly | Product | Eng + Design |
| Module KPIs | Monthly | Per-module owner | Per-module team |
| Agent eval metrics | Per-deploy | AI Eng | AI team |
| Engineering metrics | Daily / weekly | Eng Lead | Eng |
| Business metrics | Monthly | Founders | All |

---

## North Star metric

**Weekly Active Trip Groups (WATG)**

> A trip group is "active" if at least 2 members opened the plan or logged an expense within the last 7 days.

```
WATG = COUNT(DISTINCT groupId)
       FROM Member m1
       JOIN Member m2 ON m1.groupId = m2.groupId AND m1.userId <> m2.userId
       WHERE EXISTS (
         SELECT 1 FROM Activity a
         WHERE a.groupId = m1.groupId
           AND a.userId IN (m1.userId, m2.userId)
           AND a.timestamp > NOW() - INTERVAL '7 days'
       )
```

Why this metric:

- Forces value across full lifecycle (planning + during + post-trip), not just signup
- Group-aware (unique to TravelAIBot)
- Hard to game with bots (requires multi-user activity)
- Trends-up = healthy product, trends-down = engagement leak

### Targets

| Period | WATG target |
|--------|-------------|
| Month 1 (post-launch) | 100 |
| Month 3 | 500 |
| Month 6 | 2,000 |
| Year 1 | 5,000 |
| Year 2 | 50,000 |

---

## Product KPIs

| KPI | Definition | Target Yr 1 |
|-----|-----------|-------------|
| Plans generated / week | Distinct trip plans produced via AI orchestration | 10,000 |
| Plan completion rate | % of started plans that reach "saved" or "shared" state | 70% |
| 30-day return rate | % of users who return within 30 days of last visit | 25% |
| Time-to-first-plan (TTFP) | Median seconds from signup to first plan saved | < 180 s |
| % plans with ≥2 members | Plans that became groups | 50% |
| Group invite acceptance rate | % invitees who join | 60% |
| Itinerary edit rate | % plans where user manually edits at least one stop | 40% |
| Booking deep-link CTR | Clicks on Book buttons / plan views | 30% |
| Lossless media uploads / week | Photos+videos uploaded to groups | 5,000 |
| Settle-up actions / week | UPI deeplink clicks from settlement page | 500 |

---

## Module KPIs

### Module 1 — AI Trip Planner

| KPI | Target |
|-----|--------|
| AI plan acceptance rate (no major edits) | 60% |
| Median plan generation latency (p50) | 8 s |
| 95th percentile plan generation latency (p95) | 15 s |
| Plans regenerated within 5 min | <30% (low = good first plan) |
| Token spend per plan | < $0.20 average |
| Hallucination rate (URL or fact) | < 2% |

### Module 2 — Transport

| KPI | Target |
|-----|--------|
| Transport CTR (click out to provider) | 40% |
| Provider scrape success rate | > 80% per provider |
| Cache hit rate | > 70% |

### Module 3 — Stays

| KPI | Target |
|-----|--------|
| Stays CTR | 35% |
| Tier filter usage | > 30% of plans |
| Median stays per plan | ≥ 3 alternates shown per city |

### Module 5 — Cafés

| KPI | Target |
|-----|--------|
| Cafe add-to-itinerary rate | 25% of plans add ≥1 cafe |
| Cafe search → click-out | 40% |
| Vibe filter usage | > 20% |

### Module 6 — Group Expense

| KPI | Target |
|-----|--------|
| % groups that log ≥1 expense | 60% |
| Median expenses per group | 8 |
| % settlements via UPI deeplink | 70% of owed amounts |

### Module 7 — Checklists

| KPI | Target |
|-----|--------|
| Packing list checked items | ≥ 60% of items |
| Custom checklist created | 30% of trips |

### Module 8 — Activities

| KPI | Target |
|-----|--------|
| Activity add-to-itinerary rate | 20% of plans |
| Activity CTR | 30% |

### Module 9 — Group Media

| KPI | Target |
|-----|--------|
| % groups uploading ≥10 media | 40% |
| Avg media per active group | 50 items |
| Album download (ZIP) | 25% of completed trips |
| Quota exhaustion rate | < 5% |

---

## Agent eval metrics

Run per deploy of any prompt change.

### Per-agent metrics

| Metric | Threshold |
|--------|-----------|
| Schema validity | 100% |
| Heuristic checks pass | ≥ 95% |
| LLM-judge score | ≥ 4.0 / 5 |
| Token cost vs baseline | within 10% |
| Latency vs baseline | within 20% |

### Heuristic checks

- Architect: total cost ≤ user budget + 10%
- Architect: stops per day in [3, 8]
- Architect: total transport time ≤ 50% of trip duration
- Transport: response includes ≥1 option per leg
- Stays: at least 2 alternates per city
- Discovery: cafés count == days × 1.5 to 3
- Budget Optimizer: each swap reduces cost; combined savings ≥ 5%
- All agents: every URL in output appears in tool result set

### Canonical eval cases (10)

```
01-bangalore-goa-solo-budget
02-mumbai-manali-group-mid
03-pondicherry-couple-premium
04-leh-ladakh-solo-adventure
05-ranchi-darjeeling-budget
06-kolkata-andaman-mid
07-chennai-pondy-weekend
08-rishikesh-trek-group
09-jaipur-pushkar-budget-festival
10-edge: hinglish-input-mumbai-goa
```

Run nightly + on every prompt commit. Trace recorded in LangFuse with full prompt + output.

### Regression alert

Slack channel `#agent-evals`. Alert when:
- Schema validity < 100%
- Heuristic pass rate drops > 10%
- Token cost rises > 10%
- LLM-judge score drops > 0.2

---

## Engineering metrics

| KPI | Target |
|-----|--------|
| Service uptime | ≥ 99.5% |
| Gateway p95 latency | < 200 ms |
| WSS connection success rate | > 99% |
| Failed deploys / week | < 1 |
| Deploy frequency | Daily during build phase |
| Time from commit → prod | < 30 min |
| Test coverage (services) | ≥ 70% lines |
| Test coverage (agents — eval cases) | All 10 canonical cases pass |
| Active incidents per week | 0 SEV-1, < 2 SEV-2 |
| MTTR (median) | < 60 min |
| Open critical bugs | 0 |

---

## Cost metrics (financial)

| KPI | Target Yr 1 | Owner |
|-----|-------------|-------|
| Anthropic spend per MAU | < $0.30 | AI Eng |
| Anthropic spend per plan | < $0.20 | AI Eng |
| R2 storage per active group | < 50 GB avg | Media Eng |
| Total cloud spend / month | < $5,000 at 10k MAU | Platform |
| Cost per signup | < $5 | Growth |

---

## Telemetry plan

### Events captured

#### User-level

```
user.signup
user.login
user.logout
user.profile.updated
```

#### Trip-level

```
trip.created
trip.regenerate.requested
trip.regenerate.completed
trip.regenerate.failed
trip.shared
trip.opened
trip.completed
trip.deleted
```

#### Itinerary editing

```
stop.added
stop.edited
stop.removed
day.reordered
itinerary.regenerated_partial
```

#### Group / expense

```
group.created
group.member.invited
group.member.joined
expense.added
expense.edited
settlement.created
settlement.upi_clicked
```

#### Booking deeplinks

```
booking.deeplink.clicked
  - tripId, type, providerName, deepLink
```

#### Media

```
media.upload.started
media.upload.completed
media.upload.failed
media.album.opened
media.zip.downloaded
```

#### Agents

```
agent.orchestration.started
agent.orchestration.completed
agent.orchestration.failed
agent.delegation
agent.tool_call
agent.cost_capped
```

### Where events go

| Event class | System |
|-------------|--------|
| Product analytics | PostHog |
| AI / agent traces | LangFuse |
| App-level metrics | Prometheus |
| Errors | Sentry |
| Logs | Loki |
| Distributed traces | Tempo |

PostHog session recording disabled by default; opt-in for users who consent.

### Standard event schema

```ts
{
  eventType: string,           // "trip.created"
  userId: string | null,       // anonymous if pre-auth
  sessionId: string,
  traceId: string,             // OTel trace
  timestamp: ISO 8601,
  props: Record<string, any>,  // event-specific
  context: {
    appVersion, locale, currency, deviceType
  }
}
```

---

## Dashboards

### Founders dashboard (weekly)

- WATG (north star)
- New signups / week
- Plans generated / week
- Group conversion rate
- 30-day retention
- Total cloud spend / week

### Eng dashboard (daily)

- Service uptime
- p95 latency per service
- Error rate per service
- Deploys / day
- Open incidents

### AI dashboard (daily)

- Plans generated / day
- Token spend / day
- Cache hit rate
- Per-agent latency p95
- Eval pass rate

### Provider dashboard (daily)

- Per-provider scrape success rate
- Cache hit rate per provider
- p95 latency per provider
- Provider failures / day

---

## A/B testing framework (post-MVP)

Setup:

- PostHog feature flags
- Server-side flag eval (consistent across services)
- Statistical significance threshold: 95% CI
- Minimum sample size: 1,000 per arm before reading

Initial experiment ideas:

- Default budget tier (backpacker vs auto-detect from intent)
- Single plan vs 3-plan comparison view
- Show agent activity log vs hide
- Different onboarding copy for P1 vs P2
- UPI deeplink button placement

---

## Quality criteria — pre-launch

Hard gate before launch:

| Criterion | Pass |
|-----------|------|
| All canonical agent eval cases pass | Schema 100%, heuristic ≥ 95% |
| End-to-end E2E flow green in staging | All Playwright passes |
| Provider success rate (top 5) | ≥ 80% over a week |
| Plan p95 latency in staging | < 15 s |
| Auth + OTP works for IN numbers | Tested with 10 numbers |
| Privacy policy + ToS approved | Counsel signoff |
| DPDP Act compliance | Counsel signoff |
| Backup + restore drill | Successful |
| On-call rotation set | Documented |

---

## Quality criteria — first 30 days post-launch

Trigger pause / hot-fix if:

- p95 plan latency > 25 s sustained
- Crash-free session rate < 98%
- Provider success rate < 60% sustained for any top-5 provider
- Anthropic spend exceeds budget × 1.5
- Hallucinated URL rate > 5% (caught by validator)
- Critical security finding

---

## Reporting cadence

| Cadence | Output |
|---------|--------|
| Daily | Eng + AI dashboards reviewed by leads |
| Weekly | WATG + KPI roundup email |
| Monthly | All-team review meeting; module KPIs presented |
| Quarterly | Strategy review; metric targets revisited |

---

## Anti-metrics

Metrics we explicitly do NOT optimise for, because they push behaviour the wrong way:

- **Time on site** (we want users to plan and leave, not browse)
- **Total notifications sent** (we want utility, not spam)
- **Total plans generated** (we want completed plans, not throwaway)
- **DAU only** (without engagement layer; misses our value prop)

---

## Open metrics questions

1. Should we track booking conversion via UTM-tagged deep-links and pixel match? Privacy implications.
2. Net Promoter Score (NPS) at MVP, or wait?
3. App Store / Play Store ratings (n/a until Expo).
4. Press / share-of-voice tracking (post-MVP).
