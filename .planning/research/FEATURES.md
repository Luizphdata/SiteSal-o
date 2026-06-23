# Feature Research

**Domain:** Marketing/landing website for a solo beauty/lash studio (local service business, pt-BR, Betim/MG)
**Researched:** 2026-06-23
**Confidence:** HIGH (well-established domain; conversion patterns, local-SEO, and booking-module expectations are stable and corroborated across multiple sources + strong prior art)

## Context Recap

Single practitioner (Daniela Patrício) offering Lash Lifting + eyelash extensions (Fio a Fio, Brasileiro, Mega Brasileiro, Volume Russo). v1 = beautiful, fast, well-ranked marketing site that converts to a **WhatsApp** contact. No online booking yet, but architecture must leave room for it. Small admin for Services/prices + Gallery. Self-hosted on Hostinger (own MySQL). Most traffic is mobile.

The single most important conversion event for v1 is: **visitor taps a WhatsApp CTA with a prefilled, context-aware message.** Every feature below is weighed against that.

## Feature Landscape

### Table Stakes (Users Expect These)

Missing these makes a local beauty site feel incomplete or untrustworthy. For a solo studio, "trust" is the product — clients are letting someone work millimeters from their eyes.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Prominent WhatsApp CTA in hero + repeated down page | Primary conversion path; WhatsApp is the default booking channel in Brazil | LOW | `wa.me/55319XXXXXXX?text=` deep link, URL-encoded pt-BR message |
| Floating/sticky WhatsApp button (mobile) | Mobile users decide to contact at any scroll depth; keep CTA always reachable | LOW | Already in base site; keep. One persistent button, not a chat-bubble swarm |
| Click-to-call (`tel:`) | Some local clients still prefer calling; one tap on mobile | LOW | Use `tel:+5531...`; pair with WhatsApp, don't replace it |
| Click-to-map / "Como chegar" | "Where are you / can I get there?" is a top pre-booking question | LOW | Link to Google Maps with the place, plus embedded map. Address: Av. Belo Horizonte, 572 - Jardim Teresópolis, Betim-MG |
| Opening hours displayed (Ter–Sáb 09–19h) | Clients check before contacting; reduces wasted messages | LOW | Show in contact section + footer; also feed into LocalBusiness schema `openingHours` |
| Service list with technique explanations | Visitors don't know Fio a Fio vs Volume Russo; education drives the inquiry | MEDIUM | Cards per technique with short plain-language description + a representative image. Dynamic from DB |
| Service duration per technique | "How long will I be there?" — practical booking concern | LOW | One field per service; show as "~2h30" etc. |
| Real result gallery (the practitioner's own work) | Portfolio = proof of skill; #1 trust driver for lashes | MEDIUM | Must be *her* work, not stock. Lightbox already in base. Dynamic + admin-managed |
| Testimonials / reviews | Social proof; "would others trust her?" | LOW | Hardcoded in code for v1 (per PROJECT scope). Prefer real names/initials + city |
| About / "O Estúdio" with a real photo of Daniela | Personal trust — clients book *the person*, not a brand | LOW | Real face + short story + the lema "Viva bela todo dia" |
| Responsive, mobile-first layout | Majority of traffic is mobile; non-negotiable | MEDIUM | Drawer nav on mobile (exists). Design mobile-first, enhance up |
| Fast load / good Core Web Vitals | Mobile + local SEO ranking + bounce reduction | MEDIUM | Nuxt SSR/SSG, optimized/lazy images, modern formats (WebP/AVIF) |
| Basic SEO meta + Open Graph | Found on Google; nice link previews when shared on WhatsApp/Instagram | LOW | Title/description per page, OG image (logo/hero). WhatsApp link unfurling matters here |
| LocalBusiness / BeautySalon structured data (JSON-LD) | Drives Google local pack, Maps, knowledge panel, and AI "lash studio near me" answers | MEDIUM | Use `BeautySalon` subtype with name, address, geo, hours, phone, sameAs (Instagram). Pages with it rank in local pack notably more often |
| Sitemap + clean URLs | Crawlability; baseline SEO hygiene | LOW | Nuxt sitemap module |
| Contact section with all the basics | Address, hours, WhatsApp, phone, Instagram, map in one place | LOW | The "decision hub" of the page |
| Instagram link to @studio_danielapatricio | Clients verify activity/recency before booking | LOW | Plain link is table stakes; embedded feed is a differentiator (below) |
| Light/dark theme toggle | Already exists; expected to be preserved | LOW | Keep + polish; respect `prefers-color-scheme` |

### Differentiators (Competitive Advantage)

Not strictly expected from a solo studio, but they raise conversion and set Daniela apart from competitors who just have an Instagram bio link.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Per-service / per-technique prefilled WhatsApp message | Removes friction: client arrives in chat already saying *which* service; warmer lead, faster reply | LOW | e.g. "Olá Daniela! Tenho interesse em *Volume Russo*. Pode me passar valores e horários?" Each card carries its own deep link |
| Before/after gallery (paired images) | Strongest possible proof for lashes; shows transformation, not just a pretty result | MEDIUM | Needs a paired-image data model (before+after per entry). Plan the gallery schema to optionally support pairs even if v1 ships single images |
| Hygiene / safety messaging | Eye-area service near the eyes — sanitation and material safety reassure cautious clients | LOW | Short trust block: sterilized tools, hypoallergenic materials, individual disposables. Copy-only, high impact |
| Certifications / training badges | "Trained by [academy]" signals competence; differentiates from amateurs | LOW | If Daniela has certificates, show as a small credentials strip. Copy/image only |
| Embedded/curated Instagram feed | Live proof of recent work; clients trust an active feed | MEDIUM | Avoid heavy third-party widgets that tank performance. Prefer a lightweight curated grid (manually picked images) linking to IG, or a self-hosted "recent work" set. Note the perf trade-off |
| Aftercare / FAQ section | Reduces pre-booking objections ("does it hurt? how long does it last? maintenance?") and post-booking messages | MEDIUM | Cuts repetitive WhatsApp Q&A; good for SEO long-tail. Could be admin-editable later, hardcode in v1 |
| Price display per service | Transparency filters tire-kickers and pre-qualifies leads; many clients won't message without a price ballpark | LOW (tech) / strategic | See pricing analysis below. Make price an *optional* field per service so Daniela can show/hide |
| "Maintenance/manutenção" pricing distinction | Lash clients return for fills; showing fill vs full-set pricing signals professionalism | LOW | Optional second price field per service |
| Scroll-reveal / subtle motion polish | Elevates perceived quality/elegance (brand is dourado/elegante) | LOW | Exists in base; keep tasteful, respect `prefers-reduced-motion` |
| Admin: Services & prices editor | Daniela updates prices/services herself — no developer dependency | MEDIUM | Core of v1 admin. CRUD on a small services table |
| Admin: Gallery manager (add/remove + image upload) | Keeps portfolio fresh without a developer; freshness = trust + SEO | MEDIUM-HIGH | Image upload + storage on Hostinger; resize/optimize on upload is the hard part |
| WhatsApp message variants by intent | "Agendar" vs "Tirar dúvida" deep links let the client self-segment | LOW | Cheap, improves reply quality |

### Pricing Display — Show or Hide? (decision aid)

This is a recurring beauty-industry debate. Recommendation: **make price a per-service optional field** so Daniela controls it, and default to showing a price or a "a partir de" (starting at) value.

**Pros of showing prices:**
- Pre-qualifies leads; fewer "quanto custa?" messages to answer manually
- Builds trust through transparency
- Helps SEO/AI answers ("preço extensão de cílios Betim")

**Cons / risks:**
- Competitors see exact prices
- Removes the conversation opener (some solo artists *want* the DM)
- Prices change; stale prices erode trust (mitigated by the admin editor)
- Very low advertised prices can read as "corners cut" — quality clients may distrust them

**Recommended pattern:** "a partir de R$ X" (starting-at) per service, editable in admin, with the per-service WhatsApp CTA for the exact quote. Best of both: gives a ballpark *and* drives the chat.

### Anti-Features (Commonly Requested, Often Problematic)

Things that look attractive but are wrong for a **solo** studio marketing site in v1.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Full online booking with live calendar/slots (v1) | "Modern salons have it" | Real availability, buffers, fills, no-show handling, deposits, calendar sync — large build for one artist who can just reply on WhatsApp; PROJECT explicitly defers it | Ship WhatsApp now; leave a clean architectural seam (see below). Add booking as a later milestone |
| Online payments / deposits / e-commerce | Reduce no-shows; "sell products" | Out of scope per PROJECT; payment compliance + refunds + tax overhead for a solo artist | Handle payment in person / Pix over WhatsApp |
| Third-party chat widget (Intercom/Tawk/messenger SDK) | "Live chat looks pro" | Heavy JS, hurts Core Web Vitals & privacy, and she's not staffing a live chat — WhatsApp *is* the chat | Native WhatsApp deep link + floating button |
| Auto-embedded live Instagram feed via heavy widget | "Show my IG automatically" | Official embeds are heavy/flaky, can break on API changes, and tank LCP on mobile | Curated lightweight grid linking to IG, or self-hosted recent-work images |
| Editable testimonials in admin (v1) | "Manage everything myself" | Adds admin surface + moderation for content that changes rarely; PROJECT scopes it out | Hardcode testimonials in v1; add later if needed |
| Multi-language / i18n | "Reach more people" | Audience is local pt-BR women in Betim; i18n adds complexity for zero local benefit | pt-BR only |
| User accounts / client login / loyalty portal | "Reward repeat clients" | No transactional backend; massive scope for a single artist | None in v1; revisit only if a real loyalty need emerges |
| Blog/CMS with full article editor | "Content marketing / SEO" | Maintenance burden a solo owner won't sustain; empty blog hurts more than helps | A solid FAQ/aftercare section captures most SEO long-tail without ongoing writing |
| Complex CMS for every section (hero copy, about, etc.) | "Edit anything" | Over-engineering; most copy changes ~never. Each editable field is admin + validation + risk of breaking layout | Hardcode stable content; make editable ONLY what changes often: **services/prices + gallery** (matches PROJECT) |
| Cookie consent / heavy analytics stack | "I need data" | Marketing site with no tracking-heavy needs; consent banners hurt UX and CWV | Lightweight, privacy-friendly analytics (or GA4 minimal) if any; no banner-heavy stack |
| Pop-up modals / newsletter capture on load | "Capture leads" | Intrusive on mobile, hurts conversion and CWV, no email program to send to | Keep CTAs inline; let WhatsApp be the capture |

## Future Booking Module — What to Leave Room For

PROJECT requires an architectural "brecha" for online booking later. So the roadmap can plan the seam, here's what a beauty-studio booking module *typically* includes (do NOT build in v1, just don't paint into a corner):

- **Service selection** → reuses the v1 services table (so model services cleanly now: id, name, technique, duration, price, active flag)
- **Availability/calendar** with working hours, buffers between clients, and blocked dates/holidays
- **Time-slot picking** respecting service `duration` (another reason duration is a first-class field now)
- **Appointment records** (client name, contact, service, datetime, status) → a future `appointments` table; keep services normalized so a foreign key drops in cleanly
- **Confirmations + reminders** (usually WhatsApp/SMS/email) to cut no-shows
- **Deposits / cancellation policy** (often the no-show fix) — implies payment later, currently out of scope
- **Fills vs full-set logic** (lash-specific: recurring maintenance appointments)
- **Admin agenda view** to see/manage bookings (PROJECT defers this with the module)

**Seam guidance for the roadmap:** model `services` with stable IDs, `duration`, optional `price`, and an `active`/sort field now; keep the admin auth layer reusable for a future agenda; design the data layer so an `appointments` table and an availability model can be added without reshaping services or the public site. Public booking UI can later mount as new route(s) without touching the marketing page.

## Accessibility & Mobile-First Expectations

Mobile-first is not optional here (majority mobile traffic), and basic a11y both serves real users and supports SEO.

- **Tap targets** ≥ 44px; WhatsApp/call buttons easy to hit one-handed
- **Color contrast** — the dourado (#D4AF37) on light/dark must meet WCAG AA for text; verify both themes
- **Semantic HTML + landmarks** (header/nav/main/footer), one `h1`, logical heading order
- **Alt text on all gallery/service images** — also feeds image SEO; make alt an admin field on gallery upload
- **Keyboard-operable lightbox + drawer** (focus trap, Esc to close, return focus)
- **`prefers-reduced-motion`** respected for scroll-reveal/animations
- **Forms (contact, admin login)** with proper labels and visible focus states
- **`tel:` / `wa.me` / map links** work natively on mobile (they do — just don't intercept with JS)
- **Readable type sizes** on small screens; avoid tiny elegant fonts that fail on mobile
- **Lazy-load below-the-fold images**, eager-load LCP hero — protects CWV on mobile networks

## Feature Dependencies

```
[WhatsApp deep links] (foundation conversion layer)
    └──per-service prefilled message──> [Service cards]
                                            └──requires──> [Services data model (DB)]
                                                               └──enables──> [Admin: Services & prices editor]
                                                               └──leaves seam for──> [Future booking module]

[Gallery (DB-backed)]
    └──requires──> [Image upload + optimization on Hostinger]
    └──enables──> [Admin: Gallery manager]
    └──enhances──> [Before/after pairs] (optional model extension)

[LocalBusiness/BeautySalon schema] ──requires──> [Address, hours, geo, phone, Instagram] (single source of truth)
                                   ──enhances──> [Local SEO / Google local pack]

[Admin (any)] ──requires──> [Auth/login + MySQL on Hostinger]  (shared by both editors; reusable for future agenda)

[Core Web Vitals] ──conflicts with──> [Heavy IG embed widget] / [third-party chat widget]
[Mobile-first + a11y] ──enhances──> [Conversion] and [SEO] simultaneously
```

### Dependency Notes

- **Service cards require a services data model:** dynamic content (PROJECT) means a `services` table is the backbone for cards, per-service WhatsApp messages, the admin editor, AND the future booking seam. Get this model right early.
- **Admin editors share one auth + DB layer:** build login/persistence once; Services editor and Gallery manager both sit on it; future agenda reuses it.
- **Gallery manager depends on image handling:** upload + server-side resize/optimize on Hostinger is the riskiest admin piece (storage path, formats, CWV). Single images first; design the record to optionally hold a paired before/after.
- **Schema depends on one canonical NAP source:** address/hours/phone should live in one place feeding the contact section, footer, AND JSON-LD to avoid drift.
- **Heavy widgets conflict with performance goals:** IG-embed and live-chat widgets directly oppose the Core Web Vitals requirement; resolve in favor of CWV.

## MVP Definition

### Launch With (v1)

- [ ] All current sections rebuilt in Nuxt (hero, destaques, O Estúdio, serviços/técnicas, galeria+lightbox, depoimentos, contato+mapa, footer) — parity baseline
- [ ] WhatsApp CTAs everywhere, **with per-service prefilled pt-BR messages** + floating button — the core conversion engine
- [ ] Click-to-call + click-to-map + opening hours displayed
- [ ] Service cards from DB: name, technique explanation, duration, optional "a partir de" price
- [ ] DB-backed gallery (single images) with accessible lightbox + alt text
- [ ] Hardcoded testimonials + real About/photo + hygiene/trust copy block
- [ ] LocalBusiness/BeautySalon JSON-LD, meta/OG, sitemap, clean URLs
- [ ] Mobile-first responsive + light/dark theme + Core Web Vitals optimization
- [ ] Admin login → Services & prices editor + Gallery manager (upload/remove)
- [ ] FAQ/aftercare section (hardcoded) — cheap conversion + SEO win
- [ ] Services + gallery data model shaped to leave the booking seam open

### Add After Validation (v1.x)

- [ ] Before/after paired gallery entries — trigger: Daniela has paired photos and wants them
- [ ] Curated lightweight Instagram grid — trigger: IG link CTR is low / want fresher proof on-page
- [ ] Certifications/training strip — trigger: credentials available to display
- [ ] Admin-editable FAQ/testimonials — trigger: she asks to change them often
- [ ] Maintenance/fill pricing field — trigger: clients keep asking fill prices

### Future Consideration (v2+)

- [ ] Online booking module (calendar, slots, confirmations, reminders) — defer per PROJECT; build on the v1 seam
- [ ] Admin agenda / appointment management — comes with booking
- [ ] Deposits/cancellation handling — only with booking + a payment decision
- [ ] Lightweight privacy-friendly analytics — when there's a question the data must answer

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Per-service prefilled WhatsApp CTAs + floating button | HIGH | LOW | P1 |
| Click-to-call / click-to-map / hours | HIGH | LOW | P1 |
| Service cards from DB (technique, duration, optional price) | HIGH | MEDIUM | P1 |
| DB-backed gallery + accessible lightbox | HIGH | MEDIUM | P1 |
| Trust block (hygiene) + About/photo + testimonials | HIGH | LOW | P1 |
| LocalBusiness/BeautySalon schema + meta/OG/sitemap | HIGH | MEDIUM | P1 |
| Mobile-first + CWV performance + a11y basics | HIGH | MEDIUM | P1 |
| Admin: Services & prices editor | HIGH | MEDIUM | P1 |
| Admin: Gallery manager (upload/remove) | HIGH | MEDIUM-HIGH | P1 |
| FAQ / aftercare section | MEDIUM | LOW | P2 |
| Optional "a partir de" pricing display | MEDIUM | LOW | P2 |
| Before/after paired gallery | HIGH | MEDIUM | P2 |
| Curated Instagram grid | MEDIUM | MEDIUM | P2 |
| Certifications strip | MEDIUM | LOW | P2 |
| Booking module + agenda | HIGH | HIGH | P3 |
| Heavy IG/chat widgets, payments, i18n, accounts, blog | LOW | HIGH | Avoid |

## Competitor Feature Analysis

| Feature | Typical solo IG-only artist | Chain studio (e.g. Amazing/Lash Lounge style) | Our Approach |
|---------|------------|--------------|--------------|
| Booking | DM on Instagram | Full online booking + accounts | WhatsApp deep links now; seam for later |
| Portfolio | IG feed only | Curated before/after galleries | Own DB gallery; before/after in v1.x |
| Pricing | "DM for price" | Published price ranges | Optional "a partir de" per service, admin-controlled |
| Trust | Followers count | Certifications, hygiene, reviews | Hygiene/trust copy + testimonials + real About in v1 |
| Local SEO | Weak (IG only) | Strong (schema, GBP, location pages) | BeautySalon schema + GBP alignment + fast site |
| Content updates | Manual / none | Marketing team | Self-serve admin for services + gallery |

## Sources

- Salon/lash booking software roundups (feature expectations for booking modules, WhatsApp reminders, deposits): [Appointo](https://www.appointo.me/blog/best-appointment-booking-apps-for-lashes-studios), [Setmore lashes/brows](https://www.setmore.com/industries/lashes-eyebrows), [gohappybeauty](https://gohappybeauty.com/best-online-booking-system-for-salons/), [SimplyBook.me](https://simplybook.me/en/scheduling-system-for-hair-and-beauty-services) — MEDIUM confidence (vendor-marketing, cross-checked)
- LocalBusiness/BeautySalon structured data + local SEO impact: [Google Search Central — Local Business structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business) (HIGH), [schema.org/BeautySalon](https://schema.org/BeautySalon) (HIGH), [BrightLocal schema templates](https://www.brightlocal.com/learn/local-seo-schema-templates/) (MEDIUM)
- Before/after galleries, pricing display norms, hygiene/certification trust signals: [The Lash Professional](https://thelashprofessional.com/blogs/marketing/best-eyelash-extensions-before-and-after-pics), [Revolution Lash Studio — choosing a studio](https://www.revolutionlashstudio.com/blog/2025/how-to-choose-the-right-lash-studio-for-perfect-extensions.html) (MEDIUM, corroborated)
- Project context: `.planning/PROJECT.md` (HIGH — authoritative for scope/constraints)

---
*Feature research for: solo beauty/lash studio marketing site (pt-BR, Betim/MG)*
*Researched: 2026-06-23*
