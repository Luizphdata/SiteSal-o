# Architecture Research

**Domain:** Nuxt 4 marketing site + small admin/CMS, MySQL, self-hosted on Hostinger, booking-ready
**Researched:** 2026-06-23
**Confidence:** HIGH (Nuxt 4 structure, rendering, Hostinger viability verified against official docs; auth approach MEDIUM)

## Standard Architecture

This is a **single Nuxt 4 application** (one deployable) that is simultaneously a server-rendered marketing site and a SPA-style admin panel, with an internal Nitro API talking to MySQL on the same Hostinger host. There is no separate backend service — Nitro *is* the backend. This keeps deploy/ops trivial for a solo studio while still giving clean internal boundaries.

### System Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                         BROWSER (visitor / Daniela)                    │
│   Public pages (SSR'd HTML, SEO)        Admin SPA (/admin, no SSR)     │
└───────────────┬───────────────────────────────────┬───────────────────┘
                │ HTML + hydrate                     │ fetch JSON ($fetch)
                ▼                                     ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    NUXT 4 APP  (app/ — Vue/Nitro)                      │
│  ┌────────────────────────┐         ┌──────────────────────────────┐  │
│  │  app/ (frontend)       │         │  server/ (Nitro backend)     │  │
│  │  • pages/ (routes)     │         │  • api/  public read routes  │  │
│  │  • components/         │  useFetch│  • api/admin/  CRUD (guarded)│  │
│  │  • composables/        │ ───────► │  • middleware/ (auth gate)   │  │
│  │  • layouts/ (def/admin)│  (SSR &  │  • utils/  db, repos, guards │  │
│  │  • middleware/ (auth)  │  client) │  • plugins/  db pool init    │  │
│  └────────────────────────┘         └───────────────┬──────────────┘  │
└────────────────────────────────────────────────────┼──────────────────┘
                                                      │ mysql2 pool
                                                      ▼
              ┌───────────────────────────────────────────────────────┐
              │  HOSTINGER (Business/Cloud plan, single host)          │
              │  ┌──────────────┐   ┌──────────────────────────────┐   │
              │  │ MySQL        │   │ /public/uploads/ (gallery     │   │
              │  │ (managed)    │   │  images on disk, served       │   │
              │  │ services,    │   │  static + Nuxt Image)         │   │
              │  │ gallery,     │   └──────────────────────────────┘   │
              │  │ admin_users, │                                      │
              │  │ [bookings*]  │   * stub now, fill later             │
              │  └──────────────┘                                      │
              └───────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Public pages** (`app/pages/index.vue` + section components) | Render marketing content; SEO meta + structured data; pull services/gallery from API | SSR via `routeRules` `swr`; `useFetch('/api/services')` on server |
| **Admin app** (`app/pages/admin/**`) | Login + CRUD UI for services and gallery | `ssr: false` SPA; client `$fetch` to `/api/admin/**` |
| **Public API** (`server/api/services.get.ts`, `gallery.get.ts`) | Read-only data for the public site | `defineEventHandler` → repo → MySQL |
| **Admin API** (`server/api/admin/**`) | Authenticated CRUD + image upload | `requireUserSession` guard → repo → MySQL / disk |
| **Auth boundary** | Gate `/admin` page routes and `/api/admin` handlers | `nuxt-auth-utils` sealed cookie session |
| **Data layer** (`server/utils/db.ts` + `server/utils/repositories/*`) | One MySQL pool; all SQL lives in repository functions | `mysql2/promise` pool created in `server/plugins/db.ts` |
| **Image pipeline** | Receive upload → write to disk → record row → serve optimized | Multipart handler + `@nuxt/image` (IPX) |
| **MySQL** | Single source of truth for dynamic content | Managed MySQL on Hostinger |

**Boundary rule:** Vue components NEVER touch MySQL directly. They only call `/api/*` (public) or `/api/admin/*` (private). All SQL is isolated in `server/utils/repositories/`. This single rule is what makes the booking module a drop-in later.

## Recommended Project Structure

```
nuxt-app/
├── app/                          # Frontend (Nuxt 4 srcDir = app/)
│   ├── app.vue                   # Root: <NuxtLayout><NuxtPage/></NuxtLayout>
│   ├── layouts/
│   │   ├── default.vue           # Public chrome: header/nav, footer, WhatsApp FAB
│   │   └── admin.vue             # Admin chrome: sidebar, logout, no public nav
│   ├── pages/
│   │   ├── index.vue             # Single-page marketing site (sections composed)
│   │   └── admin/
│   │       ├── index.vue         # Dashboard / redirect
│   │       ├── login.vue         # Login form (public, no auth middleware)
│   │       ├── servicos.vue      # CRUD services & prices
│   │       └── galeria.vue       # Manage gallery (upload/remove/reorder)
│   ├── components/
│   │   ├── sections/             # Hero, Estudio, Servicos, Tecnicas, Galeria,
│   │   │                         #   Depoimentos, Contato (marketing sections)
│   │   ├── ui/                   # Buttons, Lightbox, ThemeToggle, Drawer
│   │   └── admin/                # ServiceForm, GalleryUploader, AdminTable
│   ├── composables/
│   │   ├── useServices.ts        # Wraps useFetch('/api/services')
│   │   ├── useGallery.ts         # Wraps useFetch('/api/gallery')
│   │   ├── useWhatsApp.ts        # Builds pre-filled wa.me links per service
│   │   └── useTheme.ts           # Light/dark toggle (persist)
│   ├── middleware/
│   │   └── auth.ts               # Route middleware: redirect to /admin/login
│   └── assets/                   # Fonts, logos, hero-bg, scss
│
├── server/                       # Nitro backend (auto-registered)
│   ├── api/
│   │   ├── services.get.ts       # PUBLIC read (active services)
│   │   ├── gallery.get.ts        # PUBLIC read (visible images)
│   │   ├── auth/
│   │   │   ├── login.post.ts     # Verify password, setUserSession
│   │   │   └── logout.post.ts
│   │   └── admin/                # ALL guarded by requireUserSession
│   │       ├── services/
│   │       │   ├── index.get.ts  # list (incl. inactive)
│   │       │   ├── index.post.ts # create
│   │       │   ├── [id].put.ts   # update
│   │       │   └── [id].delete.ts
│   │       └── gallery/
│   │           ├── index.get.ts
│   │           ├── upload.post.ts # multipart → disk + DB row
│   │           ├── [id].patch.ts  # caption / order / visibility
│   │           └── [id].delete.ts
│   ├── middleware/
│   │   └── 0.admin-guard.ts      # Optional: blanket-guard /api/admin/**
│   ├── utils/
│   │   ├── db.ts                 # useDb() → returns the pool
│   │   ├── repositories/
│   │   │   ├── services.ts       # all services SQL
│   │   │   ├── gallery.ts        # all gallery SQL
│   │   │   └── bookings.ts       # STUB now (interface only)
│   │   └── images.ts             # save/delete file helpers
│   └── plugins/
│       └── db.ts                 # Create mysql2 pool once at Nitro startup
│
├── public/
│   └── uploads/                  # Gallery images written here at runtime
├── db/
│   └── migrations/               # 001_init.sql, 002_bookings.sql (forward)
├── nuxt.config.ts                # routeRules, modules, runtimeConfig
└── .env                          # DB creds, NUXT_SESSION_PASSWORD
```

### Structure Rationale

- **`app/pages/index.vue` as one page with section components:** The marketing site is a single scrolling landing page (matching the existing static site), so it is ONE route composed of section components — not many pages. This keeps anchor-link navigation (`#servicos`, `#galeria`) and scroll-reveal simple while components stay testable/reusable.
- **`app/pages/admin/**` as a route subtree, not a separate app:** A dedicated `admin.vue` layout + `auth.ts` middleware gives clean separation without a second deployable. `/admin/login` is intentionally outside the auth guard.
- **`server/utils/repositories/`:** All SQL in one place per entity. Pages/components and even API handlers stay ignorant of table shapes. This is the seam: adding `bookings.ts` later touches nothing existing.
- **`server/plugins/db.ts`:** One connection pool created at startup avoids per-request connection churn — important on shared/managed MySQL with low connection limits.
- **`db/migrations/`:** Plain SQL files keep schema versioned and reproducible without an ORM (overkill here). Run manually via Hostinger phpMyAdmin or a tiny script.

## Architectural Patterns

### Pattern 1: Repository layer between Nitro and MySQL

**What:** API handlers call repository functions; repositories own all SQL and use the shared pool.
**When to use:** Always here. It is the single most important decision for the booking seam.
**Trade-offs:** Tiny bit of boilerplate; huge payoff in testability and extensibility.

**Example:**
```ts
// server/utils/db.ts
import mysql from 'mysql2/promise'
let pool: mysql.Pool
export function useDb() {
  if (!pool) {
    const c = useRuntimeConfig()
    pool = mysql.createPool({ uri: c.databaseUrl, connectionLimit: 5 })
  }
  return pool
}

// server/utils/repositories/services.ts
export async function listActiveServices() {
  const [rows] = await useDb().query(
    'SELECT id, name, description, price, category, image_url FROM services WHERE active = 1 ORDER BY sort_order'
  )
  return rows
}

// server/api/services.get.ts
export default defineEventHandler(() => listActiveServices())
```

### Pattern 2: Per-route rendering strategy via `routeRules` (SEO seam)

**What:** Marketing routes are server-rendered/cached for crawlers; admin is a client-only SPA.
**When to use:** Always. This is how DB content reaches Google.
**Trade-offs:** `swr` serves slightly stale data between revalidations — fine, prices change rarely; admin writes can call a cache purge or just rely on short TTL.

**Example:**
```ts
// nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/':            { swr: 600 },     // SSR + cache 10 min, content in HTML for SEO
    '/admin/**':    { ssr: false },   // SPA, no SEO, behind auth
    '/api/admin/**':{ index: false }, // never indexed
  },
})
```
On the public page, `const { data } = await useFetch('/api/services')` runs on the server during SSR, so services/prices/gallery are present in the initial HTML — crawler-visible. Decision: use **`swr`** (not full build-time `prerender`) because content lives in MySQL and Daniela edits it without a rebuild; `swr` gives static-like speed with self-refreshing freshness.

### Pattern 3: Session auth at two layers (route + API)

**What:** Page middleware blocks UI navigation; server `requireUserSession` blocks the actual data. Both required — UI guard alone is not security.
**When to use:** Any admin-protected resource.
**Trade-offs:** Auth checked twice; cheap and correct.

**Example:**
```ts
// app/middleware/auth.ts (used by /admin pages)
export default defineNuxtRouteMiddleware(async () => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) return navigateTo('/admin/login')
})

// server/api/admin/services/index.post.ts
export default defineEventHandler(async (event) => {
  await requireUserSession(event)        // 401 if not logged in
  const body = await readBody(event)
  return createService(body)
})
```

## Data Model

Minimal, normalized, and extension-friendly. MySQL/InnoDB, utf8mb4. Every table carries `created_at`/`updated_at` so a future sync/cache layer has change signals.

```sql
-- 001_init.sql ---------------------------------------------------------

CREATE TABLE admin_users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,        -- bcrypt/argon2
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE services (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(120) NOT NULL,         -- "Volume Russo"
  slug         VARCHAR(140) NOT NULL UNIQUE,  -- stable id for WhatsApp links/anchors
  description  TEXT,
  price        DECIMAL(10,2),                 -- nullable: "sob consulta"
  price_label  VARCHAR(60),                   -- override e.g. "a partir de R$X"
  category     VARCHAR(60),                   -- "Extensão" | "Lash Lifting"
  duration_min INT,                           -- forward-looking: booking needs this
  image_url    VARCHAR(255),
  active       TINYINT(1) DEFAULT 1,          -- soft hide instead of delete
  sort_order   INT DEFAULT 0,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE gallery_images (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  file_path   VARCHAR(255) NOT NULL,          -- /uploads/2026/abc.webp
  alt_text    VARCHAR(200),                   -- SEO + a11y
  caption     VARCHAR(200),
  service_id  INT NULL,                       -- optional link to a service
  visible     TINYINT(1) DEFAULT 1,
  sort_order  INT DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_gallery_service FOREIGN KEY (service_id)
    REFERENCES services(id) ON DELETE SET NULL
);
```

**Extensibility built in now (no extra work):**
- `services.duration_min` and `slug` exist from day one — booking needs both. Adding booking later requires **zero changes to the `services` table**.
- `active`/`visible` flags = soft delete, so historical references (future bookings → services) never break.
- Timestamps everywhere → future cache invalidation / "what changed" queries are trivial.

```sql
-- 002_bookings.sql -- FORWARD-LOOKING. Create the FILE now (commented/stubbed),
-- run it only when the booking milestone starts. Designed so it bolts on:

CREATE TABLE availability_rules (        -- weekly working hours (Tue–Sat 09–19)
  id          INT AUTO_INCREMENT PRIMARY KEY,
  weekday     TINYINT NOT NULL,          -- 0=Sun..6=Sat
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  active      TINYINT(1) DEFAULT 1
);

CREATE TABLE availability_blocks (       -- one-off closures/holidays
  id          INT AUTO_INCREMENT PRIMARY KEY,
  block_date  DATE NOT NULL,
  start_time  TIME, end_time TIME,       -- NULL = whole day off
  reason      VARCHAR(120)
);

CREATE TABLE bookings (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  service_id   INT NOT NULL,
  customer_name  VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30)  NOT NULL,  -- WhatsApp number
  starts_at    DATETIME NOT NULL,
  ends_at      DATETIME NOT NULL,        -- derived from service.duration_min
  status       ENUM('pending','confirmed','cancelled','done') DEFAULT 'pending',
  notes        TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_booking_service FOREIGN KEY (service_id) REFERENCES services(id),
  INDEX idx_bookings_slot (starts_at, ends_at)
);
```

## Data Flow

### Public read flow (SEO-critical)

```
Crawler / visitor hits  /
        ↓
Nitro renders page (SSR)  ──useFetch('/api/services')──► services.get.ts
        ↓                                                      ↓
HTML with services+gallery                            listActiveServices()
already embedded  ◄───────────────────────────────────────  MySQL pool
        ↓
swr cache stores the HTML (TTL 10 min) → next visitor served instantly
```
**Rendering decision (justified for SEO):** marketing route uses **`swr`** SSR, not client fetch and not full prerender. Client-only fetch would leave the initial HTML empty → bad for Google indexing of services/prices. Full `prerender` would freeze content at build time, breaking "Daniela edits without a rebuild." `swr` is the correct middle: crawler-visible HTML + editable content + static-like speed.

### Admin write flow (no SEO, security-critical)

```
Daniela (logged in) edits a price in /admin/servicos (SPA, ssr:false)
        ↓ $fetch
PUT /api/admin/services/:id  ──requireUserSession()──► 401 if no session
        ↓ (authed)
updateService()  ──►  MySQL UPDATE
        ↓
Public swr cache expires within TTL → new price appears on the site
```

### Image upload flow

```
Admin selects file in GalleryUploader
        ↓ multipart POST /api/admin/gallery/upload
readMultipartFormData(event)  → validate type/size (jpeg/png/webp, ≤ ~5MB)
        ↓
images.ts: write to /public/uploads/<yyyy>/<uuid>.webp  (optionally re-encode)
        ↓
gallery repo: INSERT row (file_path, alt_text, sort_order)
        ↓
Served on public site via <NuxtImg src="/uploads/..."> → @nuxt/image (IPX)
        generates responsive/optimized variants on the fly
```
**Image decision:** store originals on Hostinger disk under `/public/uploads/` (not as DB blobs, not external CDN — matches the "self-hosted only" constraint). `@nuxt/image` with the IPX provider handles resizing/WebP/lazy at request time, giving Core Web Vitals wins without a cloud image service. Keep uploads OUT of the Git repo (gitignore) so deploys don't wipe them — confirm Hostinger persists `/public/uploads/` across deploys; if GitHub auto-deploy overwrites the dir, store uploads in a sibling path served via a Nitro static route instead.

## Suggested Build Order

Strict dependency order — each layer needs the one before it:

```
1. DB foundation        →  2. Public read API   →  3. Marketing site
   (schema + pool)          (services/gallery       (SSR pages consuming
                             GET endpoints)          the API, SEO, theme)
                                                            │
4. Auth boundary        →  5. Admin CRUD API     →  6. Admin UI
   (nuxt-auth-utils,        (admin/services +        (login + servicos +
    login, session)          gallery handlers,        galeria screens)
                             requireUserSession)            │
                                                     7. Image pipeline
                                                        (upload + @nuxt/image)
```

| Order | Component | Depends on | Why first/blocking |
|-------|-----------|-----------|--------------------|
| 1 | MySQL schema + pool + repos | — | Nothing reads data without it |
| 2 | Public GET API | 1 | Pages need an endpoint to SSR-fetch |
| 3 | Marketing pages (SSR, SEO, theme, WhatsApp) | 2 | Core value: the site itself. Can ship here. |
| 4 | Auth (login/session/middleware) | 1 | Gate must exist before any admin write |
| 5 | Admin CRUD API | 1, 4 | Writes must be authenticated |
| 6 | Admin UI screens | 5 | UI calls the CRUD API |
| 7 | Image upload + optimization | 5, 6 | Gallery management completes admin |

**Key implication for the roadmap:** Steps 1–3 are a shippable, valuable slice (a fast, SEO-good marketing site with DB-driven content) even if the admin is hardcoded/seeded initially. Auth + admin (4–7) is a second phase. The site delivers Core Value after phase 3; admin is the "edit it yourself" upgrade.

## The Booking Module Seam (stub now, build later)

The goal: adding online booking later touches **only new files**, never rewrites existing ones. Stub these now:

| Seam element | Stub now | Pays off later |
|--------------|----------|----------------|
| **`services.duration_min` column** | Add column in `001_init.sql`; expose in admin service form | Booking computes `ends_at` without altering schema |
| **`services.slug`** | Populate from day one | Deep-link booking to a specific service |
| **`db/migrations/002_bookings.sql`** | Write the file (un-run) with the booking/availability tables above | Run one migration to add the entire data layer |
| **`server/utils/repositories/bookings.ts`** | Create file exporting typed function signatures that `throw new Error('not implemented')` | Fill in bodies; API/UI shape already agreed |
| **Route namespace `/api/booking/**` and `/agendar` page** | Reserve in `routeRules` and a placeholder; today the "Agendar" CTA points to WhatsApp via `useWhatsApp()` | Swap CTA target from `wa.me` to `/agendar` — one composable change |
| **`useWhatsApp()` composable as the booking entry point** | All "agendar" buttons call this one composable | Becomes the single switch: WhatsApp → online flow |

**Seam principle:** because components never touch SQL and always go through `/api/*` + repositories, the booking module is purely *additive*: new tables (already drafted), a new repository (already stubbed), new `/api/booking` handlers, and a new `/agendar` page. The existing services/gallery code, the public site, and the admin all remain untouched. The only edit to existing code is repointing the "Agendar" CTA — isolated inside one composable.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0–1k visitors/mo (reality for a solo studio) | Current design is more than enough. Single Nitro process, pool of ~5 connections, `swr` cache. |
| 1k–50k visitors/mo | `swr` already absorbs traffic (HTML served from cache, not MySQL each hit). Ensure `connectionLimit` ≤ Hostinger's MySQL cap. Enable Hostinger CDN for `/uploads`. |
| 50k+ / booking heavy | Add an index review on `bookings(starts_at)`; consider moving uploads to object storage if disk grows. Still single-node viable. |

### Scaling Priorities
1. **First bottleneck:** MySQL connections, not CPU. The shared pool + `swr` caching prevents connection exhaustion — get this right in phase 1.
2. **Second bottleneck:** Image weight on Core Web Vitals. Solved by `@nuxt/image` + WebP; do not ship raw uploads.

## Anti-Patterns

### Anti-Pattern 1: Fetching DB content client-side on the marketing page
**What people do:** `onMounted(() => fetch('/api/services'))` to fill the page.
**Why it's wrong:** Initial HTML is empty → Google indexes nothing; FCP suffers. Violates the SEO requirement.
**Do this instead:** `await useFetch('/api/services')` so it runs during SSR and content is in the HTML; cache with `swr`.

### Anti-Pattern 2: Trusting page middleware as security
**What people do:** Guard `/admin` with route middleware only.
**Why it's wrong:** Anyone can hit `/api/admin/...` directly; middleware on the *page* doesn't protect the *API*.
**Do this instead:** `requireUserSession(event)` (or a `server/middleware` guard on `/api/admin/**`) on every admin handler.

### Anti-Pattern 3: Storing images as MySQL BLOBs or hardcoding gallery in code
**What people do:** Bloat the DB with binaries, or keep `gallery.js` arrays.
**Why it's wrong:** Bloated DB/backups; defeats the "Daniela manages it herself" requirement.
**Do this instead:** Files on disk under `/public/uploads`, metadata rows in `gallery_images`, served via `@nuxt/image`.

### Anti-Pattern 4: Building bookings now "to be safe"
**What people do:** Implement full booking logic in v1.
**Why it's wrong:** Out of scope; adds calendar/availability complexity with no current value.
**Do this instead:** Stub the seam (columns, migration file, repo signatures, route namespace) and ship WhatsApp.

### Anti-Pattern 5: Deploying SSR to a non-Business Hostinger plan
**What people do:** Assume any Hostinger plan runs Nitro.
**Why it's wrong:** Persistent Node SSR needs Business/Cloud; shared plans only serve static files.
**Do this instead:** Confirm Business/Cloud plan (managed Node + MySQL). Fallback: `nuxt generate` static + a tiny external API is NOT desired here, so the plan must support Node.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| WhatsApp | `wa.me/<number>?text=<encoded>` deep links built in `useWhatsApp()` | No API; pre-fill message per service/slug. This is the conversion path. |
| Google (SEO) | SSR HTML + `LocalBusiness` JSON-LD, sitemap, OG tags | Use `@nuxtjs/seo` / `useSchemaOrg`; depends on SSR content from API. |
| Hostinger MySQL | `mysql2/promise` pool via `runtimeConfig.databaseUrl` | Mind connection cap; pool created once in `server/plugins/db.ts`. |
| Hostinger disk + CDN | Static `/public/uploads`, optimized by `@nuxt/image` (IPX) | Verify uploads persist across GitHub auto-deploys. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Vue components ↔ data | HTTP to `/api/*` (`useFetch`/`$fetch`) | Components never import repositories or `mysql2`. |
| API handlers ↔ MySQL | Repository functions only | All SQL isolated → the booking seam works. |
| Public ↔ Admin | Shared app, split by layout + `routeRules` + auth | One deploy, two experiences. |
| Site v1 ↔ Booking v2 | New `/api/booking` + `/agendar`, additive only | Existing code unchanged except one CTA target in `useWhatsApp()`. |

## Sources

- [Nuxt 4 — server/ directory (Nitro handlers, api/routes/middleware/utils/plugins)](https://nuxt.com/docs/4.x/guide/directory-structure/server) — HIGH (official)
- [Nuxt 4 — Rendering modes & routeRules (prerender/swr/isr/ssr:false)](https://nuxt.com/docs/4.x/guide/concepts/rendering) — HIGH (official)
- [Hostinger — Node.js / Nuxt hosting (Business plan, managed MySQL, GitHub deploy)](https://www.hostinger.com/web-apps-hosting/nuxt-hosting) — HIGH
- [Hostinger — Is Node.js supported](https://support.hostinger.com/en/articles/1583661-is-node-js-supported-at-hostinger) — HIGH
- nuxt-auth-utils (sealed cookie sessions, requireUserSession/useUserSession) — MEDIUM (well-established module; pin version at plan time)
- Local scaffold inspection: `nuxt-app/` Nuxt 4.4.8, `app/` srcDir confirmed — HIGH

---
*Architecture research for: Nuxt 4 marketing site + admin/CMS, self-hosted MySQL, booking-ready*
*Researched: 2026-06-23*
