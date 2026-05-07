# 01 — Vision & Problem

## Vision

A trip planning copilot that turns a one-line travel intent into a complete, bookable, group-aware, India-first plan in under 60 seconds — and stays useful from inspiration through to the trip itself.

## One-line pitch

> "Tell us where, when, who, and how much. We'll plan it. You decide."

## Problem statement

Indian leisure travellers — solo backpackers and small groups in particular — currently stitch a trip together across 8–12 tools:

- **Discovery**: Instagram saves, Reddit (r/IndiaTravel), YouTube vlogs, friend recommendations
- **Research**: Google Maps, blog posts, Tripadvisor reviews
- **Pricing**: MakeMyTrip / EaseMyTrip / Skyscanner / RedBus / IRCTC / Booking.com / Zostel / Airbnb
- **Coordination**: WhatsApp groups, Google Sheets, Notion docs
- **Settlement**: Splitwise, GPay
- **Memory**: WhatsApp media (which compresses), Google Photos

The result is a high-friction process where the user's vibe-driven inspiration (Instagram saves, reels) rarely makes it into the final plan because translating "this looks nice" into "I have a flight, hotel, and route to it" requires manual work most people abandon.

Existing trip planners (Wanderlog, Layla, Mindtrip, Roam) underserve India because they:

1. Lack Indian transport coverage (RedBus, IRCTC, BlaBlaCar, Quickride)
2. Lack budget hostel coverage (Zostel, hostelworld India inventory is thin)
3. Don't know about local mobility (Ola autos, Yulu, Rapido, metro passes)
4. Treat groups as an afterthought — single-user accounts, no shared expenses
5. Don't bridge Instagram-vibe discovery to bookable inventory
6. Default to USD pricing and Western booking deeplinks

## Goals

### Year 1

- 10,000 monthly active users
- 70% of users complete a generated plan to the "shareable" state
- 50% of group plans get a second member to join
- AI plan generation: p95 < 15 seconds end-to-end
- 30% of trips return for a second plan within 90 days

### Year 2

- 100,000 monthly active users
- Affiliate revenue path validated (~$1 RPMU)
- Multi-currency (3+ currencies live, but India still 80%+ of usage)
- Native mobile app (Expo) launched
- BNPL re-evaluated based on user demand signal

## Non-goals

- **Becoming a booking engine.** We deep-link to existing OTAs. No PCI-scope payment flow.
- **Western markets in MVP.** Architecture supports them; product copy and inventory do not.
- **Travel agent business.** No human-in-the-loop concierge.
- **Hotel meta-search at scale.** Aggregation is light-touch; we're a planner that surfaces options, not a price-comparison engine.
- **Social network.** Group features serve the trip, not standalone friending.

## North Star metric

**Weekly Active Trip Groups** — a trip group is "active" if at least 2 members opened the plan or logged an expense in the last 7 days.

This metric forces the product to deliver value across the full trip lifecycle (planning → during-trip → post-trip), not just at the planning moment.

## Differentiators

| Dimension | Existing tools | TravelAIBot |
|-----------|---------------|-------------|
| India transport coverage | Patchy or absent | First-class (RedBus, IRCTC, Ixigo, BlaBlaCar) |
| Budget hostel tier (Zostel) | Absent | Tier-1 in 5-tier stays model |
| Local mobility (Ola/Yulu/Rapido) | Absent | Built-in module |
| Instagram-vibe café layer | Absent | Curated + searchable |
| Group expenses + UPI settle | Absent (use Splitwise) | Native, with UPI deeplink |
| Currency | USD-default | INR-default, multi-currency ready |
| Planning style | Single LLM call or pure search | Multi-agent (specialised reasoning per concern) |
| Lossless media share | Use WhatsApp (compressed) | Original-quality cloud storage |
| Weather-adaptive packing | Generic checklist | Forecast-driven |

## Why now

- Anthropic Claude (and competitors) finally cheap and fast enough to power multi-agent reasoning at consumer price points
- MCP (Model Context Protocol) standardises tool exposure
- UPI deeplinks make settlement trivial in India
- Cloudflare R2 makes lossless media storage economically viable
- Indian leisure travel has rebounded to >150% of pre-COVID levels
- Tier-2 city traveller emergence — solo travel, hostels, "explore India" trend

## Success metrics summary

See [14-success-metrics.md](14-success-metrics.md) for full list.

| Tier | Metric | Target Yr 1 |
|------|--------|-------------|
| North Star | Weekly Active Trip Groups | 5,000 |
| Engagement | Plans generated / week | 10,000 |
| Retention | 30-day return rate | 25% |
| Group | % plans with ≥2 members | 50% |
| Quality | AI plan acceptance rate (no major edits) | 60% |
| Performance | p95 plan generation latency | < 15s |
| Cost | Anthropic spend per plan | < $0.20 |

## Out-of-scope for MVP

- BNPL (Module 10) — RBI compliance, deferred
- Native mobile app — PWA only at launch
- Affiliate revenue integration — public deep-links only
- Multi-currency UI (data model supports; UI is INR-only initially)
- Hindi / regional language UI — English MVP, translation post-research signal
- AI voice input — typed input only at launch
