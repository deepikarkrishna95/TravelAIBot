# 04 — User Research Plan

Pre-development research to validate hypotheses, lock personas, and de-risk the build.

> Status: Drafted. Not yet executed. Recommended duration: 2 weeks.

---

## Research goals

1. Validate that AI-generated itinerary solves a felt pain (not a built one)
2. Map the current end-to-end planning workflow for primary personas
3. Identify trust-killers in AI-generated plans
4. Quantify willingness-to-use and willingness-to-pay
5. Validate that group-native features are an actual differentiator (not nice-to-have)
6. Lock or update persona definitions before architecture decisions are committed
7. Identify biggest unknowns that block downstream design

## Research questions (priority-ordered)

| # | Question | Why it matters | Method |
|---|----------|---------------|--------|
| 1 | How does an Indian leisure traveller go from "want to travel" to "booked"? | Foundation for product flow | Interview + diary |
| 2 | What % of planning time is "deciding" vs "researching" vs "booking"? | Where AI sits in workflow | Interview + diary |
| 3 | What kills trust in an AI-generated plan? | Adoption blocker | Reaction test |
| 4 | Will users act on (book via) deep-links, or revert to MMT direct? | Conversion model viability | Prototype test |
| 5 | Who plans, who pays, who decides in groups? | group-svc and multi-agent UX | Interview pairs |
| 6 | Does our café "vibe" taxonomy match user mental models? | Cafe agent prompt design | Card sort |
| 7 | Is "lossless media share" a felt pain or nice-to-have? | Whole module gating | Survey + interview |
| 8 | What's the willingness-to-pay? (Free + ads, subscription, per-plan) | Revenue model | Survey |
| 9 | Is Hindi / regional language UI required at MVP? | i18n priority | Survey |
| 10 | Is there demand for BNPL travel financing? | Confirm or revisit deferral | Survey |

---

## Methods

| Method | Purpose | Sample | Effort |
|--------|---------|--------|--------|
| Semi-structured interviews | Deep workflow + reaction | 14 (6 P1, 6 P2, 2 P3) | High |
| In-interview reaction test | Validate AI plan trust | 14 | Bundled |
| Online survey | Quantify attitudes + WTP | 300+ responses | Medium |
| Card sort (online) | Café vibe taxonomy | 25 | Low |
| Competitive teardown | Existing tool gaps | n/a | Low |
| Diary study (post-MVP) | Real-trip behaviour | 8 | High, deferred |

Skipping for now: usability testing (no prototype), A/B testing (no traffic).

---

## Screener criteria

```
INCLUDE
  ✓ India resident
  ✓ Age 22–40
  ✓ ≥ 2 leisure trips in last 12 months
  ✓ Self-plans (not exclusively packaged tours)
  ✓ Smartphone owner, daily Instagram or WhatsApp use
  ✓ Mix:
      - 50% solo, 50% mostly group
      - 50% backpacker tier, 30% mid-range, 20% premium
      - 60% English primary, 40% Hindi-comfortable
      - 50% Tier-1 city, 50% Tier-2

EXCLUDE
  ✗ Travel industry employees (response bias)
  ✗ Currently building a competing product
  ✗ Trip exclusively via packaged tour (not target)
  ✗ Under 22 (parental constraints distort planning behaviour)

INCENTIVES
  ₹1,000 voucher per 60-min interview
  ₹250 voucher for completed survey
  ₹500 voucher for card-sort participation
```

## Recruitment plan

| Channel | Expected yield | Cost | Notes |
|---------|---------------|------|-------|
| Reddit r/IndiaTravel, r/india, r/solotravel | 100+ survey, 4 interviews | Free | Most authentic respondents |
| Instagram travel-niche micro-influencers (DM exchange) | 50 survey, 2 interviews | ₹5,000 in vouchers | High-quality P1 segment |
| Friends-of-friends (snowball) | 6 interviews | Vouchers only | Bias risk; cap at 30% of total |
| Userlytics India panel | 4 interviews | ₹15,000 | Vetted, fast |
| Wynter or Maze panel | Survey distribution | $250 | Fastest survey reach |
| Office-park intercept (Bangalore / Mumbai) | 50 survey | ₹2,000 | If panel response is slow |

## Sample size and rationale

- **14 interviews**: deep saturation typically reached at 10–12 per persona; we cap at 14 across personas with mix.
- **300 surveys**: enables 95% CI within ±5.5% on binary attitude questions.
- **25 card sorts**: standard for taxonomy validation per Optimal Workshop guidance.

---

## Two-week research plan

```
─────────────────────────────────────────────────────────────────
WEEK 1
─────────────────────────────────────────────────────────────────
Mon  Recruiting kickoff (panel + Reddit + Instagram DMs)
     Survey draft v1 (Typeform / Tally)
     Interview guide draft v1
     Competitive teardown begins (MMT, EaseMyTrip, Wanderlog,
       Layla, Mindtrip, Roam, Google Travel)

Tue  Survey launch (target 300 responses by end of Wk 2)
     Interview guide pilot (1 internal session, refine)
     Sample AI itinerary generated for 3 trip types
       (Goa-solo, Manali-group, Pondicherry-couple)
       — produced via Claude Sonnet manually, no product needed

Wed  Interviews 1–3 (P1 backpacker)

Thu  Interviews 4–6 (P2 group organiser)

Fri  Interviews 7–9 (mixed)
     Wk1 synthesis snapshot

─────────────────────────────────────────────────────────────────
WEEK 2
─────────────────────────────────────────────────────────────────
Mon  Interviews 10–12

Tue  Interviews 13–14 (P3 couples and outliers)
     Card sort launch (Optimal Workshop, 25 participants)

Wed  Survey close + clean
     Affinity-mapping session (full team, 3 hrs)

Thu  Card sort close + cluster analysis
     Theme extraction
     Impact / effort matrix on findings

Fri  Synthesis report writeup
     Highlight reel (10 quotes + 3 video clips)
     Pre-build decisions doc:
       - Confirm or cut features
       - Adjust agent priorities
       - Persona-locked for design
─────────────────────────────────────────────────────────────────
```

Approximate cost: ₹50,000 + 2 weeks of one researcher's time.

---

## Interview guide (60 min)

```
WARM-UP (5 min)
- Tell me about your last leisure trip. Where, who with, how long?
- What did you love? What did you hate?

CURRENT WORKFLOW (15 min)
- Walk me through how you planned that trip from idea to booked.
  [Probe: tabs open, apps used, who else was involved, time spent,
   moments where you got stuck]
- Show me your camera roll, Instagram saves, WhatsApp chats from
  that trip. [Observe artifacts. Don't lead.]
- What's the worst part of trip planning for you?
- When do you decide a plan is "ready"?

GROUP DYNAMICS (10 min, P2 only — skip for solo)
- Who decided where you'd go?
- How did you lock the dates?
- Money — who paid, how were things settled?
- Was there a fight or disagreement? About what?

DISCOVERY (10 min)
- How do you find places (cafés, activities, stays)?
- When you save an Instagram reel, what happens to it?
- Show me 3 saved places. Will you actually visit them? Why or why not?

REACTION (15 min)
[Show printed or screen-shared sample AI itinerary — pre-generated]
- First reaction?
- What would you trust on this page? What would you not trust?
- Would you book any of this? If yes, where would you click first?
  If no, what's missing?
- Imagine you can drag-and-drop, swap a stay, ask for a different
  budget tier, regenerate the day. Better?
- Pricing exploration:
    "If this app existed, would you pay ₹99/month? ₹299/month?
     Free with ads? One-time fee?"

WRAP (5 min)
- Anything I didn't ask that matters?
- Any other tool you wish existed for travel?
- Can I follow up via email if I have more questions?
```

### Interviewer probes (always)

- "Why?"
- "Show me."
- "Tell me about the last time…"
- "What happened next?"
- "How did that make you feel?"

### Anti-patterns to avoid

- Pitching the product
- Asking "Would you use…?" (always yes)
- Yes/no questions early
- Leading toward the answer
- Letting silence pressure you to fill it

---

## Survey (10–12 questions, 5 min)

```
SECTION 1 — PROFILE (4 q)
Q1   Age band: 18–21 / 22–25 / 26–30 / 31–35 / 36–40 / 40+
Q2   City tier: Tier-1 / Tier-2 / Tier-3 / village
Q3   Leisure trips in last 12 months: 0 / 1 / 2–3 / 4–6 / 7+
Q4   Avg spend per trip: <₹5k / ₹5–10k / ₹10–25k / ₹25–50k / >₹50k
Q5   Solo vs group: mostly solo / mostly group / equal mix

SECTION 2 — CURRENT TOOLS (3 q)
Q6   Tools used to plan (multi-select):
       MakeMyTrip, EaseMyTrip, Google Travel, Instagram saves,
       Google Sheets, Notion, WhatsApp, Reddit, Wanderlog, Other
Q7   Where do you actually book? (multi-select):
       MMT, RedBus, IRCTC, Booking.com, Zostel direct, Skyscanner,
       Travel agent, Other
Q8   Biggest pain in planning a trip (open-ended, 1 sentence)

SECTION 3 — CONCEPT REACTION (4 q)
[1-line concept shown:
 "TravelAIBot — type your trip in one line. AI plans the whole
  thing, India-first. Book via deep-links to providers you trust."]
Q9   How likely to try? 1 (no way) – 5 (definitely)
Q10  Willingness to pay:
       - Free with ads
       - ₹99/month subscription
       - ₹299/month subscription
       - One-time ₹499 fee
       - Won't pay anything
Q11  Group expense settle (Splitwise replacement) integrated —
     would switch? 1–5
Q12  Lossless photo/video share with group — pain level today? 1–5

OPTIONAL
Q13  Hindi UI: required / nice / not needed
Q14  BNPL ("book now, pay over 3 months") — interest? 1–5
Q15  Email for follow-up interview
```

Distribution: Typeform / Tally. Embed in Reddit/Instagram posts. Ad-driven if organic insufficient.

---

## Card sort plan (Café vibes)

Goal: validate that the vibe taxonomy we'd build matches user mental models.

### Procedure

- 25 participants
- Open card sort on Optimal Workshop
- Cards: 60 representative café names with one-line descriptions and a thumbnail
- Participants group cards into clusters of their own naming
- Analysis: dendrogram clustering identifies natural categories
- Compare emergent categories to our internal taxonomy

### Internal taxonomy hypothesis

| Cluster | Examples |
|---------|----------|
| Beach shack / outdoor | sea-side coffee, hill cafés |
| Rooftop / sundowner | bars with sunset views |
| Cosy bookstore | indie cafés with seating + books |
| Specialty coffee | third-wave, roastery-attached |
| Food-first restaurant | hyped dishes, not coffee-led |
| Brunch / Instagram | pastel walls, pastry-heavy |
| Heritage / colonial | Old buildings, character |
| Local / hole-in-the-wall | non-touristy, authentic |
| Continental / European | French / Italian |
| Pan-Asian | Korean, Japanese |
| Cocktail bar | drinks-led with food |

If user clusters diverge from this, rework the Discovery agent prompt.

---

## Reaction test design

Bundled into interview minute 35–50.

### Materials

Three pre-generated sample itineraries (manually built via Claude Sonnet):

1. **P1 sample**: Bangalore → Goa, 5 days, ₹8,000, solo, backpacker. Includes overnight bus, Zostel Vagator, 2 cafés, 1 activity, day-by-day.
2. **P2 sample**: Mumbai → Manali, 6 days, ₹18,000 pp, group of 5, mid-range. Includes flight + bus, hotel options, group expense placeholders.
3. **P3 sample**: Pondicherry weekend, 3 days, ₹25,000 couple, premium. Boutique stay, aesthetic cafés, 1 sunset cruise.

### Tasks (think-aloud)

```
1. Look at this for 30 seconds. What's your first reaction?
2. Find one thing you trust. Why?
3. Find one thing you don't trust. Why?
4. Where would you click first if this were real?
5. What's missing for this to feel "real" to you?
6. Imagine you can edit anything. What would you change?
```

### Quantitative capture

- Trust score (1–5) at first glance vs after exploration
- Click-where-first heatmap (drawn by participant)
- Yes/no/maybe to "would you book one item from this?"

---

## Synthesis approach

Affinity mapping → themes → impact/effort matrix → decisions.

```
Stage 1: Affinity mapping
  - All observations (quotes, behaviours, artefacts) on virtual stickies
  - Cluster by similarity, not by question
  - Aim for 8–15 themes

Stage 2: Theme to insight
  - For each theme, write a one-line insight
  - Back with ≥2 quotes or observations
  - Mark frequency (how many participants showed this)

Stage 3: Impact / effort matrix
  Y-axis: Impact on user value (low–high)
  X-axis: Build effort (low–high)
  Plot every potential change-in-plan in the matrix.

Stage 4: Decisions doc
  - "Do" — high impact, low–medium effort
  - "Plan" — high impact, high effort
  - "Watch" — low impact, low effort (don't optimise)
  - "Drop" — low impact, high effort (kill or defer)
```

---

## Validation hypotheses (to confirm or reject)

| # | Hypothesis | Confirms if… | Rejects if… |
|---|------------|--------------|-------------|
| H1 | "Planning fatigue" is top-3 pain for primary personas | ≥60% mention in unprompted | <30% mention |
| H2 | AI-generated plans drive perceived time-saving (>50% reduction) | Quote evidence + pilot test | "I'd still research everything myself" |
| H3 | Users will book via deep-links from our app | ≥60% click "would book" in reaction test | <30% click |
| H4 | Group features are differentiating (not nice-to-have) | P2 expresses high interest unprompted | P2 says "we already use Splitwise + WhatsApp" |
| H5 | Café vibe matters more than rating | Discovery quotes prefer vibe over stars | Rating dominates discovery talk |
| H6 | Lossless media is a real pain | ≥40% mention WhatsApp compression unprompted | <20% mention |
| H7 | Indian transport coverage is core differentiator | Mentioned without prompt as gap in current tools | Not mentioned |

Killing criteria (reasons to pivot):

- H1 < 30% → AI itinerary not the right wedge. Pivot to discovery + expense.
- H3 < 30% → Revenue model dead without affiliate APIs. Reconsider partnerships before launch.
- H4 fails → De-prioritise group module. Focus on solo P1.

---

## Deliverables (end of Week 2)

```
research/
├── research-plan.md              (this doc, finalised)
├── personas-final.md             (revised P1, P2, possibly P3)
├── journey-map-current.png       (current planning flow with pain points)
├── journey-map-future.png        (with TravelAIBot, hypothesised)
├── synthesis-report.md           (themes + insights + evidence)
├── impact-effort-matrix.png
├── decisions-pre-build.md        (locked decisions, what's in/out, why)
├── highlight-reel.mp4            (3 min, key moments)
├── open-questions.md             (carry forward into design)
├── transcripts/
│   ├── p1-aarav-001.txt
│   ├── p1-shreya-002.txt
│   └── ...
└── survey-data.csv               (raw)
```

## Tools

| Need | Tool | Cost |
|------|------|------|
| Recruiting | Userlytics IN, Wynter, organic | ₹500–2,000 / participant |
| Scheduling | Calendly | Free |
| Interview platform | Google Meet + Otter.ai transcripts | $10/month |
| Survey | Typeform or Tally | Free–$25/month |
| Card sort | Optimal Workshop | $109/month |
| Synthesis | Dovetail, or Notion + Miro for affinity | $30/month |
| Sample AI plan | Claude API direct | ~$5 |

---

## After research: gating decisions

Pre-build sign-off requires research signal on:

1. Persona ranking confirmed (P1, P2 still primary)
2. Top 3 trust-killers in AI plans documented (informs Architect agent prompt)
3. Booking-deeplink conversion intent confirmed (≥40% in interview reaction)
4. Group feature interest signal (≥3 P2s say "yes, immediately")
5. Pricing model lean (free+ads vs subscription) chosen
6. Café vibe taxonomy validated or revised
7. Module reprioritisation if any module surprises low

If any gating signal fails → pause architecture lock-in for redesign cycle.

---

## Risks in the research itself

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Snowball sample bias | High | Cap snowball at 30% of interviews |
| Reaction-test demand bias ("looks great!") | High | Force "what's wrong" question; observe behavioural over verbal |
| Survey self-selection | Medium | Multiple distribution channels |
| Translation issues for Hindi-comfortable participants | Medium | Bilingual interviewer or screening for English |
| Reactivity to recording | Low | Use audio-only when possible |
| Researcher bias confirming prior hypothesis | High | Have second team member co-code first 5 interviews |
