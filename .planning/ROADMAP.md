# Roadmap: Studio Daniela Patrício — Site (Nuxt 4)

## Overview

This milestone rebuilds the Studio Daniela Patrício landing page as a fast, beautiful, locally-SEO-optimized Nuxt 4 site that converts mobile visitors into WhatsApp contacts, plus a self-hosted admin panel so Daniela can manage services and gallery photos herself. The journey: confirm the Hostinger Node path and lay the foundation (Phase 1) → stand up the MySQL data layer and public API with the booking seam baked in (Phase 2) → build the full marketing site consuming real data with WhatsApp CTAs, theme, and responsive design (Phase 3) → make it SEO-perfect and fast (Phase 4) → add the authenticated admin and services editor (Phase 5) → add the secure gallery image pipeline (Phase 6) → deploy to production on Hostinger and validate on a real device (Phase 7). The site delivers Core Value after Phase 4; admin is the "edit it yourself" upgrade.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation + Hostinger Confirmation** - Confirm Hostinger Node/MySQL capabilities and scaffold the Nuxt 4 project structure, modules, and route rules
- [ ] **Phase 2: Data Layer + Public API** - MySQL schema (with booking seam), repository layer, and read-only `/api/*` endpoints
- [ ] **Phase 3: Marketing Site (SSR, Design, WhatsApp)** - All site sections built from real data, with WhatsApp CTAs, theme, and responsive layout
- [ ] **Phase 4: SEO, Performance & Structured Data** - LocalBusiness schema, meta/OG, sitemap, and validated Core Web Vitals
- [ ] **Phase 5: Admin Panel — Auth + Services Editor** - Secure admin login and full services management visible on the live site
- [ ] **Phase 6: Admin Panel — Gallery Manager + Image Pipeline** - Secure image upload, optimization, and gallery management
- [ ] **Phase 7: Production Deploy on Hostinger** - Live on Hostinger with env vars, persistent uploads, and real-device validation

## Phase Details

### Phase 1: Foundation + Hostinger Confirmation

**Goal**: The Nuxt 4 project is structured and configured for hybrid SSR, and the Hostinger Business/Cloud Node + MySQL path is confirmed viable before any backend code is written.
**Depends on**: Nothing (first phase)
**Requirements**: (foundation — no v1 REQ-ID closes here; enables all backend/deploy phases)
**Success Criteria** (what must be TRUE):

  1. The exact Hostinger plan name, supported Node.js version, and MySQL connection limit are confirmed and recorded
  2. A local dev MySQL connection succeeds from the Nuxt app over a configured pool
  3. `nuxt.config.ts` declares the agreed modules and `routeRules` (`/` swr, `/admin/**` ssr:false, `/api/admin/**` not indexed)
  4. The project directory structure (`app/`, `server/`, `db/migrations/`, `public/uploads/`) exists and the app boots

**Plans**: 1/2 plans executed
Plans:

- [x] 01-01-PLAN.md — Module install + nuxt.config + theme tokens + directory scaffold + brand assets
- [ ] 01-02-PLAN.md — DB pool plugin + drizzle config + dev env files + Hostinger checklist (human gate)

**Research flag**: YES — confirm Hostinger plan tier, exact managed-Node capabilities, and MySQL `max_user_connections` before exiting this phase (primary SSR stack is the confirmed path; do NOT block on plan tier — verify, do not gate).

### Phase 2: Data Layer + Public API

**Goal**: Dynamic content (services and gallery) lives in MySQL on Hostinger, is reachable only through a repository layer, and is exposed to the site through read-only public API endpoints — with the future-booking seam built in from day one.
**Depends on**: Phase 1
**Requirements**: DATA-01, DATA-02, ARCH-01
**Success Criteria** (what must be TRUE):

  1. `001_init.sql` is applied: `admin_users`, `services` (including `slug`, `duration_min`, `active`), and `gallery_images` tables exist on Hostinger MySQL
  2. All SQL is isolated in `server/utils/repositories/`; no component or page touches MySQL directly
  3. `GET /api/services` and `GET /api/gallery` return seeded data as JSON (read-only, no auth)
  4. The booking seam is stubbed: `002_bookings.sql` drafted (un-run), `repositories/bookings.ts` exports unimplemented signatures

**Plans**: TBD

### Phase 3: Marketing Site (SSR, Design, WhatsApp)

**Goal**: A visitor sees the complete, beautifully redesigned studio site — every section rebuilt from real data — and can start a WhatsApp conversation from anywhere, on any device, in either theme.
**Depends on**: Phase 2
**Requirements**: SITE-01, SITE-02, SITE-03, SITE-04, SITE-05, SITE-06, DESIGN-01, DESIGN-02, DESIGN-03, CONV-01, CONV-02, CONV-03, CONV-04
**Success Criteria** (what must be TRUE):

  1. A visitor sees all sections rendered (hero, destaques, O Estúdio, serviços, técnicas, galeria with accessible lightbox, depoimentos, contato + mapa, rodapé) with services and gallery loaded from the API
  2. A visitor opens WhatsApp from any CTA and the floating button, with a context-specific pre-filled pt-BR message, and can click-to-call, click-to-map, and reach the studio Instagram
  3. A visitor on mobile navigates via a drawer menu in a fully responsive layout, and toggles light/dark theme with the preference persisted between visits
  4. The site shows the elegant gold identity (Playfair Display + Outfit) with smooth scroll-reveal animations, and address + hours (Ter–Sáb 09h–19h) + map are present

**Plans**: TBD
**UI hint**: yes

### Phase 4: SEO, Performance & Structured Data

**Goal**: The site is fully discoverable by Google and fast on mobile — dynamic content is in the server-rendered HTML, structured data and meta are correct, and Core Web Vitals pass.
**Depends on**: Phase 3
**Requirements**: SEO-01, SEO-02, SEO-03, SEO-04
**Success Criteria** (what must be TRUE):

  1. Viewing page source shows services and gallery content present in the initial server-rendered HTML (not fetched client-side)
  2. BeautySalon JSON-LD validates in Google Rich Results Test with NAP consistent across contact section, footer, and schema
  3. The site serves per-page meta + Open Graph tags, `lang="pt-BR"`, a `sitemap.xml`, and `robots.txt`
  4. Lighthouse mobile shows LCP < 2.5s and CLS < 0.1, with images served as WebP/AVIF via @nuxt/image and self-hosted fonts

**Plans**: TBD
**UI hint**: yes

### Phase 5: Admin Panel — Auth + Services Editor

**Goal**: Daniela can log into a secure admin panel and fully manage services herself, with changes appearing on the public site without a new deploy.
**Depends on**: Phase 2
**Requirements**: ADMIN-01, ADMIN-02, ADMIN-04
**Success Criteria** (what must be TRUE):

  1. Daniela logs in through a rate-limited endpoint into a sealed, httpOnly/secure cookie session; every `/api/admin/**` handler enforces `requireUserSession`
  2. An unauthenticated request to any admin page redirects to login and to any admin API returns 401
  3. Daniela creates, edits, and removes services (name, description, duration, technique, order, visible/hidden) in a pt-BR admin UI — with no price displayed on the public site
  4. A service change made in the panel appears on the public site without a redeploy (within the swr cache window)

**Plans**: TBD
**UI hint**: yes
**Research flag**: YES — flag for `/gsd-secure-phase` security review during planning (admin auth, rate limiting, session/cookie hardening).

### Phase 6: Admin Panel — Gallery Manager + Image Pipeline

**Goal**: Daniela can add and remove gallery photos through a secure upload pipeline that validates, renames, optimizes, and persists images on Hostinger.
**Depends on**: Phase 5
**Requirements**: ADMIN-03
**Success Criteria** (what must be TRUE):

  1. Daniela uploads a photo through the admin gallery manager and it appears (optimized) on the public site; she can remove, reorder, and toggle visibility
  2. Uploads are validated by magic bytes, capped in size, stored with UUID filenames, and the route is authenticated and rate-limited
  3. Gallery images are served as responsive WebP/AVIF via @nuxt/image (IPX), not as raw uploads
  4. The uploads directory is confirmed to persist on Hostinger across deploys

**Plans**: TBD
**UI hint**: yes
**Research flag**: YES — `/gsd-secure-phase` review for upload security; confirm the exact Hostinger persistent uploads directory path before building.

### Phase 7: Production Deploy on Hostinger

**Goal**: The complete site runs in production on Hostinger with persistent data and uploads, and the WhatsApp conversion path and mobile performance are validated on a real device.
**Depends on**: Phase 6
**Requirements**: DEPLOY-01, DEPLOY-02
**Success Criteria** (what must be TRUE):

  1. The site is live at the production domain on Hostinger Business/Cloud with Node SSR + MySQL, env vars set in hPanel, and a persistent uploads directory across deploys
  2. WhatsApp CTAs open the correct chat with the correct pre-filled message, verified on a real phone against the production URL
  3. Lighthouse mobile run against the production URL still meets the LCP/CLS targets
  4. Admin login and a content edit work end-to-end on production, with the edit appearing on the public site

**Plans**: TBD
**Research flag**: YES — Hostinger-specific managed-Node deploy flow (auto-deploy, no-SSH migration strategy, hPanel env vars, upload directory permissions); may warrant a short research spike during planning.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation + Hostinger Confirmation | 1/2 | In Progress|  |
| 2. Data Layer + Public API | 0/TBD | Not started | - |
| 3. Marketing Site (SSR, Design, WhatsApp) | 0/TBD | Not started | - |
| 4. SEO, Performance & Structured Data | 0/TBD | Not started | - |
| 5. Admin Panel — Auth + Services Editor | 0/TBD | Not started | - |
| 6. Admin Panel — Gallery Manager + Image Pipeline | 0/TBD | Not started | - |
| 7. Production Deploy on Hostinger | 0/TBD | Not started | - |
