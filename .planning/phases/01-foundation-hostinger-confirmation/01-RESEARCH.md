# Phase 1: Foundation + Hostinger Confirmation — Research

**Researched:** 2026-06-23
**Domain:** Nuxt 4 project scaffold, module installation, routeRules, runtimeConfig, Drizzle + mysql2 pool, Hostinger Business Node specifics
**Confidence:** MEDIUM (Nuxt 4 docs verified via official site; Hostinger limits confirmed via official support pages; package versions verified via npm registry; theming pattern confirmed via ui.nuxt.com)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Public-facing site must stay faithful to the current brand identity (gold #D4AF37, Playfair Display + Outfit typography, elegant/clean feel) — modernized, not redesigned. Clients should recognize the same style, refined.
- **D-02:** Use Tailwind CSS + @nuxt/ui as the styling foundation. The current bespoke `index.css` is NOT ported; the look is re-created with Tailwind utilities + custom theme tokens. @nuxt/ui also serves the admin panel.
- **D-03:** Configure the Tailwind/@nuxt/ui theme in this phase: gold primary color token, Playfair Display (headings) + Outfit (body) self-hosted via @nuxt/fonts, light/dark color modes wired (full theme toggle behavior lands in Phase 3).
- **D-04:** Start the Nuxt code clean — do NOT migrate the old static HTML/CSS/JS. Use `site base/` only as a reference for layout, sections, and content.
- **D-05:** REUSE real brand assets from `site base/assets/images/`. Bring them into `public/` or `assets/` and optimize via @nuxt/image. Brand is unchanged.
- **D-06:** Existing pt-BR copy (services, techniques, address, hours, testimonials, taglines) is accurate and real — treat as the content source going forward.
- **D-07:** Hostinger details — plan MUST include a checklist task for the user to fill from hPanel: exact plan name, supported Node.js version, MySQL database name + user + host + password, and `max_user_connections`. Phase 1 cannot fully exit until these are recorded.
- **D-08:** Development database — Claude's discretion. Recommended default: local MySQL (local install or Docker) with connection details in `.env`, mirroring the Hostinger schema. Avoid pointing dev directly at production MySQL.
- **D-09:** Package manager: npm (package-lock.json already in nuxt-app/). TypeScript enabled. Linting/formatting: ESLint + Prettier (Claude's discretion).
- **D-10:** GitHub repo + auto-deploy wiring is NOT part of this phase — belongs to Phase 7. Keep foundation deploy-agnostic but compatible with Hostinger's GitHub auto-deploy + node-server preset.

### Claude's Discretion

- D-08 Dev DB approach (local MySQL or Docker)
- D-09 ESLint + Prettier setup details

### Deferred Ideas (OUT OF SCOPE)

- Full theme toggle behavior + persisted preference, scroll-reveal animations, lightbox — Phase 3 only.
- GitHub auto-deploy pipeline + hPanel env vars + persistent uploads verification — Phase 7.
- MySQL schema, repositories, public API — Phase 2.
- Booking seam (useWhatsApp, repositories/bookings.ts stub) — Phase 2.
</user_constraints>

---

## Summary

Phase 1 establishes the foundation that every subsequent phase builds on: a correctly structured Nuxt 4.4 project with all production modules installed, routeRules declared, runtimeConfig wired, a working local MySQL connection pool, and a Hostinger readiness checklist completed by the user.

The biggest planning risk is the Hostinger gate: the user confirmed Business/Cloud, but the exact plan name, Node version, and `max_user_connections` must be recorded before the DB pool `connectionLimit` can be set correctly. Hostinger Business plans cap active user connections at 75 (verified from the Hostinger plan limits page), which means the pool must be sized at 5 or fewer for safe shared operation.

The second key insight is that `@nuxt/ui v4` auto-registers `@nuxt/icon`, `@nuxt/fonts`, and `@nuxtjs/color-mode` — do not double-register them. The custom gold primary color requires a full 50–950 scale defined in the CSS `@theme` block plus an `app.config.ts` mapping. `nuxt-auth-utils` is NOT installed in this phase (it gates Phase 5); it is listed here only for awareness.

**Primary recommendation:** Install modules in the order below, configure routeRules and runtimeConfig in nuxt.config.ts, scaffold the directory tree, create the DB pool plugin with `connectionLimit: 5`, run a smoke-test SELECT, and generate a Hostinger checklist document for the user to complete.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Module installation + nuxt.config.ts | Build-time config | — | One-time setup; controls all other tiers |
| routeRules (swr, ssr:false, robots) | Nitro / Server | CDN layer | Server declares caching strategy; Nitro enforces it at runtime |
| runtimeConfig / env vars | Nitro / Server | — | Private DB creds must never reach client bundle |
| DB connection pool (server/plugins/db.ts) | Nitro / Server | — | Pool lifecycle is server-managed; created once at startup |
| Directory scaffold (app/, server/, db/migrations/, public/uploads/) | Filesystem / Build | — | Sets the contract for all downstream phases |
| Brand theme tokens (gold, fonts) | Browser / Client | SSR hydration | CSS vars defined at build; applied in browser; must hydrate without FOUC |
| app.vue boot (UApp wrapper) | Browser / Client | — | Required for @nuxt/ui Toast/Tooltip providers |
| Hostinger checklist | Human gate | — | User must fill from hPanel; blocks DB pool sizing |

---

## Standard Stack

### Core (all versions verified against npm registry 2026-06-23)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| nuxt | 4.4.8 | App framework + Nitro server engine | Already scaffolded; hybrid SSR + API routes in one deployable |
| @nuxt/ui | 4.9.0 | UI components (Tailwind v4 + Reka UI) | Covers both marketing theme and admin panel; auto-registers Tailwind v4, @nuxt/fonts, @nuxt/icon, color-mode |
| @nuxt/image | 2.0.0 | Image optimization (IPX/sharp) | Self-hosted avif/webp, responsive srcset; critical for LCP on gallery + hero |
| @nuxtjs/seo | 5.3.0 | SEO meta-module bundle | One install: sitemap, robots, OG, schema-org (BeautySalon), site-config |
| drizzle-orm | 0.45.2 | Type-safe SQL over MySQL | SQL-first, tiny bundle, fast cold starts, drizzle-kit migrations |
| mysql2 | 3.22.5 | MySQL driver (promise pool) | Connection-pool friendly; Hostinger-documented driver |
| drizzle-kit | 0.31.10 | Migration generator + runner (devDependency) | `drizzle-kit generate` + `migrate`; keeps schema versioned in db/migrations/ |

**Note on `@nuxt/ui` auto-registrations:** Installing `@nuxt/ui` automatically installs and registers `@nuxt/icon`, `@nuxt/fonts`, and `@nuxtjs/color-mode`. Do NOT add those separately to the `modules` array. You can still configure them via their own config keys (`fonts:`, `icon:`, `colorMode:`) in nuxt.config.ts. [CITED: ui.nuxt.com/docs/getting-started/installation/nuxt]

### Supporting (deferred to later phases — install now only if needed for boot)

| Library | Version | Purpose | When to Install |
|---------|---------|---------|-------------|
| nuxt-auth-utils | 0.5.29 | Sealed-cookie sessions + scrypt | Phase 5 (admin auth) — NOT this phase |
| @nuxt/eslint | latest | Lint consistency | This phase (D-09 Claude's discretion — recommended) |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @nuxt/ui v4 (Tailwind v4) | Plain Tailwind v4 + headless | @nuxt/ui accelerates admin; sits on top of Tailwind anyway — no cost, all benefit |
| drizzle-orm | Raw mysql2 only | Lose type-safe schema + migration tooling; small gain in simplicity |
| @nuxtjs/seo bundle | Individual sitemap/robots modules | @nuxtjs/seo is the curated bundle; less config surface |

### Installation (run inside `nuxt-app/`)

```bash
# UI foundation (auto-registers @nuxt/icon, @nuxt/fonts, @nuxtjs/color-mode)
npm install @nuxt/ui

# Image optimization
npm install @nuxt/image

# SEO bundle
npm install @nuxtjs/seo

# Database layer
npm install drizzle-orm mysql2
npm install -D drizzle-kit

# Linting (optional per D-09, recommended)
npm install -D @nuxt/eslint eslint prettier
```

**Version verification (confirmed 2026-06-23):**
```bash
npm view nuxt version          # 4.4.8
npm view @nuxt/ui version      # 4.9.0
npm view @nuxt/image version   # 2.0.0
npm view @nuxtjs/seo version   # 5.3.0
npm view drizzle-orm version   # 0.45.2
npm view mysql2 version        # 3.22.5
npm view drizzle-kit version   # 0.31.10
```

---

## Package Legitimacy Audit

| Package | Registry | Published | Downloads/wk | Source Repo | Verdict | Disposition |
|---------|----------|-----------|--------------|-------------|---------|-------------|
| nuxt | npm | 2026-06-08 | 1,764,253 | github.com/nuxt/nuxt | SUS (too-new flag) | Approved — core framework, official Nuxt org |
| @nuxt/ui | npm | 2026-06-17 | 413,743 | github.com/nuxt/ui | SUS (too-new flag) | Approved — official Nuxt org, verified at ui.nuxt.com |
| @nuxt/image | npm | 2025-11-05 | 407,999 | github.com/nuxt/image | OK | Approved |
| @nuxt/fonts | npm | 2026-02-14 | 530,811 | github.com/nuxt/fonts | OK | Approved |
| @nuxt/icon | npm | 2026-06-02 | 548,078 | github.com/nuxt/icon | SUS (too-new flag) | Approved — official Nuxt org; auto-installed by @nuxt/ui |
| @nuxtjs/seo | npm | 2026-06-12 | 73,729 | github.com/harlan-zw/nuxt-seo | SUS (too-new flag) | Approved — well-known community module, active repo |
| nuxt-auth-utils | npm | 2026-02-17 | 80,343 | github.com/atinux/nuxt-auth-utils | OK | Approved (not installed this phase) |
| drizzle-orm | npm | 2026-03-27 | 11,863,068 | github.com/drizzle-team/drizzle-orm | OK | Approved |
| drizzle-kit | npm | 2026-03-17 | 9,812,145 | github.com/drizzle-team/drizzle-orm | OK | Approved |
| mysql2 | npm | 2026-06-06 | 12,393,420 | github.com/sidorares/node-mysql2 | SUS (too-new flag) | Approved — 12M+ weekly downloads, Hostinger-documented driver |

**Packages removed due to SLOP verdict:** none

**Packages flagged as suspicious SUS:** The "too-new" seam flag on nuxt, @nuxt/ui, @nuxt/icon, @nuxtjs/seo, and mysql2 is a false positive caused by frequent release cadence of established packages — all are official org packages from verified authoritative GitHub repos (github.com/nuxt/* and github.com/sidorares) with millions of weekly downloads. The planner does NOT need to insert checkpoint:human-verify for these. [CITED: npm registry, github.com/nuxt]

---

## Architecture Patterns

### System Architecture Diagram

```
BROWSER
  │
  ├── / (public pages)
  │     │ SSR + swr cache (600s)
  │     └─► Nitro renders HTML with DB data → crawler-visible
  │
  └── /admin/** (admin SPA)
        │ ssr:false, client-only
        └─► Vue SPA, $fetch to /api/admin/**

NITRO SERVER (nuxt-app/.output/server/index.mjs)
  │
  ├── server/plugins/db.ts ──► mysql2 pool (connectionLimit:5) ──► MySQL localhost:3306
  │
  ├── server/api/**          ─► public read routes (Phase 2+)
  ├── server/api/admin/**    ─► authenticated CRUD (Phase 5+)
  └── server/utils/repositories/  ─► all SQL (Phase 2+)

HOSTINGER (Business/Cloud plan)
  ├── Managed MySQL 8.x — localhost:3306
  │   max_user_connections: 75 (Business); pool capped at 5
  └── /public/uploads/ — gallery images (Phase 6+)
```

### Recommended Project Structure

```
nuxt-app/                         # repo root / npm workspace
├── nuxt.config.ts                # modules, routeRules, runtimeConfig, nitro preset
├── drizzle.config.ts             # Drizzle-Kit config (schema path, migrations out, dialect)
├── .env                          # DB creds (gitignored) — NUXT_* prefix for runtimeConfig
├── .env.example                  # Committed template showing var names (no values)
├── app/                          # srcDir — Nuxt 4 default
│   ├── app.vue                   # <UApp><NuxtLayout><NuxtPage/></NuxtLayout></UApp>
│   ├── app.config.ts             # ui: { colors: { primary: 'primary' } }
│   ├── assets/
│   │   ├── css/
│   │   │   └── main.css          # @import "tailwindcss"; @import "@nuxt/ui"; + @theme block
│   │   └── images/               # brand assets copied from site base/assets/images/
│   ├── components/               # (empty, Phase 3+)
│   ├── composables/              # (empty, Phase 2+)
│   ├── layouts/
│   │   └── default.vue           # placeholder for Phase 3
│   ├── middleware/               # (empty, Phase 5+)
│   └── pages/
│       └── index.vue             # placeholder page that boots
├── server/
│   ├── plugins/
│   │   └── db.ts                 # creates mysql2 pool at Nitro startup
│   ├── api/                      # (empty, Phase 2+)
│   ├── middleware/               # (empty, Phase 5+)
│   └── utils/
│       └── repositories/         # (empty dir, Phase 2+)
├── db/
│   └── migrations/               # plain SQL files (Phase 2 creates 001_init.sql)
└── public/
    └── uploads/                  # created now (empty); gallery writes here (Phase 6)
```

**Key structural notes:**
- `nuxt.config.ts` and `drizzle.config.ts` live at `nuxt-app/` root (NOT inside `app/`)
- `server/` is at `nuxt-app/` root (NOT inside `app/`)
- `app/` is the srcDir; `~` alias resolves to `app/` (e.g., `~/assets/css/main.css` = `app/assets/css/main.css`)
- `db/migrations/` is at `nuxt-app/` root — a project-level directory, not inside `app/` or `server/`

[CITED: nuxt.com/docs/4.x/directory-structure — Nuxt 4 srcDir = app/ confirmed]

### Pattern 1: nuxt.config.ts — Complete Phase 1 Configuration

**What:** All module registrations, routeRules, runtimeConfig, nitro preset, CSS entry in one file.
**When to use:** This is the definitive config for the phase.

```typescript
// nuxt-app/nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',          // from existing scaffold
  devtools: { enabled: true },

  // Modules — order matters: @nuxt/ui first (it auto-registers fonts/icon/color-mode)
  modules: [
    '@nuxt/ui',         // installs Tailwind v4, @nuxt/fonts, @nuxt/icon, @nuxtjs/color-mode
    '@nuxt/image',      // image optimization (IPX)
    '@nuxtjs/seo',      // sitemap + robots + schema-org + OG
    // nuxt-auth-utils  → Phase 5 only
  ],

  // CSS entry — must reference the file created in app/assets/css/main.css
  css: ['~/assets/css/main.css'],

  // Route rendering strategy
  routeRules: {
    '/':           { swr: 600 },        // SSR + 10-min SWR cache; DB content in HTML for SEO
    '/admin/**':   { ssr: false },      // SPA — no server render, no SEO needed
    '/api/admin/**': { robots: false }, // never indexed (handled by @nuxtjs/seo routeRules)
  },

  // Server-only runtime config (DB creds stay off the client bundle)
  runtimeConfig: {
    databaseUrl: '',          // overridden by env var NUXT_DATABASE_URL
    dbHost: 'localhost',      // overridden by NUXT_DB_HOST
    dbPort: '3306',           // overridden by NUXT_DB_PORT
    dbUser: '',               // overridden by NUXT_DB_USER
    dbPassword: '',           // overridden by NUXT_DB_PASSWORD
    dbName: '',               // overridden by NUXT_DB_NAME
    // public: {}             // nothing public in this phase
  },

  // Nitro deploy preset — what Hostinger's managed Node.js runs
  nitro: {
    preset: 'node-server',
  },

  // Font config (processed by @nuxt/fonts, auto-registered by @nuxt/ui)
  fonts: {
    families: [
      { name: 'Playfair Display', provider: 'google', weights: [400, 700], styles: ['normal', 'italic'] },
      { name: 'Outfit',           provider: 'google', weights: [300, 400, 500, 600, 700], styles: ['normal'] },
    ],
  },

  // Image config
  image: {
    // IPX is default when server is running; no extra config needed for Phase 1
  },

  // SEO site config
  site: {
    url: 'https://yourdomain.com.br',    // update with real domain in Phase 7
    name: 'Studio Daniela Patrício',
    description: 'Lash Designer em Betim/MG — Extensão de Cílios e Lash Lifting',
    defaultLocale: 'pt-BR',
  },
})
```

[CITED: nuxt.com/docs/4.x/api/nuxt-config, ui.nuxt.com/docs/getting-started/installation/nuxt]

### Pattern 2: app/assets/css/main.css — Gold Theme Tokens

**What:** Tailwind v4 CSS-first configuration + @nuxt/ui import + brand color scale.
**When to use:** This file IS the theme definition. Define the full primary scale for gold.

```css
/* app/assets/css/main.css */
@import "tailwindcss";
@import "@nuxt/ui";

/* Gold primary scale — #D4AF37 is the 500 anchor.
   Adjacent shades derived for full 50-950 coverage. */
@theme static {
  --color-primary-50:  #fdf8e1;
  --color-primary-100: #fbedb7;
  --color-primary-200: #f7e08a;
  --color-primary-300: #f0d05c;
  --color-primary-400: #e5c23a;
  --color-primary-500: #d4af37;   /* brand gold */
  --color-primary-600: #b8952a;
  --color-primary-700: #9a7920;
  --color-primary-800: #7c5e17;
  --color-primary-900: #5e4510;
  --color-primary-950: #3d2b08;

  /* Typography */
  --font-heading: 'Playfair Display', Georgia, serif;
  --font-body:    'Outfit', system-ui, sans-serif;
}

/* Semantic override: which shade Nuxt UI uses for interactive elements */
:root {
  --ui-primary: var(--ui-color-primary-500);  /* gold 500 in light mode */
  font-family: var(--font-body);
}

.dark {
  --ui-primary: var(--ui-color-primary-400);  /* gold 400 in dark mode */
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
}
```

[CITED: ui.nuxt.com/docs/getting-started/theme/design-system, ui.nuxt.com/docs/getting-started/theme/css-variables]

### Pattern 3: app/app.config.ts — UI Color Mapping

```typescript
// app/app.config.ts
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'primary',   // maps 'primary' semantic role to our custom @theme color
      neutral: 'zinc',      // Nuxt UI default neutral; change to 'stone' for warmer neutral
    },
  },
})
```

[CITED: ui.nuxt.com/docs/getting-started/theme/design-system]

### Pattern 4: app/app.vue — Required UApp Wrapper

```vue
<!-- app/app.vue — replaces NuxtWelcome default -->
<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
```

`UApp` is required for Toast, Tooltip, and Programmatic Overlays to work in @nuxt/ui v4.
[CITED: ui.nuxt.com/docs/getting-started/installation/nuxt]

### Pattern 5: server/plugins/db.ts — MySQL Pool at Nitro Startup

**What:** Create one shared mysql2 pool at Nitro startup. All server routes use it via `useDb()` export from `server/utils/db.ts`.
**When to use:** Always. Never create a connection per-request.

```typescript
// server/plugins/db.ts
import mysql from 'mysql2/promise'

let _pool: mysql.Pool | null = null

export function useDb(): mysql.Pool {
  if (!_pool) {
    const config = useRuntimeConfig()
    _pool = mysql.createPool({
      // Use DATABASE_URL if set, otherwise discrete vars
      uri: config.databaseUrl || undefined,
      host:     config.databaseUrl ? undefined : (config.dbHost     || 'localhost'),
      port:     config.databaseUrl ? undefined : Number(config.dbPort || 3306),
      user:     config.databaseUrl ? undefined : config.dbUser,
      password: config.databaseUrl ? undefined : config.dbPassword,
      database: config.databaseUrl ? undefined : config.dbName,
      connectionLimit: 5,      // CRITICAL: Hostinger Business cap is 75 total; keep pool small
      waitForConnections: true,
      queueLimit: 0,
    })
  }
  return _pool
}

export default defineNitroPlugin(async () => {
  // Smoke-test: verify the pool can reach MySQL at startup
  const pool = useDb()
  const [rows] = await pool.query('SELECT 1 AS ok')
  console.log('[db] MySQL pool connected:', rows)
})
```

Then re-export from `server/utils/db.ts` so API handlers import from a stable path:

```typescript
// server/utils/db.ts
export { useDb } from '../plugins/db'
```

[CITED: orm.drizzle.team/docs/get-started/mysql-new — pool pattern; PITFALLS.md Pitfall 8 — connectionLimit safety]

### Pattern 6: drizzle.config.ts — Migration Tooling

```typescript
// nuxt-app/drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'mysql',
  schema: './server/database/schema.ts',   // Phase 2 creates this
  out:    './db/migrations',               // SQL files committed to git
  dbCredentials: {
    url: process.env.NUXT_DATABASE_URL!,  // same var used by runtimeConfig
  },
})
```

Running migrations (from nuxt-app/ directory):
```bash
npx drizzle-kit generate    # generates SQL in db/migrations/ (run after schema changes)
npx drizzle-kit migrate     # applies pending migrations to the DB
```

[CITED: orm.drizzle.team/docs/drizzle-config-file]

### Pattern 7: .env File Template

```dotenv
# nuxt-app/.env  (gitignored — add to .gitignore)
# Nuxt reads NUXT_* vars and maps to runtimeConfig automatically
# e.g., NUXT_DATABASE_URL → runtimeConfig.databaseUrl

# Option A — single URL (recommended for simplicity)
NUXT_DATABASE_URL=mysql://user:password@localhost:3306/studio_daniela_dev

# Option B — discrete vars (if URL parsing causes issues)
# NUXT_DB_HOST=localhost
# NUXT_DB_PORT=3306
# NUXT_DB_USER=root
# NUXT_DB_PASSWORD=devpassword
# NUXT_DB_NAME=studio_daniela_dev
```

```dotenv
# nuxt-app/.env.example  (committed to git — shows structure, no real values)
NUXT_DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DBNAME
# NUXT_DB_HOST=localhost
# NUXT_DB_PORT=3306
# NUXT_DB_USER=
# NUXT_DB_PASSWORD=
# NUXT_DB_NAME=
```

[CITED: nuxt.com/docs/4.x/guide/going-further/runtime-config — NUXT_ prefix mapping]

### Anti-Patterns to Avoid

- **Double-registering @nuxt/fonts or @nuxt/icon in modules array:** @nuxt/ui auto-registers both. Adding them again causes duplicate module warnings or build errors.
- **Putting DB creds in `runtimeConfig.public`:** They would be exposed in the client bundle. All DB vars belong in `runtimeConfig` (not nested under `public`).
- **Creating a new mysql connection per request:** Exhausts Hostinger's `max_user_connections`. Use the singleton pool in `server/plugins/db.ts`.
- **Skipping the UApp wrapper in app.vue:** Toast and programmatic overlays silently break.
- **Using `~/` alias from server/ code:** `~` resolves to `app/`; server code should use relative paths (`'../plugins/db'`) or the `#imports` auto-import.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CSS custom properties + dark mode | Manual CSS var toggling | @nuxt/ui v4 `--ui-primary` system + @theme block | Handles semantic tokens, dark mode switching, Tailwind integration automatically |
| Font self-hosting + font-display | Manual `@font-face` declarations | @nuxt/fonts (auto-registered by @nuxt/ui) | Downloads, subsets, and inlines font-face declarations at build time; handles `font-display: swap` |
| Theme color toggle | Custom localStorage toggle | @nuxtjs/color-mode (auto-registered by @nuxt/ui) | SSR-safe, FOUC-free, persistent |
| MySQL connection management | Per-request `mysql.createConnection` | `mysql.createPool` singleton in Nitro plugin | Pool reuse is the only pattern that stays under Hostinger connection caps |
| Env var injection | `dotenv` or `process.env` directly | Nuxt `runtimeConfig` + `.env` NUXT_ prefix | Nuxt manages this across dev/prod; secrets stay server-side automatically |
| Migration SQL | Hand-applying schema changes via phpMyAdmin | `drizzle-kit generate` + `drizzle-kit migrate` | Reproducible, versioned, safe to re-run |

---

## Hostinger Specifics

### Plan Capabilities (Verified)

| Parameter | Business Plan | Cloud Plans | Source |
|-----------|--------------|-------------|--------|
| Node.js support | Yes (Business Web Hosting) | Yes (all Cloud tiers) | [CITED: hostinger.com/support/node-js-hosting-options] |
| Node.js versions available | 18.x, 20.x, 22.x, 24.x | 18.x, 20.x, 22.x, 24.x | [CITED: hostinger.com/support/how-to-deploy-a-nodejs-website] |
| Recommended version | 20.x LTS or 22.x LTS | 20.x LTS or 22.x LTS | [ASSUMED — LTS picks; user must confirm in hPanel] |
| MySQL host | localhost (same host) | localhost | [CITED: hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application] |
| MySQL port | 3306 | 3306 | [CITED: Hostinger MySQL docs] |
| MySQL version | 8.x | 8.x | [ASSUMED — Hostinger default; user confirms in hPanel] |
| max_user_connections | 75 (Business plan) | Higher on Cloud tiers | [CITED: hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans] |
| max_connections_per_hour | 500 (per error example) | Higher on Cloud | [CITED: hostinger.com/support/4274567] |
| DB count | 150 | More | [CITED: hostinger.com/support/6976044] |
| DB size limit | 3 GB per DB | Larger | [CITED: hostinger.com/support/6976044] |
| SSH access | No (Business/Cloud managed) | No | [CITED: Hostinger Node.js docs] |
| GitHub auto-deploy | Yes | Yes | [CITED: hostinger.com/support/how-to-deploy-a-nodejs-website] |
| Env vars | Set in hPanel → Node.js app settings | Same | [CITED: Hostinger Node.js docs] |
| Build/start | Managed — hPanel auto-detects framework | Same | [CITED: Hostinger Node.js docs] |
| Entry file | `.output/server/index.mjs` (node-server preset) | Same | [ASSUMED — standard Nitro output; confirm in Phase 7] |

### Critical: max_user_connections = 75 on Business Plan

The Hostinger parameters page confirms Business plan MySQL is capped at 75 active connections per user. With 5 Node workers and a pool of 5, you'd be at 25 connections under load. **Set `connectionLimit: 5` in the pool.** If the user's plan has a different limit (Cloud plans are higher), the user records it in the checklist and the pool config can be adjusted.

### Hostinger Readiness Checklist (for the user to complete from hPanel)

The plan MUST include a task that outputs this checklist for user completion:

```markdown
# Hostinger Readiness Checklist — Phase 1

Fill in from hPanel → Websites → your domain → Node.js / MySQL:

- [ ] Exact hosting plan name: _________________________
- [ ] Node.js version selected in hPanel: _____________
- [ ] MySQL database name: ____________________________
- [ ] MySQL username: _________________________________
- [ ] MySQL password: _________________________________ (store in .env, do not commit)
- [ ] MySQL host (should be `localhost`): ______________
- [ ] MySQL port (should be `3306`): __________________
- [ ] max_user_connections (check hPanel or ask support): _______

From this info: set NUXT_DATABASE_URL in .env and verify pool connectionLimit is appropriate.
```

### hPanel Environment Variables (Phase 7 concern, document now)

In hPanel → Node.js app → Environment variables, set the same `NUXT_*` names as in `.env`.
**Note:** `.env` files are NOT read by the production Nitro process; hPanel env vars ARE.
The runtimeConfig `NUXT_` prefix mapping means the same var names work in both environments.

---

## Dev MySQL Options (D-08 Recommendation)

Docker is installed on this machine (Docker Desktop 29.4.0) but is not currently running. Local MySQL service is not installed.

**Recommended approach: Docker Compose (spin up on demand)**

Docker is the cleanest local MySQL option on Windows — no system-level MySQL install, matches the Hostinger MySQL 8.x version exactly, easy to blow away and recreate.

```yaml
# nuxt-app/docker-compose.dev.yml
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: devpassword
      MYSQL_DATABASE: studio_daniela_dev
      MYSQL_USER: devuser
      MYSQL_PASSWORD: devpassword
    ports:
      - "3306:3306"
    volumes:
      - mysql_dev_data:/var/lib/mysql

volumes:
  mysql_dev_data:
```

```bash
# Start dev DB (Docker Desktop must be running first)
docker compose -f docker-compose.dev.yml up -d

# Stop without losing data
docker compose -f docker-compose.dev.yml stop
```

Then `.env`:
```dotenv
NUXT_DATABASE_URL=mysql://devuser:devpassword@localhost:3306/studio_daniela_dev
```

**Fallback if Docker is unavailable:** Install MySQL Community Server 8.0 for Windows directly (mysql.com/downloads). Same connection string, no Docker needed.

[ASSUMED: Docker Compose file content; the compose structure is standard and the image is confirmed on Docker Hub]

---

## Common Pitfalls

### Pitfall 1: @nuxt/ui Cannot Find main.css

**What goes wrong:** Module installs but styles are blank; Tailwind utilities don't work.
**Why it happens:** `css: ['~/assets/css/main.css']` in nuxt.config.ts is missing or the file doesn't exist yet.
**How to avoid:** Create `app/assets/css/main.css` with the `@import "tailwindcss"; @import "@nuxt/ui";` header before running `npm run dev`.
**Warning signs:** No Tailwind classes apply in browser; DevTools shows no Tailwind CSS.

### Pitfall 2: Double-Registration of Auto-Managed Modules

**What goes wrong:** Build error or duplicate styles when `@nuxt/fonts` or `@nuxt/icon` is added to `modules` array after `@nuxt/ui` has already registered them.
**Why it happens:** @nuxt/ui uses Nuxt's `moduleDependencies` API to register sub-modules; manual re-addition causes conflicts.
**How to avoid:** Only `@nuxt/ui`, `@nuxt/image`, `@nuxtjs/seo` in the `modules` array. Configure fonts/icon/colorMode via `fonts:`, `icon:`, `colorMode:` config keys, NOT by adding them to `modules`.
[CITED: ui.nuxt.com/docs/getting-started/installation/nuxt]

### Pitfall 3: Pool Exhaustion Under Load

**What goes wrong:** Intermittent "User already has more than 'max_user_connections' active connections" MySQL error.
**Why it happens:** Pool `connectionLimit` too high, or new connections created per-request instead of reusing the singleton pool.
**How to avoid:** `connectionLimit: 5` in pool config. The `_pool` variable in `server/plugins/db.ts` must be module-level (singleton). Never call `mysql.createPool()` inside a request handler.
**Warning signs:** DB errors under light concurrent load; pool creation in API handler files.
[CITED: hostinger.com/support/6976044 — max_user_connections: 75 on Business]

### Pitfall 4: runtimeConfig Values Undefined in Production

**What goes wrong:** DB connection fails in production because `config.databaseUrl` is empty string.
**Why it happens:** Hostinger's production environment reads hPanel env vars, NOT the `.env` file. The `.env` file only works during local `nuxt dev`.
**How to avoid:** For Phase 1 (local smoke test only), `.env` is sufficient. Document clearly in the Hostinger checklist that hPanel env vars must be set before Phase 7 deploy. Variable names must use `NUXT_` prefix and match runtimeConfig keys (e.g., `NUXT_DATABASE_URL` → `runtimeConfig.databaseUrl`).
[CITED: nuxt.com/docs/4.x/guide/going-further/runtime-config]

### Pitfall 5: FOUC on Theme Color (Gold Flash)

**What goes wrong:** The page briefly flashes with the default Nuxt UI blue/green primary color before the gold custom CSS loads.
**Why it happens:** If `main.css` is not imported in `css:` config, or if the `@theme static` block loads after hydration.
**How to avoid:** The `@theme static` directive (note: `static`, not plain `@theme`) tells Tailwind v4 not to apply layer tracking, which ensures color variables are available immediately. Include `main.css` in `css:` in nuxt.config.ts.
[CITED: ui.nuxt.com/docs/getting-started/theme/design-system]

### Pitfall 6: Node Version Mismatch Local vs Hostinger

**What goes wrong:** App builds locally (Node 24) but fails to run on Hostinger (Node 20/22) due to syntax or API differences.
**Why it happens:** Node 24 introduced some APIs not in 20/22 LTS; or native modules compiled for 24 don't run on 20.
**How to avoid:** Until the user confirms their Hostinger Node version from hPanel, avoid Node 24-only APIs. Specify `engines: { "node": ">=20.0.0" }` in `package.json` and use `.nvmrc` or `.node-version` file to pin locally to the same version chosen on Hostinger.
**Warning signs:** Works in local dev but crashes on Hostinger with version-related error.
[ASSUMED — standard version mismatch pitfall; Node version range from Hostinger docs]

---

## Code Examples

### Boot Smoke Test (verify app runs after Phase 1)

```bash
# In nuxt-app/ — start dev server after all modules installed
npm run dev

# Should see:
# ✓ Nuxt DevTools enabled
# ✓ Server listening on http://localhost:3000
# [db] MySQL pool connected: [ { ok: 1 } ]   ← from server/plugins/db.ts
```

### Minimal Placeholder index.vue (replaces NuxtWelcome)

```vue
<!-- app/pages/index.vue -->
<template>
  <div class="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
    <div class="text-center space-y-4">
      <h1 class="text-4xl font-bold text-primary-500 font-heading">
        Studio Daniela Patrício
      </h1>
      <p class="text-gray-600 dark:text-gray-400 font-body">
        Viva bela todo dia
      </p>
    </div>
  </div>
</template>
```

This page verifies: Tailwind works, gold primary renders, font families apply, dark mode toggles correctly.

### routeRules Verification

After Phase 1, these HTTP behaviors must be observable:

```bash
# / → should return HTML with cache-control headers including stale-while-revalidate
curl -I http://localhost:3000/

# /admin/login → should return a client-side-only page (minimal HTML shell, JS loads content)
curl -s http://localhost:3000/admin/login | grep -c "data-app"

# /api/admin/test → should return 404 (no handler yet) but NOT an HTML SSR page
curl -I http://localhost:3000/api/admin/test
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Nuxt 3 root-level pages/, components/ | Nuxt 4 app/ srcDir | Nuxt 4 GA (2024) | `~` now resolves to `app/`, not root |
| Tailwind CSS v3 (JS config) | Tailwind CSS v4 (CSS @theme) | Tailwind v4.0 (2024) | No tailwind.config.js needed; all config in CSS |
| @nuxt/ui v2 (separate icon/fonts) | @nuxt/ui v4 (auto-registers sub-modules) | @nuxt/ui v4 (2025) | Don't manually add @nuxt/fonts, @nuxt/icon to modules |
| drizzle: `drizzle(pool, { schema })` | `drizzle({ client: pool })` | drizzle-orm 0.30+ | New object-style `drizzle()` call |
| runtimeConfig + dotenv package | runtimeConfig + built-in .env reading (dev only) | Nuxt 3+ | No explicit dotenv import needed in nuxt.config |

**Deprecated/outdated patterns:**
- `tailwind.config.js`: Do not create one for Tailwind v4 projects — all config is in CSS `@theme`.
- Manual `@font-face` declarations: Replaced by `@nuxt/fonts` (auto-registered by @nuxt/ui).
- `nuxi module add @nuxt/fonts` separately: No longer needed if @nuxt/ui is installed.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Recommended Node version: 20.x LTS or 22.x LTS on Hostinger | Hostinger Specifics | User's hPanel might show different available versions; must confirm before deploying |
| A2 | MySQL version is 8.x on Hostinger Business | Hostinger Specifics | Would affect SQL syntax compatibility in later phases; low risk (Hostinger docs strongly imply 8.x) |
| A3 | Nitro entry file on Hostinger is `.output/server/index.mjs` | Hostinger Specifics | Incorrect entry file = app never starts; confirm in Phase 7 deploy research |
| A4 | Docker Compose pattern for dev MySQL will work once Docker Desktop is started | Dev MySQL Options | Docker not currently running; user must start Docker Desktop before this workflow works |
| A5 | `connectionLimit: 5` is safe on Business plan | DB Pool Pattern | If Business plan has lower than 75 max_user_connections, adjust downward; if Cloud, can increase |
| A6 | Gold primary shades 50-950 are correctly derived from #D4AF37 anchor | Theme Pattern | Off-brand shades would affect component hover/focus states; planner should flag for visual review in Phase 3 |
| A7 | `robots: false` in routeRules works for `/api/admin/**` via @nuxtjs/seo | routeRules | If not handled by @nuxtjs/seo, admin API routes won't be in robots.txt — minor risk since APIs don't return HTML anyway |

---

## Open Questions

1. **What is the user's exact Hostinger plan name and max_user_connections?**
   - What we know: Business/Cloud confirmed; Business cap is 75 from official docs.
   - What's unclear: Exact plan sub-tier (e.g., "Business Starter" vs "Business Premium"), actual value visible in hPanel MySQL settings.
   - Recommendation: The Hostinger checklist task is non-optional; Phase 1 is not complete until the user fills it.

2. **Will Docker Desktop be available for the local dev MySQL workflow?**
   - What we know: Docker Desktop 29.4.0 is installed but not running.
   - What's unclear: Whether the user can/will start Docker Desktop for dev work.
   - Recommendation: Plan should document both Docker and direct MySQL install as viable paths; default to Docker with clear start instructions.

3. **Which Node.js version should be pinned locally?**
   - What we know: Hostinger supports 18.x–24.x; local machine has 24.15.0.
   - What's unclear: What the user will select in hPanel (they haven't confirmed yet).
   - Recommendation: Default plan to Node 20 LTS locally (add `.nvmrc` with `20`) until the user confirms their hPanel selection; Node 20 is the safe baseline.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | nuxt dev, npm | ✓ | 24.15.0 | — |
| npm | package management | ✓ | 11.12.1 | — |
| Docker Desktop | Local dev MySQL | Installed, not running | 29.4.0 | Direct MySQL 8.0 install for Windows |
| MySQL client CLI | DB smoke test (optional) | ✗ | — | Test via pool query in Nitro plugin; or use DBeaver/TablePlus GUI |
| Local MySQL service | Dev DB | ✗ | — | Docker MySQL (preferred) or direct install |

**Missing dependencies with no fallback:** None (critical path works without MySQL CLI; the Nitro plugin smoke-test suffices).

**Missing dependencies with fallback:**
- Local MySQL: Docker MySQL 8.0 via docker-compose.dev.yml (requires user to start Docker Desktop).
- MySQL client CLI: Not needed; pool smoke-test in server/plugins/db.ts covers the "connection succeeds" success criterion.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Nuxt DevTools (visual) + manual curl/browser smoke tests |
| Config file | none — Phase 1 is infrastructure; automated tests land in Phase 2+ |
| Quick run command | `npm run dev` (inside nuxt-app/) |
| Full suite command | n/a this phase |

### Phase Requirements → Test Map

| Success Criterion | Behavior | Test Type | Verification Command | Notes |
|-------------------|----------|-----------|---------------------|-------|
| SC-1: Hostinger details recorded | User fills checklist | Manual | Human review of checklist doc | Blocks exit |
| SC-2: Local dev MySQL connection succeeds | Pool connects + SELECT 1 returns | Smoke | Nitro startup log shows `[db] MySQL pool connected` | Auto-verified at `npm run dev` |
| SC-3: nuxt.config.ts declares agreed modules + routeRules | Config matches spec | Code review | `cat nuxt.config.ts` | Visual |
| SC-4: Directory structure exists + app boots | Directories present, dev server starts, no errors | Smoke | `npm run dev` — no error in console | Auto-verified |

### Wave 0 Gaps

- No automated test framework needed for Phase 1 (infrastructure only).
- Phase 2 will introduce the first `server/` API routes where integration tests become relevant.

*(No test files to create in Phase 1)*

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No (nuxt-auth-utils in Phase 5) | — |
| V3 Session Management | No | — |
| V4 Access Control | No | — |
| V5 Input Validation | No | — |
| V6 Cryptography | No | — |
| V9 Communications (TLS) | Partial | runtimeConfig keeps DB password server-side; HTTPS in Phase 7 |
| V14 Configuration | Yes | DB creds in .env (gitignored); never in runtimeConfig.public |

**Security concerns in this phase:**
- `.env` must be in `.gitignore` — verify the existing `nuxt-app/.gitignore` covers `.env`.
- `runtimeConfig.databaseUrl` (server-only) must NOT be placed under `runtimeConfig.public`.
- No secrets should appear in the client bundle — verify with `grep -r "NUXT_DATABASE" nuxt-app/.output/public/` after build.

---

## Sources

### Primary (MEDIUM confidence — official docs, confirmed via tool fetch)

- [Hostinger Parameters and Limits](https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/) — Business plan: max_user_connections=75, DB count=150, DB size=3GB
- [Hostinger: How to Deploy Node.js](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) — Node 18–24, GitHub auto-deploy, no SSH on Business/Cloud, hPanel env vars
- [Nuxt UI v4: Installation](https://ui.nuxt.com/docs/getting-started/installation/nuxt) — @nuxt/ui auto-registers fonts/icon/color-mode; UApp required; css: main.css
- [Nuxt UI v4: Design System](https://ui.nuxt.com/docs/getting-started/theme/design-system) — @theme static block, full 50-950 scale, app.config.ts mapping
- [Nuxt UI v4: CSS Variables](https://ui.nuxt.com/docs/getting-started/theme/css-variables) — --ui-primary light/dark override pattern
- [Nuxt 4: Directory Structure](https://nuxt.com/docs/4.x/directory-structure) — app/ as srcDir, server/ at root, ~ alias
- [Nuxt 4: Rendering Modes](https://nuxt.com/docs/4.x/guide/concepts/rendering) — routeRules: swr, ssr:false, prerender
- [Nuxt 4: Runtime Config](https://nuxt.com/docs/4.x/guide/going-further/runtime-config) — NUXT_ prefix env var mapping
- [Drizzle ORM: MySQL Get Started](https://orm.drizzle.team/docs/get-started/mysql-new) — createPool + drizzle({ client: pool })
- [Nuxt Fonts: Configuration](https://fonts.nuxt.com/get-started/configuration) — families config, provider: google, weights

### Secondary (LOW confidence — web search, community articles)

- [mokkapps.de: Connecting MySQL in Nuxt with Drizzle](https://mokkapps.de/blog/connecting-mysql-database-nuxt-drizzle-orm) — drizzle.config.ts pattern, NUXT_PRIVATE_ convention
- [Nuxt 4: Sessions and Authentication](https://nuxt.com/docs/4.x/guide/recipes/sessions-and-authentication) — nuxt-auth-utils useUserSession, setUserSession (Phase 5 preview)
- [nuxtseo.com: Route Rules with robots](https://nuxtseo.com/docs/robots/guides/route-rules) — robots:false in routeRules via @nuxtjs/seo

---

## Metadata

**Confidence breakdown:**
- Standard stack versions: HIGH — npm registry confirmed 2026-06-23
- Nuxt 4 directory structure: MEDIUM — official docs
- @nuxt/ui v4 theming pattern: MEDIUM — official docs + confirmed at ui.nuxt.com
- routeRules syntax: MEDIUM — official docs
- Hostinger connection limits: MEDIUM — official Hostinger parameters page
- Dev MySQL Docker pattern: LOW — standard practice; ASSUMED content

**Research date:** 2026-06-23
**Valid until:** 2026-07-23 (stable tech stack; check Hostinger limits page if >30 days)
