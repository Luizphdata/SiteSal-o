---
phase: 1
slug: foundation-hostinger-confirmation
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-06-23
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Nuxt DevTools (visual) + manual curl/browser smoke tests (Phase 1 is infrastructure; automated test framework lands in Phase 2+) |
| **Config file** | none — no automated test framework installed this phase |
| **Quick run command** | `npm run dev` (inside `nuxt-app/`) |
| **Full suite command** | n/a this phase |
| **Estimated runtime** | ~10–20s for dev server boot |

---

## Sampling Rate

- **After every task commit:** `npm run dev` boots without error (or `npx nuxi typecheck` where applicable)
- **After every plan wave:** dev server boots, target routes respond
- **Before `/gsd-verify-work`:** dev server boots clean; DB pool smoke-test logs success
- **Max feedback latency:** ~20 seconds (dev boot)

---

## Per-Task Verification Map

| Success Criterion | Behavior | Test Type | Automated Command | File Exists | Status |
|-------------------|----------|-----------|-------------------|-------------|--------|
| SC-1 | Hostinger details recorded in checklist doc | Manual | Human review of `HOSTINGER-CHECKLIST.md` | ❌ W0 (created this phase) | ⬜ pending |
| SC-2 | Local dev MySQL pool connects + `SELECT 1` | Smoke | `npm run dev` → log shows `[db] MySQL pool connected` | ❌ W0 | ⬜ pending |
| SC-3 | nuxt.config.ts declares modules + routeRules | Code review | `cat nuxt-app/nuxt.config.ts` matches spec | ❌ W0 | ⬜ pending |
| SC-4 | Directory structure exists + app boots | Smoke | `npm run dev` boots; no console errors | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- No automated test framework needed for Phase 1 (infrastructure only). `nyquist_compliant: true` and `wave_0_complete: true` set by Plan 02 output — Phase 1 is infrastructure-only and smoke-test verified (dev boot + DB pool SELECT 1 log). No Wave 0 automated tests by design.
- Phase 2 introduces the first `server/` API routes where integration tests become relevant.

*No test files to create in Phase 1 — verification is smoke (dev boot + DB pool log) + manual checklist review.*

---

## Manual-Only Verifications

| Behavior | Criterion | Why Manual | Test Instructions |
|----------|-----------|------------|-------------------|
| Hostinger plan/Node/MySQL limits confirmed | SC-1 | Requires logging into hPanel — cannot be auto-verified | User fills `HOSTINGER-CHECKLIST.md` with plan name, Node version, MySQL db/user/host/password, max_user_connections |
| Brand theme renders (gold + Playfair/Outfit) | SC-3 | Visual confirmation | Open `npm run dev`, confirm gold primary + fonts load in DevTools |

---

## Validation Sign-Off

- [ ] All success criteria have a smoke verify or manual instruction
- [ ] Sampling continuity: dev boot runs after each task
- [ ] Wave 0 covers infrastructure setup (no test stubs needed)
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
