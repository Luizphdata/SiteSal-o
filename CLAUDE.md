<!-- GSD:project-start source:PROJECT.md -->
## Project

**Studio Daniela Patrício — Site (Nuxt 4)**

Reconstrução melhorada do site do **Studio Daniela Patrício**, uma lash designer em Betim/MG especializada em extensão de cílios (Fio a Fio, Brasileiro, Mega Brasileiro, Volume Russo) e Lash Lifting. O site atual é uma landing page estática (HTML/CSS/JS) e será reconstruído em **Nuxt 4** com visual mais moderno, melhor SEO/performance e um painel administrativo para a Daniela gerenciar serviços, preços e galeria sozinha. Público-alvo: mulheres da região de Betim que buscam realçar o olhar.

**Core Value:** Uma página linda, rápida e bem encontrada no Google que converte visitantes em agendamentos (hoje via WhatsApp). Se tudo mais falhar, o site precisa fazer a cliente entrar em contato.

### Constraints

- **Tech stack**: Nuxt 4 — já escolhido e scaffolded em `nuxt-app/`.
- **Hospedagem**: Hostinger — usuária já possui. Tudo deve rodar/persistir na própria hospedagem (sem serviços externos). Viabilidade de Node.js + MySQL na Hostinger precisa ser confirmada na pesquisa (define a stack do backend/admin).
- **Dependências**: banco de dados próprio (MySQL na Hostinger) para serviços e galeria.
- **Idioma**: pt-BR em toda a interface e conteúdo.
- **Identidade visual**: manter o tom elegante (dourado #D4AF37, tipografia Playfair Display + Outfit) e o lema "Viva bela todo dia".
- **Extensibilidade**: modelar dados e estrutura para acomodar agendamento online no futuro sem reescrever.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## TL;DR (the prescriptive answer)
- **Business Web Hosting** (shared) — up to 5 Node.js apps
- **Cloud** plans (Startup / Professional / Enterprise) — up to 10 Node.js apps
- **VPS** — full control (PM2 + reverse proxy)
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
# Database layer
# Auth
# UI + assets (Nuxt modules)
# SEO bundle
## Deployment Path (PRIMARY) — Node SSR on Hostinger
- Marketing pages get static-quality SEO/performance.
- Services/Gallery render from MySQL with short cache (SWR) so the owner's edits appear quickly.
- Admin + API run on the live Nitro Node server.
- The future booking module slots in as more `/api/*` routes + `/agendamento` pages — no architectural change.
## Fallback Path — if the plan truly cannot run Node SSR
- `nuxt generate` → upload static site to `public_html`. Fast, great SEO, runs on any plan.
- Write a tiny **PHP + PDO** API (`/api/services.php`, `/api/gallery.php`, `/api/admin/*.php`) hitting the *same* Hostinger MySQL (every shared plan runs PHP/MySQL). PHP `password_hash()`/`password_verify()` + a session cookie covers admin auth.
- Marketing pages fetch services/gallery from these PHP endpoints client-side (or rebuild on edit).
- **Tradeoffs:** two languages to maintain (Vue + PHP); dynamic content is client-fetched (slightly weaker SEO on prices, though prices aren't primary SEO targets); the "brecha" for booking now spans Nuxt *and* PHP. Workable but more moving parts than the primary path.
- Rejected by constraint — it puts the server (and possibly DB traffic) on an external host, violating "everything self-hosted on Hostinger." Only mention if Business upgrade is impossible AND PHP is unacceptable.
## Image / Gallery Storage — recommendation
| Approach | Verdict | Why |
|----------|---------|-----|
| Files on filesystem + path/metadata in MySQL | ✅ Recommended | Standard, performant. Lets @nuxt/image/IPX optimize them. Small DB. |
| Image bytes (BLOB) in MySQL | ❌ Avoid | Bloats DB, slow, defeats CDN/optimizer, painful backups. |
| External cloud (Cloudinary/S3) | ❌ Out of scope | Violates the self-hosted constraint. |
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
- Single Nuxt 4 app, `nitro: { preset: 'node-server' }`, hybrid route rules.
- MySQL over `localhost:3306`, Drizzle + mysql2, migrations via drizzle-kit.
- Deploy via GitHub auto-build; persistent uploads dir for gallery.
- `nuxt generate` static site in `public_html` + PHP/PDO mini-API on the same MySQL.
- Auth via PHP `password_hash`/sessions. Accept the two-language tradeoff.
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
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
