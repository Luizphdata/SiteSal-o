# Stack Research

**Domain:** Marketing website + lightweight admin/CMS for a solo beauty studio (Nuxt 4, self-hosted on Hostinger, own MySQL)
**Researched:** 2026-06-23
**Confidence:** HIGH (Hostinger Node.js support verified against current official docs; library versions verified against live npm registry)

---

## TL;DR (the prescriptive answer)

**Build it as a Nuxt 4 SSR/hybrid app and deploy the Nitro Node server on Hostinger — but ONLY on a Hostinger plan that supports Node.js.** As of 2026, Hostinger runs Node.js (v18–v24) and explicitly lists **Nuxt.js** as a supported framework on:

- **Business Web Hosting** (shared) — up to 5 Node.js apps
- **Cloud** plans (Startup / Professional / Enterprise) — up to 10 Node.js apps
- **VPS** — full control (PM2 + reverse proxy)

It does **NOT** run Node.js on **Premium** or the entry/Single shared plans. **If the user is on Premium or below, the plan must be upgraded to Business (cheapest Node-capable tier) — this is the single most important decision in this project.** A Business plan keeps everything (Node SSR + MySQL + images) on Hostinger and satisfies the "no external cloud" constraint with zero compromises.

Recommended rendering: **hybrid** — prerender the marketing pages, keep a small Nitro server API for the admin panel and dynamic services/gallery data. MySQL via **Drizzle ORM + mysql2**. Auth via **nuxt-auth-utils** (sealed-cookie sessions + scrypt). Images on the **Hostinger filesystem** (not in MySQL), optimized with **@nuxt/image**. UI with **@nuxt/ui v4 (Tailwind v4)**. SEO with **@nuxtjs/seo**.

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Nuxt | 4.4.x (4.4.8) | App framework (SSR + SSG + server API) | Already chosen/scaffolded. Nitro server engine lets one project serve prerendered marketing pages AND a `/server/api` backend for the admin/CMS — no separate backend needed. Officially supported on Hostinger Node hosting. |
| Nitro (built into Nuxt 4) | bundled | Server engine / API routes / deploy preset | Powers the `node-server` preset that Hostinger runs. Same codebase hosts the WhatsApp-driven marketing site and the future booking module — directly satisfies the "brecha" (room-to-grow) requirement. |
| MySQL (Hostinger-managed) | 8.x (Hostinger default) | Persistent store for services/prices + gallery metadata | User-mandated. App connects over `localhost:3306` on the same host — fast, private, no external service. |
| Drizzle ORM | 0.45.x (0.45.2) | Type-safe SQL/query layer over MySQL | SQL-first, ~zero deps, tiny bundle, fast cold starts. Nuxt's own DB tooling standardized on Drizzle. Schema-as-TypeScript + `drizzle-kit` migrations make adding the future `appointments` table a clean migration, not a rewrite. |
| mysql2 | 3.22.x (3.22.5) | MySQL driver (used by Drizzle) | The driver Hostinger documents for Node→MySQL. Connection-pool friendly, prepared statements, well maintained. |
| nuxt-auth-utils | 0.5.x (0.5.29) | Single-owner admin authentication | Sealed/encrypted cookie sessions (no session table needed) + built-in `hashPassword`/`verifyPassword` (scrypt). Perfect for one-admin login without a heavy external auth provider — honors the self-hosted constraint. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @nuxt/ui | 4.9.x (4.9.0) | UI component library (built on Tailwind CSS v4 + Reka UI) | Build the admin panel forms/tables/modals fast and accessibly. Now fully free/open-source (Pro merged in). Tailwind v4 also covers the marketing-site styling needs (gold theme, dark/light toggle). |
| @nuxt/image | 2.0.x (2.0.0) | Image optimization (`<NuxtImg>`/`<NuxtPicture>`) | Gallery + hero images. Uses built-in **IPX** (self-hosted, sharp-based) → webp/avif, responsive `sizes`, lazy-loading. Critical for Core Web Vitals. See Pitfalls note on runtime IPX. |
| @nuxtjs/seo | 5.3.x (5.3.0) | SEO meta-module bundle | One install pulls sitemap, robots, OG image, **nuxt-schema-org** (LocalBusiness), nuxt-seo-utils, site-config. Directly serves the SEO + structured-data (LocalBusiness) requirements. |
| @nuxt/fonts | latest | Self-host Playfair Display + Outfit | Keeps Google Fonts local (privacy + perf), eliminates render-blocking font requests, avoids layout shift. Already the project's two fonts. |
| @nuxt/icon | latest | Icon system (Iconify) | WhatsApp/social/UI icons on-demand; no manual SVG management. |
| sharp | bundled w/ @nuxt/image | Native image processing backend for IPX | Pulled in transitively; just be aware it's a native binary on the host (see Pitfalls). |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| drizzle-kit | 0.31.x (0.31.10) | Generate + run SQL migrations from the Drizzle schema | `drizzle-kit generate` (creates SQL) then apply. Keep migrations in the repo so the schema is reproducible on Hostinger. |
| Nuxt DevTools | bundled with Nuxt 4 | In-browser inspection of routes/components/server | On by default in dev. |
| ESLint (@nuxt/eslint) | latest | Lint/format consistency | Optional but recommended for a maintainable solo project. |
| GitHub repo | — | Deploy source for Hostinger's GitHub auto-deploy | Hostinger Business/Cloud can auto-build on push. Strongly recommended over zip upload. |

## Installation

```bash
# Database layer
npm install drizzle-orm mysql2
npm install -D drizzle-kit

# Auth
npm install nuxt-auth-utils

# UI + assets (Nuxt modules)
npx nuxi module add ui          # @nuxt/ui v4 (brings Tailwind v4)
npx nuxi module add image       # @nuxt/image
npx nuxi module add fonts       # @nuxt/fonts
npx nuxi module add icon        # @nuxt/icon

# SEO bundle
npm install @nuxtjs/seo
```

`nuxt.config.ts` modules array (illustrative):

```ts
export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/seo',
    'nuxt-auth-utils',
  ],
  nitro: { preset: 'node-server' }, // what Hostinger runs
})
```

---

## Deployment Path (PRIMARY) — Node SSR on Hostinger

**Verified against Hostinger's current official docs (2026):** Node.js apps are supported on **Business** and **Cloud** plans; Nuxt.js is an explicitly listed framework; Node versions **18.x–24.x**; the managed Node service runs a **persistent server process** (there is a *Restart* button in hPanel).

**Steps:**
1. Ensure the hosting plan is **Business** or any **Cloud** tier (upgrade from Premium if needed).
2. Push the Nuxt repo to GitHub. In hPanel → Websites → Node.js app, connect the repo (framework auto-detected) — or upload a zip. Auto-build runs `npm`/build; output is stored outside the public dir at `/home/{user}/domains/{domain}/nodejs`, and an auto-generated `.htaccess` routes traffic. Ports/domain are abstracted (no manual port config).
3. Create the MySQL database in hPanel. Set env vars in the Node app config: `DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (or `DATABASE_URL=mysql://user:pass@localhost:3306/db`), plus `NUXT_SESSION_PASSWORD` (≥32 chars) for nuxt-auth-utils.
4. Run Drizzle migrations to create tables. (On Business/Cloud there is **no SSH npm** — run `drizzle-kit` migrations from local against Remote MySQL during setup, or include a guarded one-time migrate-on-boot in the Nitro server. On VPS, run them directly.)
5. Gallery uploads write to a persistent directory under the app's data path (NOT to `public/` if redeploys wipe it — see Images section).

**Rendering mode (hybrid, recommended):**
```ts
export default defineNuxtConfig({
  routeRules: {
    '/':            { prerender: true },   // marketing — static HTML, best CWV/SEO
    '/servicos':    { isr: false, swr: 300 }, // pulls prices from DB, cached
    '/galeria':     { swr: 300 },
    '/admin/**':    { ssr: true, robots: false }, // login-gated, never indexed
    '/api/**':      { /* server routes, always dynamic */ },
  },
})
```
- Marketing pages get static-quality SEO/performance.
- Services/Gallery render from MySQL with short cache (SWR) so the owner's edits appear quickly.
- Admin + API run on the live Nitro Node server.
- The future booking module slots in as more `/api/*` routes + `/agendamento` pages — no architectural change.

**Why not pure `nuxt generate` (SSG)?** A fully static export has no running server, so the admin panel and DB writes have nowhere to execute. You'd be forced into a separate backend. Since Hostinger *can* run Node, keep one unified Nitro app. Use `prerender` per-route (hybrid) for the static benefit without losing the server.

---

## Fallback Path — if the plan truly cannot run Node SSR

Only relevant if the user refuses to move off Premium/entry shared hosting. Both options keep **all data on Hostinger MySQL**.

**Fallback A (recommended fallback): Static Nuxt + PHP mini-API on the same Hostinger account.**
- `nuxt generate` → upload static site to `public_html`. Fast, great SEO, runs on any plan.
- Write a tiny **PHP + PDO** API (`/api/services.php`, `/api/gallery.php`, `/api/admin/*.php`) hitting the *same* Hostinger MySQL (every shared plan runs PHP/MySQL). PHP `password_hash()`/`password_verify()` + a session cookie covers admin auth.
- Marketing pages fetch services/gallery from these PHP endpoints client-side (or rebuild on edit).
- **Tradeoffs:** two languages to maintain (Vue + PHP); dynamic content is client-fetched (slightly weaker SEO on prices, though prices aren't primary SEO targets); the "brecha" for booking now spans Nuxt *and* PHP. Workable but more moving parts than the primary path.

**Fallback B: Static Nuxt on Hostinger + Nitro server hosted elsewhere.**
- Rejected by constraint — it puts the server (and possibly DB traffic) on an external host, violating "everything self-hosted on Hostinger." Only mention if Business upgrade is impossible AND PHP is unacceptable.

**Verdict:** The cost delta to a Business plan is small and removes all this friction. **Strongly steer toward the PRIMARY path; treat the PHP fallback as a genuine contingency, not the plan.**

---

## Image / Gallery Storage — recommendation

**Store image files on the Hostinger filesystem; store only metadata (filename, alt text, order, created_at) in MySQL.**

| Approach | Verdict | Why |
|----------|---------|-----|
| Files on filesystem + path/metadata in MySQL | ✅ Recommended | Standard, performant. Lets @nuxt/image/IPX optimize them. Small DB. |
| Image bytes (BLOB) in MySQL | ❌ Avoid | Bloats DB, slow, defeats CDN/optimizer, painful backups. |
| External cloud (Cloudinary/S3) | ❌ Out of scope | Violates the self-hosted constraint. |

**Optimization:** `<NuxtImg>`/`<NuxtPicture>` with `format="avif,webp"`, responsive `sizes`, `loading="lazy"`, explicit width/height (no CLS). IPX (self-hosted, sharp) does the resizing.

**Persistence caveat (important):** On Hostinger's managed Node deploy, redeploys rebuild from the repo, so **uploaded images must live in a persistent directory OUTSIDE the rebuilt app/`public` tree** (e.g. a dedicated `uploads/` under the domain root served via a static route/middleware), or they'll be lost on the next deploy. On VPS, store under a stable path outside the deploy dir. Confirm the exact persistent path during the deploy phase.

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Drizzle ORM | Prisma | If the team strongly prefers Prisma's DX/Studio and bundle size/cold-start aren't concerns. Heavier (Rust engine binary), more fragile on constrained managed Node hosts — not worth it here. |
| Drizzle ORM | Raw mysql2 only | Fine for a truly tiny schema, but you lose type safety and migration tooling that make the future booking table clean. Drizzle is a thin layer over mysql2 anyway. |
| nuxt-auth-utils | @sidebase/nuxt-auth (Auth.js) | If you later need OAuth/social login or multiple roles. Overkill for one owner; pulls heavier deps. |
| nuxt-auth-utils | Roll-your-own JWT | More code, easy to get wrong (token storage/CSRF). auth-utils' sealed cookies are safer by default. |
| @nuxt/ui v4 | Plain Tailwind v4 + headless (Reka UI) | If you want zero opinionated components and full custom design. @nuxt/ui already sits on Tailwind v4, so you keep Tailwind either way; ui just accelerates the admin. |
| Hybrid SSR on Business | VPS + PM2 + nginx | If the owner outgrows shared limits or needs cron/queues/SSH. More ops burden; defer until booking module demands it. |
| Filesystem images | MySQL BLOB | Essentially never for a public gallery. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| `nuxt generate` (pure SSG) as the whole solution | No server → admin panel & DB writes can't run | Hybrid (prerender marketing routes + Nitro server) |
| Hostinger **Premium / Single / entry** shared plans | Do NOT support Node.js — Nuxt SSR won't run | **Business** or **Cloud** plan (Node 18–24, Nuxt supported) |
| Supabase / external cloud DB or storage | Violates the self-hosted constraint | Hostinger MySQL + Hostinger filesystem |
| Prisma | Heavy Rust engine binary, larger bundle, more brittle on managed Node hosts | Drizzle ORM |
| Storing images as MySQL BLOBs | DB bloat, no optimization/CDN, slow | Files on disk + metadata rows |
| Heavy external auth (Auth0/Clerk/Firebase) | External dependency, overkill for one admin | nuxt-auth-utils (sealed cookies + scrypt) |
| Hardcoded DB credentials | Security risk (Hostinger explicitly warns) | Env vars / `DATABASE_URL` |

## Stack Patterns by Variant

**If on Hostinger Business or Cloud (expected target):**
- Single Nuxt 4 app, `nitro: { preset: 'node-server' }`, hybrid route rules.
- MySQL over `localhost:3306`, Drizzle + mysql2, migrations via drizzle-kit.
- Deploy via GitHub auto-build; persistent uploads dir for gallery.

**If forced to stay on Premium/entry shared (fallback):**
- `nuxt generate` static site in `public_html` + PHP/PDO mini-API on the same MySQL.
- Auth via PHP `password_hash`/sessions. Accept the two-language tradeoff.

**If/when booking module arrives:**
- Likely move to VPS (PM2 + nginx) for cron/availability logic and more headroom; same Nuxt codebase, add `appointments` schema + `/api/agendamento` routes. No rewrite.

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| nuxt@4.4.x | @nuxt/ui@4.9.x | UI v4 targets Nuxt 4 + Tailwind v4; confirm peer ranges on install. |
| @nuxt/image@2.0.x | nuxt@4.x + sharp/IPX | v2 is the Nuxt 4-era line. Watch the known `nuxt generate` + `avif,webp` IPX edge cases on prerendered routes (see Pitfalls). |
| drizzle-orm@0.45.x | mysql2@3.22.x + drizzle-kit@0.31.x | Use the mysql2 driver dialect in Drizzle config. Keep drizzle-kit aligned with drizzle-orm. |
| nuxt-auth-utils@0.5.x | nuxt@4.x | Pre-1.0 — pin the version and re-check release notes before upgrading. Requires `NUXT_SESSION_PASSWORD` (≥32 chars). |
| @nuxtjs/seo@5.3.x | nuxt@4.x | Bundles sitemap≥8, schema-org≥6, robots≥6, og-image≥6.2, site-config≥4. |
| Node runtime | 18.x–24.x on Hostinger | Pick an LTS (20 or 22). Match local dev to the chosen Hostinger Node version. |

## Sources

- https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/ — **HIGH**: Node.js on Business + Cloud plans; Nuxt.js listed as supported framework; Node 18–24; persistent server (Restart button); GitHub auto-deploy; env vars; .htaccess routing; no SSH npm on Business/Cloud.
- https://www.hostinger.com/support/node-js-hosting-options-at-hostinger/ — **HIGH**: confirms Business + Cloud plans for Node.js, version selection in dashboard.
- https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/ — **HIGH**: `localhost:3306`, `DATABASE_URL`, mysql2 client, env-var credentials.
- https://www.hostinger.com/support/1583546-how-to-set-up-remote-mysql-access-in-hostinger/ — **HIGH**: Remote MySQL is IP-whitelist opt-in (for local migration runs).
- https://nuxt.com/docs/getting-started/deployment + https://marcusn.dev/articles/2025-11/nuxt-4-deploy-with-pm2-and-nginx — **HIGH**: Nuxt 4 `node-server` preset, `.output/server/index.mjs`, PM2 + reverse proxy on VPS.
- https://github.com/atinux/nuxt-auth-utils + https://nuxt.com/modules/auth-utils — **HIGH**: sealed-cookie sessions, scrypt hashPassword/verifyPassword, NUXT_SESSION_PASSWORD.
- https://orm.drizzle.team/ + https://www.bytebase.com/blog/drizzle-vs-prisma/ — **HIGH/MEDIUM**: Drizzle lightweight/SQL-first vs Prisma engine overhead; mysql2 dialect.
- https://image.nuxt.com/providers/ipx — **HIGH**: IPX self-hosted (sharp), avif/webp, images in `public/`, ipxStatic for generate.
- https://nuxtseo.com/ + https://nuxt.com/modules/sitemap — **HIGH**: @nuxtjs/seo bundle incl. nuxt-schema-org (defineLocalBusiness), sitemap.
- https://ui.nuxt.com/releases — **HIGH**: @nuxt/ui v4, unified/free, Tailwind v4.
- npm registry (live, 2026-06-23) — **HIGH**: nuxt 4.4.8, @nuxt/ui 4.9.0, @nuxt/image 2.0.0, @nuxtjs/seo 5.3.0, nuxt-auth-utils 0.5.29, drizzle-orm 0.45.2, mysql2 3.22.5, drizzle-kit 0.31.10.

---
*Stack research for: Nuxt 4 marketing site + admin/CMS, self-hosted on Hostinger (MySQL, no external cloud)*
*Researched: 2026-06-23*
