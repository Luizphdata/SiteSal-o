# Phase 1: Foundation + Hostinger Confirmation - Context

**Gathered:** 2026-06-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Structure and configure the Nuxt 4 project for hybrid SSR, confirm the Hostinger Business/Cloud Node + MySQL path is viable, and lay the foundational plumbing (DB connection pool, directory structure, installed modules, route rules). This phase does NOT build UI sections (Phase 3), the data layer / schema (Phase 2), or the admin (Phase 5/6). It enables all backend and deploy phases.
</domain>

<decisions>
## Implementation Decisions

### Visual Foundation & Styling
- **D-01:** Public-facing site must stay faithful to the current brand identity (gold #D4AF37, Playfair Display + Outfit typography, elegant/clean feel) and be modernized — not redesigned from scratch. Clients should recognize the same style, refined.
- **D-02:** Use **Tailwind CSS + @nuxt/ui** as the styling foundation. The current bespoke `index.css` is NOT ported; the look is re-created with Tailwind utilities + custom theme tokens. @nuxt/ui also serves the admin panel (Phase 5/6).
- **D-03:** Configure the Tailwind/@nuxt/ui theme in this phase to carry the brand: gold primary color token, Playfair Display (headings) + Outfit (body) self-hosted via @nuxt/fonts, and light/dark color modes wired (full theme toggle behavior lands in Phase 3).

### Code & Asset Reuse
- **D-04:** Start the Nuxt code clean — do NOT migrate the old static HTML/CSS/JS. Use `site base/` only as a reference for layout, sections, and content.
- **D-05:** REUSE the real brand assets from `site base/assets/images/` (logos light/dark, monograms, `daniela.png`, `hero-bg.png`, `service-lifting.png`, `service-extension.png`). Bring them into the Nuxt project (`public/` or `assets/`) and optimize via @nuxt/image. The brand is unchanged.
- **D-06:** The existing pt-BR copy (services, techniques, address, hours, testimonials, taglines) is accurate and real — treat it as the content source going forward, refined as needed. No new copywriting required from the user for v1.

### Claude's Discretion (user deferred these)
- **D-07:** **Hostinger details** — the user did not want to discuss this live. The plan MUST include a task that produces a short checklist for the user to fill from hPanel: exact plan name, supported Node.js version, MySQL database name + user + host + password, and `max_user_connections`. Phase 1 cannot fully exit until these are recorded. (User already confirmed the plan is Business/Cloud, so this is verify-not-block.)
- **D-08:** **Development database** — Claude's discretion. Recommended default: a local MySQL (local install or Docker) for development, with connection details supplied via `.env`, mirroring the Hostinger schema. Avoid pointing dev directly at production MySQL. Confirm approach during planning.
- **D-09:** Package manager: npm (a `package-lock.json` already exists in `nuxt-app/`). TypeScript enabled. Linting/formatting setup is Claude's discretion (ESLint + Prettier recommended).
- **D-10:** GitHub repo + auto-deploy wiring is NOT part of this phase — it belongs to Phase 7 (Production Deploy). Keep the foundation deploy-agnostic but compatible with Hostinger's GitHub auto-deploy + node-server preset.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project & Requirements
- `.planning/PROJECT.md` — Project vision, constraints (Nuxt 4, Hostinger self-hosted, pt-BR), key decisions
- `.planning/REQUIREMENTS.md` — v1 requirements + traceability (Phase 1 closes no REQ-ID; it enables DATA/ADMIN/DEPLOY phases)
- `.planning/ROADMAP.md` §"Phase 1" — Goal + 4 success criteria for this phase

### Research (stack + architecture decisions already made)
- `.planning/research/STACK.md` — Hostinger Node.js support (Business/Cloud), recommended libraries + versions, deployment path + fallback
- `.planning/research/ARCHITECTURE.md` — Nuxt 4 structure (app/, server/), routeRules (`/` swr, `/admin/**` ssr:false), repository-layer boundary, booking seam
- `.planning/research/SUMMARY.md` — Cross-cutting findings + the CRITICAL Hostinger plan gate + phase ordering
- `.planning/research/PITFALLS.md` — Hostinger/shared-hosting deploy pitfalls, MySQL connection limits, SSR-vs-static decision

### Reference assets (reuse, do not migrate code)
- `site base/index.html` — section/layout reference for the rebuild
- `site base/index.css` — visual reference only (gold palette, type scale) — NOT ported
- `site base/assets/images/` — real brand assets to bring into the Nuxt project
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `site base/assets/images/` — brand logos (light/dark + monograms), `daniela.png`, `hero-bg.png`, `service-lifting.png`, `service-extension.png`. Migrate + optimize.
- `site base/index.html` & `index.css` — content + visual reference (gold #D4AF37, Playfair Display + Outfit, sections: hero, highlights, about, services, techniques, gallery, testimonials, contact+map, footer).

### Established Patterns
- Current scaffold `nuxt-app/` is a bare Nuxt 4.4 project: only `app/app.vue` (default welcome) and a minimal `nuxt.config.ts` (`compatibilityDate: '2025-07-15'`, devtools on). Everything is greenfield from here.
- Stack is pre-decided by research: Nuxt 4 hybrid SSR (Nitro node-server), Drizzle ORM + mysql2, nuxt-auth-utils, @nuxt/ui v4 (Tailwind v4), @nuxt/image (IPX), @nuxtjs/seo, @nuxt/fonts, @nuxt/icon.

### Integration Points
- `nuxt.config.ts` — add modules, `routeRules`, runtimeConfig (DB env), image/font config in this phase.
- `server/` (Nitro) — create directory structure + DB pool plugin foundation (`server/plugins/db.ts`), repositories dir (`server/utils/repositories/`) ready for Phase 2.
- `public/uploads/` — create the directory now (used by Phase 6 gallery uploads); verify Hostinger persistence is a Phase 6/7 concern.
- `.env` / hPanel env vars — DB connection config surface (DATABASE_URL or discrete vars).

### Working Directory Note
- The Nuxt app lives in `nuxt-app/`. Decide during planning whether the app stays in `nuxt-app/` or moves to repo root — recommend keeping `nuxt-app/` as the app root to match the existing scaffold and lockfile.
</code_context>

<specifics>
## Specific Ideas

- Re-create the existing elegant look with Tailwind: gold accent, Playfair Display headings, Outfit body, soft/rounded cards, scroll-reveal feel, light/dark theme.
- Keep the same site sections from `site base/index.html` as the structural blueprint for Phase 3.
- Hostinger is confirmed Business/Cloud by the user → primary hybrid SSR stack; the static/PHP fallback in STACK.md is a contingency only.
</specifics>

<deferred>
## Deferred Ideas

- Full theme toggle behavior + persisted preference, scroll-reveal animations, lightbox — implemented in Phase 3 (foundation only wires color-mode here).
- GitHub auto-deploy pipeline + hPanel env vars + persistent uploads verification — Phase 7.
- MySQL schema, repositories, public API — Phase 2.
- None of the above are scope creep; they are correctly-sequenced later phases.

None of the discussion introduced new capabilities outside the phase boundary.
</deferred>

---

*Phase: 01-foundation-hostinger-confirmation*
*Context gathered: 2026-06-23*
