# Pitfalls Research

**Domain:** Local-business marketing site (solo beauty/lash studio) — Nuxt 4 + MySQL self-hosted on Hostinger, WhatsApp conversion, login-protected admin/CMS, pt-BR
**Researched:** 2026-06-23
**Confidence:** MEDIUM (Hostinger Node/SSR support cross-confirmed by Hostinger docs + Nuxt deploy page; WhatsApp/Brazil number format and LocalBusiness schema corroborated across sources; some operational specifics LOW until verified against the actual hPanel plan)

> Downstream note: each pitfall has Warning signs, Prevention, and a Phase-to-address mapping. Phases reference a likely roadmap shape: P1 Foundations/scaffold, P2 Content sections + design, P3 SEO/performance, P4 Data layer (MySQL) + dynamic content, P5 Admin/auth/CMS, P6 Deploy/Hostinger, P7+ future booking. Adjust to the actual ROADMAP.

---

## Critical Pitfalls

### Pitfall 1: Choosing Nuxt SSR on a Hostinger plan that can't run a persistent Node process

**What goes wrong:**
The team architects the site as full Node SSR (`nuxt build`, run a long-lived Node server), then discovers the user's Hostinger plan is **standard shared hosting**, which does not run persistent Node.js processes. Node.js apps on Hostinger are only available on **Business and Cloud** plans (and the managed "Node.js Apps" / web-apps deploy flow). The result is a late-stage forced rewrite to static, or an unplanned plan upgrade cost the owner didn't budget for.

**Why it happens:**
"Nuxt 4 + database + admin" reads as "obviously a Node server." The PROJECT explicitly says everything must run on the existing Hostinger plan, but the plan tier was never confirmed. SSR is the default mental model for Nuxt.

**How to avoid:**
- **Confirm the exact Hostinger plan tier in hPanel before architecting** (Premium/Business/Cloud). This is a gating decision, not a detail.
- Default to a **hybrid model that minimizes the server footprint**: pre-render (SSG) all public marketing pages with `nitro.prerender` / `routeRules`, and run server logic only for the admin + a few JSON API routes. Public pages get full SEO/LCP benefits with zero per-request server cost.
- If the plan can't sustain a persistent Node process: keep the **public site fully static (`nuxi generate`)** and host the admin/API as a small separate Node app on the Business/Cloud tier — or accept that a plan upgrade is required and surface that cost to the owner early.
- Avoid request-time SSR for pages whose content is identical for every visitor — there's no SEO or freshness benefit that SSG doesn't already give.

**Warning signs:**
- No one has logged the precise Hostinger plan name.
- Plans assume `nuxt build` + `node .output/server/index.mjs` "just works" on shared hosting.
- "We'll figure out deployment at the end."

**Phase to address:** P0/P1 (must be settled before data-layer and admin phases) and re-validated in P6 (deploy).

---

### Pitfall 2: WhatsApp deep links with a malformed Brazilian number (the #1 conversion killer)

**What goes wrong:**
The core conversion path is "visitor → WhatsApp message." If the `wa.me` link has the wrong digits, every CTA silently fails — WhatsApp opens to "phone number shared via url is invalid" or a blank chat. For a site whose Core Value is "se tudo mais falhar, a cliente precisa entrar em contato," a broken link nullifies the entire site.

**Why it happens:**
- Copying the displayed number `(31) 98025-3503` literally into the link, keeping parentheses, spaces, or a leading zero.
- Confusion about the Brazilian "extra 9": guides say the 9 is added for area codes 11-19, 21, 22, 24, 27, 28. Betim is **area code 31**, which is NOT in that list — but the studio's number already includes the 9 (it is a 9-digit mobile `98025-3503`). The correct international form keeps that 9.
- `https://wa.me/` requires **international format, digits only, no `+`, no spaces, no leading zero.**

**How to avoid:**
- Use exactly `https://wa.me/5531980253503` (55 country + 31 area + 980253503 mobile = 13 digits). Verify by actually opening it on a phone, not just clicking on desktop.
- Store the raw WhatsApp number **once** in config/DB (`5531980253503`) and derive every CTA + the floating button from that single source — never hand-type it per button.
- Use the `text` param URL-encoded for the pre-filled message: `https://wa.me/5531980253503?text=Ol%C3%A1...`. Encode pt-BR accents and emoji properly (`encodeURIComponent`), or the message arrives garbled.
- Add a smoke test / checklist item: open each service's CTA on a real device and confirm the pre-filled message names the right service.

**Warning signs:**
- Number stored with formatting characters anywhere in the codebase.
- Pre-filled `text` not URL-encoded (accents like "olá", "extensão" appear broken).
- Only ever tested by clicking on desktop WhatsApp Web.

**Phase to address:** P2 (CTAs + floating button), re-verified in pre-launch UAT.

---

### Pitfall 3: Hero/gallery served as large PNGs — destroying LCP and Core Web Vitals

**What goes wrong:**
The existing site uses large PNG hero and gallery assets. Shipping those as-is makes the hero image the Largest Contentful Paint element at 1-5 MB, blowing the LCP budget on mobile/3G — the exact audience (women browsing on phones). The site fails the stated "boas notas de Core Web Vitals" goal and ranks worse locally.

**Why it happens:**
- Reusing original assets without a conversion/optimization step.
- PNG used for photographic content (photos should be WebP/AVIF/JPEG, not PNG).
- No responsive `srcset`/sizes; the same huge image served to a 360px phone.
- Lazy-loading applied to the hero (delays LCP) or not applied to below-fold gallery (wastes bandwidth) — both wrong.

**How to avoid:**
- Use `@nuxt/image` (`<NuxtImg>` / `<NuxtPicture>`) with WebP/AVIF output, responsive `sizes`, and width/height to prevent layout shift (CLS).
- **Do NOT lazy-load the hero** — it's the LCP element; load it eagerly and consider `fetchpriority="high"` / preload. Lazy-load only below-the-fold gallery images.
- Convert all photographic assets off PNG (keep PNG only for the logo/monogram with transparency). Target hero < ~200 KB.
- Validate with Lighthouse / PageSpeed Insights on mobile before launch; treat LCP > 2.5s as a blocker.

**Warning signs:**
- `.png` photos in the build output; image weights in MB.
- `loading="lazy"` on the hero, or no explicit width/height on images.
- Lighthouse mobile LCP > 2.5s, CLS > 0.1.

**Phase to address:** P3 (performance/SEO), but enforce the image component choice in P2 so it's not retrofitted.

---

### Pitfall 4: Client-only rendered content that Google can't index (defeats the whole SEO goal)

**What goes wrong:**
Services, prices, and gallery come from MySQL. If they're fetched **client-side only** (`onMounted` + `$fetch` into a SPA), the initial HTML Google sees is empty — the primary keyword content (lash services, technique names, location) isn't in the indexable markup. The site looks fine to humans but is hollow to crawlers, undermining the entire "bem encontrada no Google" objective.

**Why it happens:**
- Treating Nuxt like a Vue SPA: fetching data in client lifecycle hooks instead of `useAsyncData`/`useFetch` (which run during SSR/prerender).
- Pure CSR fallback for dynamic content while public pages are otherwise static.

**How to avoid:**
- Fetch DB-backed content with `useAsyncData`/`useFetch` so it's rendered into the prerendered/SSR HTML.
- For the static/hybrid model: ensure the prerender step reads the DB at build time (or revalidates), so the HTML on disk contains the real services and prices.
- Verify with "View Source" (not DevTools Elements) and Google Rich Results Test that service names, prices, and headings are present in raw HTML.

**Warning signs:**
- Data fetched in `onMounted`; raw HTML source shows empty service/gallery sections.
- Search Console "Crawled - currently not indexed" or rendered content missing in URL Inspection.

**Phase to address:** P4 (data layer) — design the fetch pattern correctly the first time.

---

### Pitfall 5: Weak / improvised admin authentication on a publicly reachable panel

**What goes wrong:**
A single-owner admin gets a hand-rolled login: plaintext or weakly hashed password, a guessable session cookie, no `httpOnly`/`secure` flags, no rate limiting on the login endpoint. Because the panel edits the live site and uploads files, a breach lets an attacker deface the site, inject spam, or plant malware — and brute-forcing a single known username is trivial without rate limiting.

**Why it happens:**
- "It's just for one person" → security treated as optional.
- Rolling custom auth instead of a vetted module; storing secrets/comparisons on the client.
- Forgetting that even a single-user panel is internet-facing and gets bot traffic.

**How to avoid:**
- Use a maintained auth approach (e.g. `nuxt-auth-utils` sealed sessions, or a vetted session library). Hash with bcrypt/argon2 — never store/compare plaintext.
- Cookies: `httpOnly`, `secure`, `sameSite=lax/strict`. Auth logic and the password hash live **only** server-side in server routes — never in the client bundle.
- **Rate-limit the login route** (and upload routes) — without it, repeated attempts/large uploads can brute-force or exhaust storage. Add a lockout/backoff.
- Protect admin server routes with server middleware that checks the session on every request; never rely on the client hiding a route.

**Warning signs:**
- Password or comparison logic appears in a `.vue`/client file.
- No rate-limit middleware on `/api/admin/*` or login.
- Session cookie lacks `httpOnly`/`secure`.

**Phase to address:** P5 (admin/auth). Flag for `/gsd-secure-phase` review.

---

### Pitfall 6: Insecure image upload endpoint (path traversal, type spoofing, RCE risk)

**What goes wrong:**
The gallery upload accepts files without validation: an attacker uploads a `.php`/`.html` or oversized file, spoofs the MIME type, or uses `../../` in the filename to write outside the upload dir. On a server that can execute uploaded files, this is a remote-code-execution path; at minimum it fills the disk and can serve malicious content from the trusted domain.

**Why it happens:**
- File uploads are "one of the most common attack vectors"; the happy path (just save the file) is easy and the security layers are invisible until exploited.
- Trusting the client-supplied filename and Content-Type.

**How to avoid:**
- Server-side validate **actual** file type (magic bytes, not just extension/Content-Type); allow only `image/jpeg|png|webp`.
- Enforce a max size (e.g. ≤ 5-10 MB) and reject the rest.
- **Sanitize filenames / generate a UUID** for storage — never use the user-supplied name; prevents traversal and collisions.
- Store uploads outside any executable path; serve them as static assets, not via code execution. Re-encode images (e.g. via sharp/`@nuxt/image`) to strip embedded payloads.
- Rate-limit the upload route.

**Warning signs:**
- Saved filename = original upload name.
- Validation only checks file extension or trusts `file.type`.
- Upload directory is web-executable.

**Phase to address:** P5 (admin gallery management). Flag for `/gsd-secure-phase`.

---

### Pitfall 7: Missing or incorrect LocalBusiness structured data + NAP inconsistency

**What goes wrong:**
For a local studio, `LocalBusiness` JSON-LD is the difference between appearing in local/map rich results and being invisible. Common failures: no schema at all; using generic `LocalBusiness` instead of a specific subtype (`BeautySalon` / `HealthAndBeautyBusiness`); or — worst — schema whose Name/Address/Phone **don't match** the Google Business Profile and on-page footer character-for-character. NAP mismatch is read by Google as a trust signal failure and *invalid markup is worse than none* (it can block rich results).

**Why it happens:**
- Schema hand-written once and never reconciled with the visible footer or GBP.
- Phone formatted differently in schema vs footer vs GBP.
- Copy-paste of a generic example without the specific business type, hours, geo, or `@id`.

**How to avoid:**
- Use the specific subtype `BeautySalon` (a `LocalBusiness`); include `name`, `address` (full Av. Belo Horizonte, 572 - Jardim Teresópolis, Betim - MG), `telephone` (`+55 31 98025-3503`), `openingHoursSpecification` (Ter-Sáb 09-19), `geo`, `image`, `url`, `priceRange`, `sameAs` (Instagram).
- **One canonical NAP source** used by the footer, contact section, and JSON-LD — identical strings — and reconcile it with the Google Business Profile exactly.
- Validate with Google Rich Results Test / Schema Markup Validator before launch and after any business-info change. Consider `@nuxtjs/seo` (nuxt-schema-org) to generate valid markup.

**Warning signs:**
- No JSON-LD in page source, or generic `LocalBusiness` type.
- Footer phone/address string differs from schema or GBP.
- Rich Results Test shows errors/warnings.

**Phase to address:** P3 (SEO).

---

## Moderate Pitfalls

### Pitfall 8: MySQL connection exhaustion from a misconfigured pool on shared hosting

**What goes wrong:**
Hostinger enforces per-user MySQL limits (default ~500 connections/hour on shared; a `max_user_connections` cap). A Node app that opens a new connection per request, or sets a large pool, hits "User already has more than 'max_user_connections' active connections" or `max_connections_per_hour` errors — the site shows DB errors intermittently.

**How to avoid:**
- Use a **small connection pool** (e.g. 2-5) with a single shared pool instance, never per-request connections; reuse it across requests.
- Use `localhost` as DB host (lower overhead than the public IP). Close idle connections; keep queries fast.
- Favor the static/hybrid model (Pitfall 1) so public traffic doesn't touch MySQL at all — only the admin and build-time prerender do.

**Warning signs:** Intermittent DB connection errors under light traffic; new `mysql.createConnection()` inside request handlers.

**Phase to address:** P4 (data layer), validated in P6 (deploy).

---

### Pitfall 9: Build/env-var/file-permission surprises on Hostinger deploy

**What goes wrong:**
Deploy fails or the app misbehaves because: the build step isn't run on the host (uploading source without `.output`), env vars (DB creds, session secret) aren't set in hPanel so `runtimeConfig` is empty in production, or upload/`node_modules` permissions are wrong. Secrets accidentally committed or shipped to the client bundle.

**How to avoid:**
- Decide build location explicitly: build via the managed Node.js Apps/Git flow (Hostinger auto-detects and rebuilds on push) **or** build locally and upload `.output`. Don't mix.
- Put all secrets in `runtimeConfig` (server-only) and set them as **environment variables in hPanel**, never in committed files. Only `runtimeConfig.public` reaches the client — verify no secret leaks into the client bundle.
- Set correct file permissions for the upload directory (writable by the app, not world-executable).

**Warning signs:** `runtimeConfig` values undefined in prod; `.env` committed; secrets greppable in `.output/public`.

**Phase to address:** P6 (deploy). Flag as likely needing deeper phase research.

---

### Pitfall 10: Dark/light theme + mobile drawer bugs (FOUC, hydration mismatch, scroll lock)

**What goes wrong:**
The base site already has theme toggle + mobile drawer. Reimplemented naively in Nuxt: theme flashes wrong color on load (FOUC) or causes a hydration mismatch because the server renders one theme and the client another; the drawer doesn't lock body scroll, traps focus poorly, or stays open on route change.

**How to avoid:**
- Use `@nuxtjs/color-mode` (handles SSR-safe theme without flash) instead of a hand-rolled `localStorage` toggle that runs after hydration.
- Drawer: lock body scroll when open, close on route change and on `Esc`, trap focus, ensure it's keyboard-accessible. Test on real mobile.

**Warning signs:** Color flash on first paint; Vue hydration mismatch warnings; background scrolls behind open drawer.

**Phase to address:** P2 (design/sections).

---

### Pitfall 11: Render-blocking fonts and full FontAwesome / icon bloat

**What goes wrong:**
Playfair Display + Outfit loaded render-blocking (FOIT/invisible text), and pulling in the entire FontAwesome/icon set adds hundreds of KB for a handful of icons — hurting LCP and total weight.

**How to avoid:**
- Self-host fonts (or use `@nuxt/fonts`) with `font-display: swap` and preload only the weights actually used; subset to Latin.
- Use a tree-shaken icon approach (e.g. `@nuxt/icon`/Iconify on-demand) — import only the specific icons, never the whole FontAwesome bundle.

**Warning signs:** Network tab shows full FA CSS/webfonts; fonts block first paint; unused font weights downloaded.

**Phase to address:** P3 (performance).

---

### Pitfall 12: Missing pt-BR language/locale signals and sitemap/robots

**What goes wrong:**
`<html lang="pt-BR">` not set, OG/meta in wrong language or absent, no `sitemap.xml` / `robots.txt`, or `robots` accidentally blocking the site. Hurts indexing and how the listing renders to Brazilian users.

**How to avoid:**
- Set `htmlAttrs.lang = 'pt-BR'`, locale-correct title/description/OG per page, and `og:locale = pt_BR`.
- Generate `sitemap.xml` and a sane `robots.txt` (use `@nuxtjs/sitemap` / `@nuxtjs/seo`). Submit sitemap in Search Console. Confirm robots doesn't `Disallow: /` in production.

**Warning signs:** `lang` missing/`en`; no sitemap at `/sitemap.xml`; robots blocks crawling.

**Phase to address:** P3 (SEO).

---

## Minor Pitfalls

### Pitfall 13: Gallery images that don't represent real work / wrong phone formatting on display

**What goes wrong:** Placeholder/stock lash photos erode trust for a beauty studio whose conversion depends on showing real results; or the displayed phone is formatted inconsistently with the WhatsApp link/schema.

**How to avoid:** Use the owner's real before/after work; keep the displayed phone `(31) 98025-3503` consistent everywhere while the link uses `5531980253503`. The gallery admin (Pitfall 6) should make swapping in real photos easy.

**Phase to address:** P2 / P5.

---

### Pitfall 14: Over-building a CMS a solo owner won't use (and hardcoding what she needs to edit)

**What goes wrong:** Two opposite failures. (a) Building a heavy multi-user CMS with roles, drafts, versioning, WYSIWYG — for one non-technical owner who edits prices a few times a year; wasted effort and a confusing UI. (b) The reverse: hardcoding services/prices/gallery so the owner must call a developer for every change — directly contradicting the project's reason to exist.

**How to avoid:** Scope the admin to exactly the two things the owner actually changes — **services & prices** and **gallery add/remove** — with the simplest possible forms in pt-BR. Keep depoimentos in code (already decided). No roles, no drafts, no rich-text editor. Make it usable on her phone.

**Warning signs:** Admin spec growing roles/permissions/workflow; OR prices living in a `.vue` file the owner can't reach.

**Phase to address:** P5 (admin scope). Resist scope creep here.

---

### Pitfall 15: Over-engineering the future booking "seam" prematurely

**What goes wrong:** To "leave room" for online booking, the team builds availability tables, time-slot logic, calendar abstractions, or a booking state machine now — none of which ship in v1. This adds complexity, delays launch, and the eventual real requirements will differ anyway, so the speculative work gets rewritten.

**How to avoid:** The "brecha" should be **architectural, not built**: a clean data model (services as first-class rows with stable IDs/slugs), API routes that aren't entangled with presentation, and a service layer the booking module could later call — not actual booking code. Document the intended extension point in one short note. Build booking only when it's an active requirement.

**Warning signs:** Tasks about "availability", "time slots", or "calendar" appearing in v1 phases; a booking-shaped schema with no booking feature.

**Phase to address:** Architecture/data design (P1/P4) — keep the seam thin; explicitly defer per PROJECT Out of Scope.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcode services/prices/gallery in code | Ship sections faster in P2 | Owner can't self-serve — defeats core purpose; every change needs a dev | Only as a temporary stub in P2, replaced by DB in P4 (never shipped) |
| Full Node SSR on shared hosting "for now" | One mental model, simplest dev flow | Forced rewrite to static or surprise plan-upgrade cost at deploy | Never — confirm plan & pick hybrid/static up front |
| Reuse original PNG assets directly | No conversion work | Multi-MB LCP, failed CWV, worse local ranking | Never for photos; PNG only for logo/monogram |
| Client-side fetch for dynamic content | Simple `$fetch` in component | Content invisible to Google — kills SEO goal | Only for truly post-load, non-SEO data |
| Hand-rolled auth "because it's one user" | Skip learning an auth module | Brute-forceable, breach defaces live site + uploads | Never — use vetted session/auth + rate limiting |
| Skip image-upload validation | Faster gallery feature | Path traversal / type spoof / disk exhaustion / RCE | Never |
| New DB connection per request | Less pool config | Hits Hostinger max_user_connections under light load | Never — use a small shared pool |
| Build booking schema now to "save time later" | Feels forward-looking | Speculative code rewritten when real reqs land; delays launch | Never — keep the seam architectural only |

---

## Phase-Specific Warnings (for roadmap)

| Phase topic | Likely pitfall | Mitigation | Needs deeper research? |
|-------------|----------------|------------|------------------------|
| Foundations / architecture | SSR vs hosting tier mismatch (P1); booking over-engineering (P15) | Confirm Hostinger plan; choose static/hybrid; keep booking seam thin | YES — confirm exact plan capabilities |
| Content sections + design | WhatsApp link format (P2); theme/drawer SSR bugs (P10); image component not chosen early (P3) | wa.me `5531980253503` from single source; `@nuxtjs/color-mode`; adopt `@nuxt/image` now | No |
| SEO / performance | PNG LCP (P3); client-only content (P4); LocalBusiness/NAP (P7); fonts/icons bloat (P11); lang/sitemap (P12) | `@nuxt/image` WebP, eager hero; `useAsyncData`; `BeautySalon` schema + canonical NAP; subset fonts, on-demand icons; pt-BR + sitemap | Partly — validate schema with Rich Results Test |
| Data layer (MySQL) | Connection exhaustion (P8); content not in SSR HTML (P4) | Small shared pool, `localhost`, prerender reads DB | YES — verify Hostinger MySQL limits on the real plan |
| Admin / auth / CMS | Weak auth (P5); upload vulns (P6); over/under-built CMS (P14) | Vetted sessions + rate limit; magic-byte validation + UUID names; scope to services+gallery only | YES — security review (`/gsd-secure-phase`) |
| Deploy (Hostinger) | Build/env/permission/secret-leak issues (P9); SSR runtime (P1) | Decide build flow; secrets via hPanel env; verify no secrets in client bundle | YES — Hostinger-specific deploy research |

## Sources

- Hostinger — How to deploy a Node.js website (Node.js on Business/Cloud plans) — https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/ — MEDIUM (vendor docs, cross-checked)
- Nuxt — Deploy to Hostinger — https://nuxt.com/deploy/hostinger — MEDIUM
- Nuxt — Deployment & Rendering Modes (SSG/SSR/hybrid) — https://nuxt.com/docs/getting-started/deployment , https://nuxt.com/docs/guide/concepts/rendering — MEDIUM
- Hostinger — Max user connections / max_connections_per_hour MySQL errors — https://support.hostinger.com/en/articles/4274567 , https://www.hostinger.com/support/1583511-how-to-fix-the-user-already-has-more-than-max-user-connections-error-at-hostinger/ — MEDIUM
- WhatsApp click-to-chat (international format, no +/zeroes) — https://faq.whatsapp.com/5913398998672934 — MEDIUM; Brazil 9-digit/area-code rules — https://green-api.com/en/blog/how-to-correctly-enter-international-numbers-for-whatsapp/ — LOW/MEDIUM
- LocalBusiness schema mistakes & NAP consistency — https://thestacc.com/blog/local-business-schema/ , https://localo.com/blog/local-business-schema — LOW/MEDIUM (community guides, corroborated)
- Secure file upload in Nuxt (validation, sanitized filenames/UUID, rate limiting, server-side credentials) — https://dev.to/blamsa0mine/building-a-secure-file-upload-api-with-nuxt-3-complete-implementation-guide-11ac , https://medium.com/@vasanthancomrads/understanding-nuxt-3-server-routes-and-api-layers-part-3-authentication-file-uploads-and-e996cb4cd8e8 — LOW/MEDIUM
