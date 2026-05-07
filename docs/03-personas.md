# 03 — Personas

Two primary personas drive MVP scope. Two secondary personas are documented for future expansion.

> Persona quotes are **placeholders** until interviews complete (see [04-user-research-plan.md](04-user-research-plan.md)).

---

## P1 — Solo Backpacker (PRIMARY)

**Name placeholder**: Aarav, 26, Bangalore.

### Snapshot

| Attribute | Detail |
|-----------|--------|
| Age | 22–30 |
| City | Tier-1 / Tier-2 Indian metro |
| Income | ₹6–15 LPA, salaried or freelance |
| Trips per year | 6–12 (frequent short trips) |
| Avg spend per trip | ₹5,000–20,000 |
| Stay preference | Zostels, hostels, sometimes Airbnb dorms |
| Discovery | Instagram saves (heavy), Reddit r/IndiaTravel, YouTube vlogs, friend recos |
| Booking | RedBus, IRCTC, MMT (last-minute), direct hostel sites |
| Tools today | Notion or Google Sheets (occasional), WhatsApp itself, Google Maps lists |
| Tech | Heavy mobile user. Web mainly during work hours for planning. |

### Goals

- Maximise destinations seen per rupee
- Find aesthetic, low-key places (not touristy)
- Spontaneity — book within 2 weeks of travel
- Meet like-minded travellers (hostel social aspect)
- Documentation for the gram

### Pains

- "I save 50 reels of Goa cafés. None of them end up in my actual trip."
- "RedBus + IRCTC + Skyscanner + Zostel — I have 12 tabs open."
- "I miss the overnight bus and have to scramble."
- "Splitwise after a solo trip is pointless but for group trips I'm always the one chasing money."
- Booking abandons because too many forms / different accounts.

### Why MVP fit

- Highest "planning fatigue" pain — AI itinerary directly addresses it.
- Most willing to try a new app (low brand loyalty in this segment).
- Highest value-per-feature for the AI planner + cafés + stays modules.
- Lower expectations on "bookable from one place" — comfortable with deep-links.

### What success looks like for P1

User types intent → sees 5-day plan with hostels + bus + 3 cafés in 60 seconds. Books bus + Zostel via deep-links. Saves plan, shares via WhatsApp link. Returns 3 weeks later for next trip.

---

## P2 — Group Organizer (PRIMARY)

**Name placeholder**: Priya, 28, Mumbai.

### Snapshot

| Attribute | Detail |
|-----------|--------|
| Age | 25–32 |
| City | Tier-1 metro |
| Income | ₹10–25 LPA, salaried |
| Group | 4–6 friends (college / first-job cohort) |
| Trips per year | 2–4 group + 1–2 solo |
| Avg spend per group trip | ₹8,000–25,000 per person |
| Role | "The friend who plans" |
| Discovery | Shared by group members via WhatsApp (Insta reels forwarded) |
| Booking | Each member books own ticket; she coordinates dates and stays |
| Tools today | WhatsApp group, Google Sheets shared, Splitwise, GPay |
| Tech | Web for planning sessions, mobile during trip |

### Goals

- Lock dates that work for everyone (hardest task)
- Get group consensus on budget (couple wants comfort, two want backpacker)
- Track who paid what without chasing money
- Make sure no one feels left out of decisions
- Capture and share trip memories

### Pains

- "Date polling in WhatsApp is hell."
- "Someone always forgets to send me their share."
- "Half the group doesn't read the Google Doc."
- "WhatsApp compresses our trip videos into garbage."
- "I'm tired of being the person who organises everything."
- Group budget conflicts — comfort vs backpacker.

### Why MVP fit

- Group features (expense, media, shared plan) are direct hits.
- Highest organic-virality persona — when she creates a trip, she invites 4–6 others. K-factor matters here.
- Retention driver — she returns for the next group trip even if MVP is rough.

### What success looks like for P2

She creates group, invites via link, group settles dates in-app, AI generates plan, group votes on budget tier, she logs expenses during trip, settle-up via UPI deep-links, all media in shared lossless album. Members continue to use TravelAIBot for their own trips after — viral loop.

---

## P3 — Couple Aesthetic (SECONDARY)

**Name placeholder**: Rohan & Tanya, 30 & 29, Pune.

### Snapshot

| Attribute | Detail |
|-----------|--------|
| Age | 28–38 |
| Income | Dual income, ₹25–60 LPA combined |
| Trips per year | 4–6 short (long weekends) |
| Avg spend per trip | ₹15,000–50,000 |
| Stay | Mid-range hotels, boutique homestays, premium Airbnb |
| Discovery | Instagram (heavy), Pinterest, travel blogs |
| Booking | Mix — mostly Booking.com, sometimes direct |
| Tools | Pinterest, Notes app, Google Maps |
| Vibe | Aesthetic over budget. Cafés, photography spots, cocktails. |

### Goals

- Insta-worthy spots, not tourist traps
- Comfortable mid-range stays with character
- Romantic dinners, scenic routes
- Cafés + restaurants > museums

### Pains

- Generic recommendations on existing tools
- Hard to find "places like the ones in this reel I saved"
- Hotel listings feel commoditised — can't filter for "vibe"

### MVP fit

- Cafés module (Insta-vibe layer) is built for them
- Stays Tier 5 (Airbnb / villas) covers their preference
- Lower priority for first 1,000 users. Important for Year 1 expansion.

---

## P4 — Family Planner (TERTIARY, OUT OF MVP)

**Name placeholder**: Vikram, 38, Delhi.

### Snapshot

| Attribute | Detail |
|-----------|--------|
| Age | 32–45 |
| Family | Spouse + 1–2 kids |
| Income | ₹20–80 LPA |
| Trips per year | 2–3 |
| Avg spend per trip | ₹40,000–2,00,000 |
| Stay | 4–5★ hotels, premium resorts, kid-friendly |
| Discovery | Recommendations from friends, travel agents |
| Booking | Often via travel agent or MMT premium |
| Tools | Email threads, travel agent WhatsApp |

### Goals

- Trust, safety, predictability
- Kid-friendly amenities, doctor proximity, pool
- Premium service, no fuss
- Photos for family album

### Why OUT of MVP

- Premium tier requires full booking integration (deep-links insufficient)
- Trust requires brand maturity we don't have
- Family safety needs extensive review data we don't have at launch
- BNPL deferred → premium financing unavailable
- Lower viral potential than P2

### Re-evaluate

After 25,000 MAU and Booking.com / MMT affiliate deal in place.

---

## Persona priority breakdown

| Persona | MVP weight | Year 2 weight |
|---------|:----------:|:-------------:|
| P1 Solo Backpacker | 50% | 40% |
| P2 Group Organizer | 40% | 35% |
| P3 Couple Aesthetic | 10% | 20% |
| P4 Family Planner | 0% | 5% |

These weights inform: marketing copy, default budget tier, default stay tier, agent prompt tone, support tooling.

---

## Pre-launch persona validation

All four personas are **hypotheses** until interviews complete.

Validation checks (in research):

1. Does P1 ratio actually drive trip frequency? → Survey Q on trips/year.
2. Does P2 actually do "the planning" alone, or is it more distributed? → Interview question.
3. Is P3 a meaningful segment by frequency or just by spend? → Survey filter.
4. Is the family segment really uninterested in our value prop? → 1–2 family interviews to confirm not blocking by accident.

---

## Persona-specific UX implications

| UX decision | P1 lean | P2 lean | P3 lean |
|-------------|---------|---------|---------|
| Default budget tier | Backpacker | Mid-range | Mid–Premium |
| Default stay tier | Tier 1 (Zostel) | Tier 3 (3★) or 5 (Airbnb) | Tier 5 (Airbnb / boutique) |
| Plan-share UX | WhatsApp share heavy | Group invite first | Couple — share with partner |
| Mobile vs web | Mobile-first usage | Web for planning, mobile during trip | Mobile heavy |
| Cafés discovery weight | Medium | Medium | High |
| Group expense weight | Low (occasional group) | High | Low (split with partner only) |
| Lossless media weight | Medium | High (group memories) | Medium |
| Activity intensity default | Adventure | Mixed | Comfort |

UX must accommodate all three primary personas without forcing a choice.
