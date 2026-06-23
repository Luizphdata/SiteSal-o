# Project Research Summary

**Project:** Studio Daniela Patrício — Site (Nuxt 4)
**Domain:** Local beauty/lash studio marketing site + lightweight self-hosted admin/CMS (pt-BR, Betim/MG)
**Researched:** 2026-06-23
**Confidence:** HIGH (stack and architecture verified against official docs; features and pitfalls corroborated across multiple sources)

---

## CRITICAL GATE — Must Resolve Before Backend/Admin/Deploy Work

**Hostinger Node.js SSR is ONLY available on Business and Cloud plans — NOT on Premium or Single shared plans.**

The user's exact current Hostinger plan tier is UNKNOWN. This is a hard prerequisite gate:

- If the plan is **Business or Cloud**: proceed with the recommended primary path (Nuxt 4 hybrid SSR + Nitro server + MySQL on Hostinger, all in one deployable).
- If the plan is **Premium or Single shared**: Node.js is not available. The owner must either upgrade to Business (cheapest Node-capable tier, small cost delta) OR fall back to a static `nuxt generate` + PHP mini-API on the same MySQL.

**Action required:** Log into hPanel and confirm the exact plan name before any phase involving the database layer, admin panel, or deployment. This decision gates the backend/admin/deploy phases of the roadmap.

---

## Executive Summary

Studio Daniela Patrício is a solo lash/beauty studio in Betim/MG that needs a fast, beautifully designed, locally SEO-optimized marketing site that converts mobile visitors into WhatsApp contacts. The site also needs a minimal self-hosted admin panel so the owner can update services, prices, and gallery photos without developer help. The Nuxt 4 scaffold is already in place; what follows is the informed, opinionated plan for everything built on top of it.

The recommended approach is a **single Nuxt 4 application running in hybrid SSR mode on a Hostinger Business or Cloud plan**. Marketing pages are server-rendered and cached (`swr`) so services, prices, and gallery content appear in the HTML that Google crawls — critical for local search ranking. The admin panel runs as an SSR-disabled SPA behind an authenticated session. A Nitro-managed Node server handles both the public read API and admin CRUD, talking to MySQL over `localhost`. There is no separate backend. This single-deployable architecture is the correct tradeoff for a solo studio: low ops burden, clean internal separation, and a clear seam for adding online booking later without any rewrites.

The primary risk is the Hostinger plan tier (see CRITICAL GATE above). Secondary risks are WhatsApp link misconfiguration (broken conversion path), hero image weight destroying Core Web Vitals on mobile, and insecure file upload in the admin panel. All three are avoidable with deliberate, upfront decisions — not retrofits.

---

## Key Findings

### Recommended Stack

The core stack is lean and deliberately matched to a managed shared-hosting environment. Nuxt 4.4 with Nitro in `node-server` preset handles both the public site and the `/server/api` backend in one deployable. MySQL (Hostinger-managed) is the only datastore; Drizzle ORM + mysql2 provides type-safe SQL with low bundle weight and clean migration tooling — Prisma's heavier Rust engine is a liability on managed Node hosts and is explicitly rejected. nuxt-auth-utils provides sealed cookie sessions (scrypt) for the single-admin login with no external auth provider needed. The UI layer is @nuxt/ui v4 (Tailwind v4) for admin and public components; @nuxt/image with IPX handles gallery image optimization server-side; @nuxtjs/seo bundles sitemap, LocalBusiness schema-org, robots, and OG tags in one install.

**Core technologies:**
- **Nuxt 4.4 + Nitro (node-server preset):** Framework and server engine — one app, one deploy, hybrid rendering
- **MySQL 8 on Hostinger + Drizzle ORM 0.45 + mysql2 3.22:** Data layer — type-safe, SQL-first, migration-tracked; connection pool via `localhost:3306`
- **nuxt-auth-utils 0.5:** Single-admin authentication — sealed cookie sessions, scrypt hashing, no external provider
- **@nuxt/ui v4 + Tailwind v4:** UI library — admin forms, tables, modals; also drives public styling (gold theme, dark/light)
- **@nuxt/image 2.0 (IPX):** Server-side image optimization — WebP/AVIF output, responsive sizes, CLS prevention
- **@nuxtjs/seo 5.3:** SEO bundle — sitemap, BeautySalon schema-org, OG, robots
- **@nuxt/fonts + @nuxt/icon:** Self-hosted Playfair Display + Outfit; on-demand Iconify icons

**Contingency stack (only if Hostinger plan cannot run Node.js):**
- `nuxt generate` static export to `public_html` + PHP/PDO mini-API on same Hostinger MySQL
- PHP `password_hash`/sessions for admin auth
- Tradeoffs: two languages, client-side content fetching (weaker SEO on prices), increased maintenance burden

### Expected Features

**Must have (table stakes for v1):**
- All current sections rebuilt in Nuxt: hero, Estúdio, serviços/técnicas, galeria+lightbox, depoimentos, contato+mapa, footer
- Prominent WhatsApp CTAs with per-service prefilled pt-BR messages + persistent floating button — core conversion engine
- Click-to-call, click-to-map, opening hours (Ter–Sáb 09–19h) displayed
- Service cards from DB: name, technique explanation, duration, optional "a partir de" price
- DB-backed gallery with accessible lightbox + alt text
- Hardcoded testimonials + real About/photo + hygiene/trust copy
- BeautySalon JSON-LD schema, meta/OG per page, sitemap, clean URLs, `lang="pt-BR"`
- Mobile-first responsive + light/dark theme + Core Web Vitals optimization
- Admin login → Services & prices editor + Gallery manager (upload/remove)

**Should have (differentiators, v1.x after validation):**
- FAQ/aftercare section (hardcoded in v1 — cheap SEO + conversion win)
- Before/after paired gallery entries — trigger: owner has paired photos
- Curated lightweight Instagram grid — trigger: IG link CTR is low
- Certifications/training strip — trigger: credentials available
- Optional "a partir de" price display per service (admin-controlled)

**Defer to v2+:**
- Online booking module (calendar, slots, reminders, deposits) — explicit out-of-scope; build on v1 seam only
- Admin agenda / appointment management — comes with booking
- Lightweight analytics — only when a specific question needs data
- Editable testimonials in admin — very low change frequency; hardcode in v1

**Anti-features (never in v1):** Full online booking, heavy third-party chat widget, auto-embedded live Instagram widget, multi-language, user accounts, blog/full CMS.

### Architecture Approach

A single Nuxt 4 application serves as both the marketing site and the admin panel. Marketing routes use SSR with `swr` cache so MySQL content appears in the initial HTML (crawler-visible). The admin subtree runs as an SPA (`ssr: false`) behind a session auth gate. All SQL is isolated in a repository layer (`server/utils/repositories/`); Vue components never touch MySQL directly — they call `/api/*` endpoints only. This boundary rule is what makes the future booking module purely additive (new files only, no existing rewrites).

**Major components:**
1. **Public marketing pages** (`app/pages/index.vue` + section components) — SSR via `swr`, `useFetch` to `/api/services` + `/api/gallery`, BeautySalon JSON-LD
2. **Admin SPA** (`app/pages/admin/**` + `admin.vue` layout) — `ssr: false`, nuxt-auth-utils sealed session, `$fetch` to `/api/admin/**`
3. **Public API** (`server/api/services.get.ts`, `gallery.get.ts`) — read-only, no auth, content in SSR HTML
4. **Admin API** (`server/api/admin/**`) — `requireUserSession` guard on every handler, CRUD + gallery upload
5. **Data layer** (`server/plugins/db.ts` pool + `server/utils/repositories/`) — all SQL isolated; add `bookings.ts` to extend
6. **Image pipeline** — multipart upload → UUID filename + magic-byte validation → disk write → gallery row → IPX optimization
7. **MySQL schema** — `admin_users`, `services` (with `slug`, `duration_min`, `active`), `gallery_images`; `002_bookings.sql` drafted but unrun

### Critical Pitfalls

1. **Hostinger plan does not support Node.js (CRITICAL — gating)** — Confirm Business/Cloud plan in hPanel before any backend work. Premium/Single shared = no Nitro server. Mitigation: check first, upgrade if needed.
2. **Malformed WhatsApp deep link (conversion killer)** — Must use `https://wa.me/5531980253503` (13 digits, no `+`, no spaces); store once in config; `encodeURIComponent` the pre-filled pt-BR message; verify on a real phone.
3. **Hero/gallery served as large PNGs (LCP failure on mobile)** — Use `<NuxtImg>` with WebP/AVIF from the start; eager-load the hero; lazy-load gallery; target hero < 200 KB; validate with Lighthouse mobile before launch.
4. **DB content fetched client-side only (Google sees empty page)** — Use `useFetch`/`useAsyncData` for SSR rendering; verify with View Source; never `onMounted` + `$fetch` for SEO-critical content.
5. **Insecure image upload endpoint (path traversal / RCE)** — Validate magic bytes, enforce max size (≤5-10 MB), generate UUID filenames, store outside executable paths, rate-limit the upload route.
6. **Weak admin auth (brute-forceable)** — nuxt-auth-utils sealed cookies + scrypt; rate-limit login; `httpOnly`/`secure`/`sameSite` cookies; auth logic server-only.

---

## Implications for Roadmap

### Phase 1: Project Foundations + Hostinger Plan Confirmation
**Rationale:** The Hostinger plan tier is the single most important unknown — it determines whether the entire backend/admin plan is viable. Resolve it before writing any server code. Also establish Nuxt 4 project structure, install all modules, configure hybrid `routeRules`, confirm MySQL connection from local dev.
**Delivers:** Confirmed hosting path (primary SSR or static fallback), configured `nuxt.config.ts` with `routeRules`, working DB connection, drizzle-kit migration setup.
**Avoids:** Pitfall 1 (plan mismatch), env/deploy surprises found early.
**Research flag:** YES — confirm Hostinger plan capabilities first.

### Phase 2: MySQL Schema + Data Layer
**Rationale:** Everything dynamic depends on the schema. Define it correctly once — with `slug`, `duration_min`, `active` on services for the booking seam. Repository layer established here.
**Delivers:** `001_init.sql` run on Hostinger MySQL, Drizzle schema + migrations, singleton pool, repositories for services/gallery/bookings (stub), public GET API endpoints.
**Avoids:** Pitfall 4 (SSR content requires server routes), connection pool configured correctly from the start.
**Research flag:** No — standard patterns, fully specified in ARCHITECTURE.md.

### Phase 3: Marketing Site — All Sections (SSR, Design, WhatsApp)
**Rationale:** Core value delivery. With data layer and public API in place, build all marketing sections consuming real data. WhatsApp CTAs go in here — correct from day one.
**Delivers:** All sections; per-service prefilled WhatsApp CTAs from `useWhatsApp()` composable; floating button; light/dark theme (`@nuxtjs/color-mode`); mobile drawer; scroll-reveal; all assets via `<NuxtImg>` with WebP/AVIF.
**Avoids:** Pitfall 2 (WhatsApp format), Pitfall 3 (hero image weight), color-mode + drawer bugs.
**Research flag:** No — standard Nuxt component patterns.
**Milestone candidate:** Site is shippable (with seeded data) after this phase.

### Phase 4: SEO, Performance + Structured Data
**Rationale:** SEO requires SSR content in HTML (Phases 2+3 prerequisite). This phase validates work against measurable standards and completes the local SEO requirements.
**Delivers:** BeautySalon JSON-LD with canonical NAP; `lang="pt-BR"` + per-page meta/OG; sitemap + robots; Lighthouse mobile LCP < 2.5s, CLS < 0.1; self-hosted fonts; on-demand icons; Google Rich Results Test passing.
**Avoids:** Pitfall 3 (validation), NAP consistency, font/icon bloat, lang/sitemap/robots.
**Research flag:** No — validate empirically with Rich Results Test and Lighthouse during execution.

### Phase 5: Admin Panel — Auth + Services & Prices Editor
**Rationale:** Auth must exist before any admin CRUD UI. Services editor is highest-value admin feature. Gallery separated into Phase 6 due to upload security complexity.
**Delivers:** Admin login with rate-limited endpoint, sealed session, `httpOnly`/`secure` cookies; route guard + server guard on all `/api/admin/**`; `/admin/servicos` — full CRUD in pt-BR UI.
**Avoids:** Pitfall 5 (weak auth), admin scoped correctly.
**Research flag:** YES — flag for `/gsd-secure-phase` security review during planning.

### Phase 6: Admin Panel — Gallery Manager + Image Pipeline
**Rationale:** Image upload is the most security-sensitive admin feature and the most operationally complex (filesystem persistence, sharp optimization, UUID naming). Isolated phase enables dedicated security review.
**Delivers:** `/admin/galeria` — upload (multipart → magic-byte validation → UUID → disk → row), remove, reorder, toggle visibility; `<NuxtImg>` serving via IPX; confirmed persistence path on Hostinger.
**Avoids:** Pitfall 6 (upload security), Pitfall 3 (images optimized before serving).
**Research flag:** YES — `/gsd-secure-phase` review; confirm exact Hostinger persistent uploads directory path before building.

### Phase 7: Production Deploy on Hostinger
**Rationale:** Hostinger Business/Cloud has specific deploy quirks: no SSH npm on managed Node tier, GitHub auto-deploy flow, env vars in hPanel, upload directory permissions.
**Delivers:** Site live at production domain; all env vars in hPanel; GitHub auto-deploy or zip workflow documented; upload directory confirmed persistent; smoke-tested WhatsApp CTAs on real device; Lighthouse mobile on production URL.
**Avoids:** Pitfall 1 (plan confirmed), env/build/permissions, Pitfall 2 (WhatsApp verified post-deploy).
**Research flag:** YES — Hostinger-specific deploy quirks; may need a short research spike on managed Node deploy flow.

### Phase Ordering Rationale
- Phase 1 gates everything: plan tier determines entire backend architecture.
- Phase 2 before Phase 3: public pages are shells until the data API exists.
- Phase 3 before Phase 4: SEO audit requires real content rendered in HTML.
- Phase 5 before Phase 6: file upload must go behind an authenticated endpoint.
- Phase 7 last: deploy validation depends on all prior phases; do not ship partial milestones.
- Booking seam is architectural only: `duration_min`, `slug`, `active` on services; stub `bookings.ts`; draft `002_bookings.sql` unrun; `useWhatsApp()` as the single switch point. Zero booking business logic in v1.

### Research Flags

Phases needing deeper research during planning:
- **Phase 1:** Hostinger plan tier confirmation + exact Node.js managed deploy capabilities
- **Phase 5:** Admin auth security — `/gsd-secure-phase` review
- **Phase 6:** Image upload security (`/gsd-secure-phase`); Hostinger persistent uploads directory path
- **Phase 7:** Hostinger-specific deploy flow (managed Node auto-deploy, no-SSH migration strategy, hPanel env vars)

Phases with standard patterns (skip or abbreviate research):
- **Phase 2:** Drizzle + MySQL patterns well-documented; schema fully specified in ARCHITECTURE.md
- **Phase 3:** Nuxt 4 component/composable patterns stable and well-documented
- **Phase 4:** @nuxtjs/seo well-documented; validation is empirical

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Hostinger Node.js support verified against current official docs; all library versions verified against live npm registry (2026-06-23) |
| Features | HIGH | Well-established domain; WhatsApp conversion patterns, LocalBusiness SEO, booking-module expectations corroborated across multiple sources |
| Architecture | HIGH | Nuxt 4 structure, rendering modes, and Hostinger viability verified against official sources; auth approach MEDIUM (nuxt-auth-utils is pre-1.0, pin version) |
| Pitfalls | MEDIUM | Core pitfalls cross-confirmed; operational specifics (upload persistence, MySQL connection limits on real plan) LOW until verified on actual hPanel account |

**Overall confidence:** HIGH for stack and architecture decisions; MEDIUM for operational Hostinger specifics requiring hands-on verification.

### Gaps to Address

- **Hostinger plan tier (BLOCKER):** Exact plan name in hPanel is unknown. Confirm before Phase 1 exits. If Premium: surface upgrade cost to owner and get decision before Phase 2 begins.
- **MySQL connection limit on real plan:** Verify actual `max_user_connections` on the production account during Phase 2; adjust pool size accordingly (default recommendation: 2–5).
- **Persistent uploads directory path:** Exact filesystem path that survives GitHub auto-deploy rebuilds on Hostinger Business/Cloud is not confirmed. Investigate in hPanel before building Phase 6.
- **nuxt-auth-utils pre-1.0 stability:** Pin to `0.5.x` and review release notes before upgrading. Re-check Nuxt 4 compatibility at Phase 5 planning time.
- **IPX + `nuxt generate` edge cases:** If the static fallback is triggered, test image optimization on prerendered pages before launch.

---

## Sources

### Primary (HIGH confidence)
- https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/ — Node.js on Business/Cloud plans, Nuxt.js supported, Node 18–24, GitHub auto-deploy
- https://www.hostinger.com/support/node-js-hosting-options-at-hostinger/ — Business + Cloud plans for Node.js
- https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/ — localhost:3306, DATABASE_URL, mysql2
- https://nuxt.com/docs/getting-started/deployment — Nuxt 4 node-server preset
- https://nuxt.com/docs/4.x/guide/concepts/rendering — routeRules, swr, prerender, ssr:false
- https://nuxt.com/docs/4.x/guide/directory-structure/server — Nitro server/ structure
- https://orm.drizzle.team/ — Drizzle ORM API and mysql2 dialect
- https://github.com/atinux/nuxt-auth-utils — sealed sessions, requireUserSession
- https://image.nuxt.com/providers/ipx — IPX self-hosted, avif/webp
- https://nuxtseo.com/ — @nuxtjs/seo bundle
- https://ui.nuxt.com/releases — @nuxt/ui v4, Tailwind v4
- https://developers.google.com/search/docs/appearance/structured-data/local-business — LocalBusiness/BeautySalon structured data

### Secondary (MEDIUM confidence)
- https://nuxt.com/deploy/hostinger — Nuxt official deploy guide for Hostinger
- https://faq.whatsapp.com/5913398998672934 — wa.me international format
- https://thestacc.com/blog/local-business-schema/ — LocalBusiness schema mistakes and NAP consistency

---

*Research completed: 2026-06-23*
*Ready for roadmap: yes*
