---
**Epic:** SUG-182 — docs/architecture — platform topology page documenting permanent parallel surfaces
**Issue:** [#59](https://github.com/bex-sugartown/sugartown/issues/59) (ST-59; GitHub is the tracker, the Linear link below is historical)
**Linear Issue:** [SUG-182](https://linear.app/sugartown/issue/SUG-182/docsarchitecture-platform-topology-page-documenting-permanent-parallel)
**Status:** Done (2026-12-29)
**Collaboration:** 1h 28m active across 1 day, 2026-12-29 · 27 messages from Bex · measured 2026-12-29 by `pnpm collab:time 59` (one session, shared with the rest of the queue)
**Priority:** ⚪ Later
**Merge strategy:** (b) Single close-out — one long-lived branch, one mini-release at the end
---

# SUG-182 — docs/architecture — platform topology page documenting permanent parallel surfaces

Create `docs/architecture/platform-topology.md` as the single-document reference for the monorepo's permanent parallel surface architecture: `sugartown.io` (Sanity/Vite/Netlify) and `shop.sugartown.io` (Contentful+Shopify/Next.js/Vercel) sharing `packages/design-system`.

## Background

The monorepo now operates two permanent parallel surfaces and a shared design system package. The decisions that govern this topology are scattered: shipped epics (SUG-127, SUG-128), PRD (`platform-evolution-prd.md`), monorepo brief (`PROJ-005-monorepo-prd.md`), and `CLAUDE.md`. There is no single document a new contributor or a future Claude Code session can read to understand the full picture without archaeology.

This is also the prerequisite for a planned content cluster: the `docs/architecture` page is referenced by the node `poc-platform-agnostic-by-design` (in Sanity) and by SUG-130 (the "Platform selection risk" article). Both content pieces need the architecture page to exist before they can reference it.

## Objective

After this epic, `docs/architecture/platform-topology.md` exists and is self-contained. A new contributor can read it without opening any other file and understand: what surfaces exist, who owns what data, where coupling is allowed, how the DS propagates, and why the hybrid hosting is intentional and not a migration in progress.

This document is a reference, not a replacement for the PRD. It synthesises the decisions from the PRD and shipped epics into a stable, readable reference.

## Scope

- [x] Create `docs/architecture/platform-topology.md` covering: surface map (4 subdomains, stack, host per surface), data authority table (content type → owning CMS), adapter seam contract (where CMS coupling lives, what `packages/design-system` may not import), hosting topology rationale, DS consumption pattern (`workspace:*`, `"use client"` boundary, theme file convention), explicit statement that `sugartown.io` is not being replaced — layer: documentation
- [x] Create `docs/architecture/` directory if it does not exist — layer: repo structure
- [x] Verify the document passes anti-slop checks: no em dashes, no AI vocabulary, no adjective triads — layer: copy QA

## Acceptance criteria

- [x] `docs/architecture/platform-topology.md` exists and is self-contained (readable without opening other docs)
- [x] Surface map covers all four subdomains with stack + hosting per surface
- [x] Data authority table names every content type and its owning CMS — hard rule that `apps/shop` does not query Sanity is explicit
- [x] Adapter seam contract is named: CMS coupling in `apps/<name>/src/lib/`, `packages/design-system` has zero CMS imports
- [x] Anti-slop check passes: no em dashes, no AI vocabulary, no adjective triads

## Human QA Walkthrough — example local pages

Not applicable — this epic produces a documentation file only. No shared CSS, token, or component changes.

## Technical notes

**Content cluster sequencing (from PRD Addendum):** Architecture page should exist before the node `poc-platform-agnostic-by-design` is published in Sanity, and before SUG-130 (the "Platform selection risk" article) is written. This doc is the technical foundation both pieces reference. No hard dependency enforces this ordering — it is a content sequencing recommendation.

**Anti-slop rules (CLAUDE.md):** No em dashes (`—`). No filler transitions ("That said", "With that in mind"). No AI vocabulary ("leverage", "utilize", "facilitate"). No empty adjective triads. Write in declarative sentences about the actual system.

**Source materials:** Synthesise from `docs/briefs/platform-evolution-prd.md`, `docs/briefs/PROJ-005-monorepo-prd.md`, `docs/briefs/SUG-127-architecture-decisions.md`, and `docs/shipped/zArchive/2026/SUG-127-contentful-vercel-poc-platform-vendor-evaluation.md`. Do not invent decisions — cite which doc each claim comes from.

**Model & Mode [REQUIRED]:** `/model sonnet` — documentation synthesis with no code changes.

## Non-Goals

- No code changes — documentation only
- Not a replacement for `docs/briefs/platform-evolution-prd.md` — this is a stable reference, the PRD is the decision record
- No `docs/architecture` web route in `apps/web` or `apps/shop` — the location question is an open decision in the PRD; this epic creates the markdown file in the monorepo `docs/` tree only

## Related

- **Linear:** [SUG-182](https://linear.app/sugartown/issue/SUG-182/docsarchitecture-platform-topology-page-documenting-permanent-parallel)
- **PRD:** `docs/briefs/platform-evolution-prd.md`
- **Monorepo PRD:** `docs/briefs/PROJ-005-monorepo-prd.md`
- **SUG-127 shipped:** `docs/shipped/zArchive/2026/SUG-127-contentful-vercel-poc-platform-vendor-evaluation.md`
- **Epic template:** `docs/epic-template.md`

---

## Close-out review

Code review: N/A, documentation only. The page was checked fact by fact against the code and the live domains on 2026-12-29 instead.

### Acceptance criteria

| Criterion | Evidence |
|---|---|
| Page exists and stands alone | `docs/architecture/platform-topology.md` |
| Four subdomains with stack and host | Surface map; host read from each domain's `server` header (`curl -sI`). `shop.sugartown.io` does not resolve and is marked planned |
| Every content type and its owner, with "`apps/shop` does not query Sanity" | Sanity types from the generated `docs/briefs/data/ontology.json`; Contentful types from `apps/contentful-poc/src/lib/queries.ts` |
| Adapter seam named | §Where a CMS may touch code. Two rules are marked as convention because no lint rule covers them |
| Copy check | `grep -nE "—|leverage|utiliz|facilitat|delve"` returns nothing |

### What didn't work

The PRD could not be copied as it stood. Its hosting case still names query-parameter redirects, which were removed from `netlify.toml` on 2026-03-20, so the page gives the reasons that still hold.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| The live Contentful site is an old build without the shop theme | implementation | #597 |
| `boundary-rules.js` says the Contentful app is leaving the repo; no lint rule stops it querying Sanity | implementation | #45, added to scope item S6 |

### Friction line

none

---

## Post-ship checks

None. Documentation only; nothing deploys.
