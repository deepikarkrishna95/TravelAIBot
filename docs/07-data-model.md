# 07 — Data Model

Core entities, relationships, and conventions. Prisma-ready.

> Per-service ownership rules: see [05-system-architecture.md](05-system-architecture.md#data-ownership-rules).
> ERD diagram: `diagrams/erd.mmd`.

---

## Conventions

### Identifiers

- Primary keys: `cuid2` (collision-resistant, sortable, URL-safe).
- Foreign keys: `<entity>Id` (e.g., `tripId`).

### Timestamps

- All entities: `createdAt`, `updatedAt`.
- Soft delete: `deletedAt` nullable timestamp where applicable. Hard delete reserved for compliance/PII removal.

### Money

Money is **always** stored as a pair: integer minor units + ISO-4217 currency code.

```
amountMinor: int   // e.g., 50000 paise = ₹500.00
currency:    string  // "INR", "USD", ...
```

Float for money is forbidden. Multi-currency expense ledgers store the FX rate at creation:

```
fxRateAtCreate: decimal(20, 10)
```

### Multi-currency strategy

| Layer | Behaviour |
|-------|-----------|
| Storage | Always `(amountMinor, currency)` |
| Trip base currency | One currency per trip; defaults from owner's profile |
| Display | Convert to user's display currency at read time |
| Settlement | Use trip base currency for "who-owes-whom" math |
| FX table | Daily refresh from openexchangerates.org; stored in `FxRate` |

### JSON columns

Use `jsonb` for:

- Itinerary snapshot (large nested doc, versioned)
- Provider response cache (PriceQuote payload)
- User preferences
- Weather snapshot payload

Schema-validate with Zod at the application layer. No relying on Postgres `jsonb_path_ops` for query.

### Indexes

Default secondary indexes on:

- All foreign keys
- `createdAt` for timeline queries
- Specific composite indexes called out per entity below

---

## Entity catalogue

| Entity | Service | Brief |
|--------|---------|-------|
| User | auth-svc | Profile + auth |
| Session | auth-svc | Refresh tokens |
| Trip | trip-svc | A planned trip |
| Itinerary | trip-svc | Versioned snapshot of a Trip's plan |
| Day | trip-svc | One day of a trip |
| Stop | trip-svc | One item within a day |
| Booking | trip-svc | Deep-link click record |
| Group | group-svc | A trip group |
| Member | group-svc | User-in-Group |
| Expense | group-svc | Logged spend |
| ExpenseShare | group-svc | Per-member portion of expense |
| Settlement | group-svc | Recorded UPI settle |
| Checklist | trip-svc | Travel or packing list |
| ChecklistItem | trip-svc | Item in a list |
| MediaAsset | media-svc | Uploaded photo/video |
| WeatherSnapshot | weather-svc | Cached forecast |
| PriceQuote | aggregator-svc | Cached scraped price |
| CafePlace | cafe-svc | Curated cafe |
| ActivityListing | aggregator-svc | Adventure listing |
| FxRate | shared (trip-svc) | Daily FX |
| Memory | memory-svc | LTM record (vector) |
| NotifLog | notif-svc | Outbound notif record |

---

## Schemas (Prisma-style)

### User

```prisma
model User {
  id            String   @id @default(cuid())
  phone         String   @unique
  email         String?  @unique
  name          String?
  avatarUrl     String?
  locale        String   @default("en-IN")
  currency      String   @default("INR")
  prefs         Json     @default("{}")
  upiId         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  deletedAt     DateTime?

  trips         Trip[]
  memberships   Member[]
  expensesPaid  Expense[]
  uploads       MediaAsset[]

  @@index([phone])
  @@index([email])
}
```

### Session

```prisma
model Session {
  id           String   @id @default(cuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id])
  refreshHash  String
  ip           String?
  userAgent    String?
  expiresAt    DateTime
  createdAt    DateTime @default(now())
  revokedAt    DateTime?

  @@index([userId])
}
```

### Trip

```prisma
model Trip {
  id              String   @id @default(cuid())
  ownerId         String
  owner           User     @relation(fields: [ownerId], references: [id])
  title           String
  source          String                            // origin city
  destinations    String[]                          // ordered array
  startDate       DateTime
  endDate         DateTime
  partySize       Int      @default(1)
  budgetTier      BudgetTier
  budgetAmount    Int                               // minor units
  budgetCurrency  String                            // ISO-4217
  status          TripStatus @default(DRAFT)
  baseCurrency    String                            // for expense math
  itineraryId     String?                           // active version
  itinerary       Itinerary? @relation(fields: [itineraryId], references: [id])
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  deletedAt       DateTime?

  itineraries     Itinerary[]  @relation("TripVersions")
  days            Day[]
  bookings        Booking[]
  groups          Group[]
  checklists      Checklist[]
  weatherSnaps    WeatherSnapshot[]

  @@index([ownerId, status])
  @@index([startDate])
}

enum BudgetTier {
  BACKPACKER
  MID_RANGE
  PREMIUM
}

enum TripStatus {
  DRAFT
  PLANNED
  ACTIVE
  COMPLETED
  ARCHIVED
}
```

### Itinerary (versioned snapshot)

```prisma
model Itinerary {
  id            String   @id @default(cuid())
  tripId        String
  trip          Trip     @relation("TripVersions", fields: [tripId], references: [id])
  version       Int                                 // monotonically increasing per trip
  generatedBy   GeneratedBy
  json          Json                                // full Day[] snapshot
  promptCost    Int?                                // input tokens
  completionCost Int?                               // output tokens
  agentTraceId  String?                             // LangFuse trace id
  createdAt     DateTime @default(now())

  @@unique([tripId, version])
  @@index([tripId])
}

enum GeneratedBy {
  AI_ORCHESTRATOR
  USER_EDIT
  SYSTEM_REGEN
}
```

Versioned snapshots are append-only. The `Trip.itineraryId` pointer says which is "active". User edits create new versions.

### Day

```prisma
model Day {
  id          String   @id @default(cuid())
  tripId      String
  trip        Trip     @relation(fields: [tripId], references: [id])
  dayNum      Int
  date        DateTime
  summary     String?
  weatherId   String?
  weather     WeatherSnapshot? @relation(fields: [weatherId], references: [id])

  stops       Stop[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([tripId, dayNum])
}
```

### Stop

```prisma
model Stop {
  id              String   @id @default(cuid())
  dayId           String
  day             Day      @relation(fields: [dayId], references: [id])
  order           Int
  type            StopType
  placeName       String
  placeLat        Float?
  placeLng        Float?
  placeRefId      String?                           // CafePlace.id, ActivityListing.id, etc.
  startTime       String?                           // HH:mm
  endTime         String?
  costAmount      Int?                              // minor units
  costCurrency    String?
  optional        Boolean  @default(false)
  rationale       String?                           // AI-provided
  meta            Json     @default("{}")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([dayId, order])
  @@index([placeRefId])
}

enum StopType {
  TRANSPORT
  STAY
  CAFE
  ACTIVITY
  CUSTOM
}
```

### Booking (deep-link click record)

```prisma
model Booking {
  id            String   @id @default(cuid())
  tripId        String
  trip          Trip     @relation(fields: [tripId], references: [id])
  userId        String
  type          BookingType
  providerName  String
  providerRef   String?                             // operator code
  deepLink      String                              // outbound URL
  costAmount    Int?
  costCurrency  String?
  status        BookingStatus @default(CLICKED)
  clickedAt     DateTime @default(now())
  confirmedAt   DateTime?

  @@index([tripId])
  @@index([userId])
}

enum BookingType {
  TRANSPORT
  STAY
  ACTIVITY
}

enum BookingStatus {
  CLICKED
  CONFIRMED                                         // post-launch, via webhook if affiliate signed
  CANCELLED
}
```

### Group

```prisma
model Group {
  id          String   @id @default(cuid())
  tripId      String
  trip        Trip     @relation(fields: [tripId], references: [id])
  inviteCode  String   @unique                      // short token for invite links
  baseCurrency String                               // for expense math
  createdAt   DateTime @default(now())

  members     Member[]
  expenses    Expense[]
  settlements Settlement[]
  mediaAssets MediaAsset[]
}
```

### Member

```prisma
model Member {
  id          String   @id @default(cuid())
  groupId     String
  group       Group    @relation(fields: [groupId], references: [id])
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  role        MemberRole @default(MEMBER)
  joinedAt    DateTime @default(now())
  leftAt      DateTime?

  @@unique([groupId, userId])
  @@index([userId])
}

enum MemberRole {
  OWNER
  EDITOR
  MEMBER
}
```

### Expense

```prisma
model Expense {
  id              String   @id @default(cuid())
  groupId         String
  group           Group    @relation(fields: [groupId], references: [id])
  paidById        String
  paidBy          User     @relation(fields: [paidById], references: [id])
  amountMinor     Int
  currency        String
  fxRateAtCreate  Decimal  @db.Decimal(20, 10)      // → group.baseCurrency
  category        ExpenseCategory
  description     String?
  receiptUrl      String?                           // R2 reference
  splitMode       SplitMode
  occurredAt      DateTime
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  deletedAt       DateTime?

  shares          ExpenseShare[]

  @@index([groupId])
  @@index([occurredAt])
}

enum ExpenseCategory {
  FOOD
  TRANSPORT
  STAY
  ACTIVITY
  MISC
}

enum SplitMode {
  EQUAL
  CUSTOM
  SHARES
}
```

### ExpenseShare

```prisma
model ExpenseShare {
  id            String   @id @default(cuid())
  expenseId     String
  expense       Expense  @relation(fields: [expenseId], references: [id])
  userId        String
  amountMinor   Int                                 // in expense.currency
  shares        Int?                                // for SHARES mode
  createdAt     DateTime @default(now())

  @@unique([expenseId, userId])
}
```

### Settlement

```prisma
model Settlement {
  id            String   @id @default(cuid())
  groupId       String
  group         Group    @relation(fields: [groupId], references: [id])
  fromUserId    String
  toUserId      String
  amountMinor   Int                                 // in group.baseCurrency
  upiTxnRef     String?                             // user-entered after payment
  settledAt     DateTime?
  createdAt     DateTime @default(now())

  @@index([groupId])
}
```

### Checklist + ChecklistItem

```prisma
model Checklist {
  id          String   @id @default(cuid())
  tripId      String
  trip        Trip     @relation(fields: [tripId], references: [id])
  kind        ChecklistKind
  title       String
  isShared    Boolean  @default(true)
  ownerId     String?                                // null when group-shared
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  items       ChecklistItem[]

  @@index([tripId, kind])
}

enum ChecklistKind {
  DOCUMENTS
  HEALTH_SAFETY
  TECH
  MONEY
  PACKING
  CUSTOM
}

model ChecklistItem {
  id            String   @id @default(cuid())
  checklistId   String
  checklist     Checklist @relation(fields: [checklistId], references: [id])
  label         String
  reason        String?                             // "snowy day 3"
  essential     Boolean  @default(true)
  packed        Boolean  @default(false)
  createdAt     DateTime @default(now())

  @@index([checklistId])
}
```

### MediaAsset

```prisma
model MediaAsset {
  id            String   @id @default(cuid())
  groupId       String
  group         Group    @relation(fields: [groupId], references: [id])
  uploaderId    String
  uploader      User     @relation(fields: [uploaderId], references: [id])
  s3Key         String   @unique                    // R2 object key
  mime          String
  sizeBytes     BigInt
  sha256        String                              // dedup key
  takenAt       DateTime?
  dayNum        Int?
  width         Int?
  height        Int?
  durationSec   Int?
  createdAt     DateTime @default(now())
  deletedAt     DateTime?

  @@unique([groupId, sha256])
  @@index([groupId, dayNum])
  @@index([uploaderId])
}
```

### WeatherSnapshot

```prisma
model WeatherSnapshot {
  id          String   @id @default(cuid())
  tripId      String?
  trip        Trip?    @relation(fields: [tripId], references: [id])
  lat         Float
  lng         Float
  date        DateTime
  payload     Json                                  // OpenWeather payload
  fetchedAt   DateTime @default(now())
  expiresAt   DateTime

  @@index([lat, lng, date])
  @@index([expiresAt])
}
```

### PriceQuote

```prisma
model PriceQuote {
  id              String   @id @default(cuid())
  queryHash       String                            // sha256 of normalised query
  providerName    String
  type            QuoteType
  payload         Json                              // normalised DTO
  amountMinor     Int?
  currency        String?
  fetchedAt       DateTime @default(now())
  expiresAt       DateTime
  dataSource      DataSource

  @@unique([queryHash, providerName])
  @@index([expiresAt])
}

enum QuoteType {
  TRANSPORT
  STAY
  ACTIVITY
}

enum DataSource {
  PUBLIC_API
  PUBLIC_SCRAPE
  CACHED
  MANUAL
}
```

### CafePlace

```prisma
model CafePlace {
  id              String   @id @default(cuid())
  city            String
  name            String
  lat             Float
  lng             Float
  vibes           String[]                          // ["rooftop", "specialty-coffee"]
  diet            String[]                          // ["veg", "vegan"]
  igHandle        String?
  igPostCount     Int?                              // updated weekly
  mustTry         String?
  priceForTwoMinor Int?
  priceCurrency   String   @default("INR")
  rating          Float?
  embedding       Unsupported("vector(1024)")?      // pgvector
  lastEnrichedAt  DateTime?
  createdAt       DateTime @default(now())

  @@index([city])
  @@index([city, vibes])
  @@index([lat, lng])
}
```

### ActivityListing

```prisma
model ActivityListing {
  id            String   @id @default(cuid())
  city          String
  category      String                              // trekking, rafting, ...
  name          String
  providerName  String                              // Thrillophilia, GetYourGuide...
  durationMin   Int
  difficulty    String?                             // easy / moderate / hard
  priceMinor    Int
  priceCurrency String
  deepLink      String
  meta          Json     @default("{}")
  fetchedAt     DateTime @default(now())

  @@index([city, category])
}
```

### FxRate

```prisma
model FxRate {
  id            String   @id @default(cuid())
  date          DateTime                            // UTC midnight bucket
  base          String                              // "USD"
  quote         String                              // "INR"
  rate          Decimal  @db.Decimal(20, 10)
  fetchedAt     DateTime @default(now())

  @@unique([date, base, quote])
  @@index([base, quote])
}
```

### Memory (long-term, pgvector)

```prisma
model Memory {
  id            String   @id @default(cuid())
  userId        String
  text          String                              // human-readable summary
  kind          MemoryKind
  embedding     Unsupported("vector(1024)")?
  source        String?                             // orchestrator, user_edit, etc.
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([userId, kind])
}

enum MemoryKind {
  PREFERENCE
  CONSTRAINT
  PAST_TRIP_SUMMARY
  CONVERSATION_SNIPPET
}
```

### NotifLog

```prisma
model NotifLog {
  id          String   @id @default(cuid())
  userId      String
  channel     NotifChannel
  topic       String                                // expense.added, plan.regenerated, etc.
  payload     Json
  status      NotifStatus
  attemptedAt DateTime @default(now())
  deliveredAt DateTime?
  errorMsg    String?

  @@index([userId, attemptedAt])
}

enum NotifChannel {
  PUSH
  EMAIL
  IN_APP
}

enum NotifStatus {
  QUEUED
  DELIVERED
  FAILED
}
```

---

## Relationship overview (textual)

```
User (1) ── owns ──> Trip (n)
User (n) ── joins ── Group (n) via Member
Trip (1) ── has ──> Itinerary (n)  (versioned)
Trip (1) ── has ──> Day (n)
Day (1) ── has ──> Stop (n)
Trip (1) ── has ──> Group (n)        (rare; usually 1)
Group (1) ── has ──> Expense (n)
Expense (1) ── has ──> ExpenseShare (n)
Group (1) ── has ──> Settlement (n)
Group (1) ── has ──> MediaAsset (n)
Trip (1) ── has ──> Checklist (n)
Checklist (1) ── has ──> ChecklistItem (n)
Trip (1) ── has ──> WeatherSnapshot (n)
Trip (1) ── has ──> Booking (n)
```

---

## ERD (Mermaid)

```mermaid
erDiagram
    USER ||--o{ TRIP : owns
    USER ||--o{ MEMBER : joins
    USER ||--o{ EXPENSE : pays
    USER ||--o{ MEDIAASSET : uploads
    TRIP ||--o{ ITINERARY : versions
    TRIP ||--o{ DAY : has
    TRIP ||--o{ BOOKING : tracks
    TRIP ||--o{ GROUP : has
    TRIP ||--o{ CHECKLIST : has
    TRIP ||--o{ WEATHERSNAPSHOT : caches
    DAY ||--o{ STOP : contains
    GROUP ||--o{ MEMBER : holds
    GROUP ||--o{ EXPENSE : tracks
    GROUP ||--o{ SETTLEMENT : tracks
    GROUP ||--o{ MEDIAASSET : holds
    EXPENSE ||--o{ EXPENSESHARE : split
    CHECKLIST ||--o{ CHECKLISTITEM : has
    STOP }o--o| CAFEPLACE : refs
    STOP }o--o| ACTIVITYLISTING : refs
```

Full Mermaid source: `diagrams/erd.mmd`.

---

## Key indexes (beyond defaults)

| Entity | Index | Reason |
|--------|-------|--------|
| Trip | `(ownerId, status)` | "My trips" list, filtered |
| Trip | `(startDate)` | Upcoming trips |
| Day | `(tripId, dayNum)` unique | Day fetch by trip and number |
| Stop | `(dayId, order)` | Render day in order |
| Stop | `(placeRefId)` | "Trips that include this cafe" |
| MediaAsset | `(groupId, dayNum)` | Album view by day |
| MediaAsset | `(groupId, sha256)` unique | Dedup |
| PriceQuote | `(queryHash, providerName)` unique | Cache lookup |
| PriceQuote | `(expiresAt)` | Sweeper |
| WeatherSnapshot | `(lat, lng, date)` | Cache lookup |
| CafePlace | `(city, vibes)` | Search by city + vibe |
| FxRate | `(date, base, quote)` unique | Day-bucketed |
| Memory | `(userId, kind)` | Recall by category |

Vector indexes:

```sql
CREATE INDEX cafe_embedding_idx
  ON CafePlace USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

CREATE INDEX memory_embedding_idx
  ON Memory USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);
```

---

## Sample queries

### Compute group balances

```sql
WITH owed AS (
  SELECT
    e.paidById   AS payer,
    s.userId     AS sharer,
    s.amountMinor AS amount,
    e.fxRateAtCreate
  FROM Expense e
  JOIN ExpenseShare s ON s.expenseId = e.id
  WHERE e.groupId = $1 AND e.deletedAt IS NULL
)
SELECT
  payer,
  sharer,
  SUM(amount * fxRateAtCreate) AS net_minor   -- normalise to base currency
FROM owed
WHERE payer <> sharer
GROUP BY payer, sharer;
```

### Find cafés near a stop

```sql
SELECT id, name, vibes
FROM CafePlace
WHERE city = $1
  AND ST_DWithin(
    ST_MakePoint(lng, lat)::geography,
    ST_MakePoint($2, $3)::geography,
    1000  -- meters
  );
```

(Use PostGIS extension for radius queries.)

### Get latest itinerary for a trip

```sql
SELECT * FROM Itinerary
WHERE tripId = $1
ORDER BY version DESC
LIMIT 1;
```

### Cache lookup for transport quote

```sql
SELECT payload FROM PriceQuote
WHERE queryHash = $1
  AND providerName = $2
  AND expiresAt > NOW();
```

---

## Migration approach

- Prisma migrations per service. Each service has its own Prisma schema.
- Migrations applied via CI on staging first, then production.
- Backwards-compatible migrations only in MVP (rename via add-column + backfill + drop, never rename-in-place).
- Per-service migrations decoupled — no cross-service migration dependency.

---

## Data retention

| Entity | Retention | Notes |
|--------|-----------|-------|
| User (active) | Forever | Until account deletion |
| User (deleted) | 30 days | Then hard-delete PII; keep anonymised analytics |
| Trip | 5 years | Then archive |
| MediaAsset | Per group quota; 1-year inactive trip → cold storage | R2 lifecycle |
| Expense | 5 years | Tax / audit |
| PriceQuote | 7 days | Beyond TTL |
| WeatherSnapshot | 30 days | Beyond TTL |
| NotifLog | 90 days | |
| Memory | Until user clears or account deleted | |

---

## Privacy and PII

- Phone, email, UPI ID encrypted at rest (column-level via pgcrypto or app-layer)
- Receipts (uploaded photos) encrypted in R2
- All `deletedAt` writes → user data anonymised in NotifLog
- "Export my data" endpoint returns JSON of all user-owned rows
- "Delete my account" purges User → cascades soft delete; hard purge after 30 days

---

## Open data-model questions

1. Should Itinerary be fully de-normalised (json blob) or per-Stop normalised? Currently both — confirm performance OK at scale.
2. Should MediaAsset support ext-stored (not in R2, e.g. user-linked Google Photos)? Out of MVP.
3. How to model recurring expenses (e.g. shared cab over multiple days)? Out of MVP.
4. Memory consolidation — when do we summarise multiple memory entries into one? Open.
