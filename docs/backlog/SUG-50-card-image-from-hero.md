# SUG-50 — Card Image from Hero Section

**Issue:** [#40](https://github.com/bex-sugartown/sugartown/issues/40) (ST-40; GitHub is the tracker, the Linear link below is historical)
**Linear Issue:** SUG-50

---

## Model & Mode [REQUIRED]

> Use the Opus plan-first workflow for this epic. Opus handles planning
> (Pre-Execution Gate → Files to Modify) in plan mode, then Sonnet handles
> execution (code changes, migration runs, acceptance tests) after you exit
> plan mode. (The `opusplan` preset was retired — set the split up manually.)
>
> **Session setup:**
> 1. `/model opus` — set once at session start
> 2. `Shift+Tab` until status bar reads "plan mode"
> 3. Paste this epic as the first prompt
> 4. Review Opus's plan against the gates below; push back until aligned
> 5. Exit plan mode (`Shift+Tab`), then `/model sonnet` takes over for execution
>
> **Override rule:** if Sonnet stalls during execution on something that's
> architectural rather than mechanical (e.g. an unexpected cross-workspace
> type error, a token cascade that isn't resolving), type `/model opus`
> for that single question, then `/model sonnet` to return. Note the
> override in the epic's post-mortem so we learn where Sonnet's ceiling is.
>
> **When to deviate from the plan-first workflow:**
> - Pure copy/content epics (no code): use `/model sonnet` — no planning depth needed
> - Pure architecture epics (Schema ERD, SSR strategy, monorepo boundary changes): use `/model opus` — execution benefits from sustained depth too

---

## Pre-Execution Completeness Gate

- [ ] **Interaction surface audit** — ContentCard is the primary consumer. CardBuilderSection excluded (supplies own images). SanityImage/urlFor used for hero asset resolution.
- [ ] **Use case coverage** — all 4 content doc types (node, article, caseStudy, page) need hero-derived thumbnails
- [ ] **Layout contract** — card thumbnail dimensions unchanged (480×270 default, 96×120 listing)
- [ ] **All prop value enumerations** — N/A (no enum fields)
- [ ] **Correct audit file paths** — verified
- [ ] **Dark / theme modifier treatment** — N/A (image source change, not visual change)
- [ ] **Studio schema changes scoped** — NO new schema changes. `cardImage` already hidden (SUG-48). This epic changes GROQ projections only.
- [ ] **Web adapter sync scoped** — N/A (no DS component changes)
- [ ] **Composition overlap audit** — ContentCard's thumbnail fallback chain (`cardImageUrl → imageOverride → heroImageUrl → null`) needs updating to remove `cardImageUrl` and derive from hero section.
- [ ] **Atomic Reuse Gate** — no new components. Extends existing GROQ projection logic.

---

## Context

SUG-48 hid the `cardImage` field on all content doc types (node, article, caseStudy, page). Card thumbnails need a new source. The hero section image (first `heroSection` in the `sections[]` array) is the natural replacement — it already exists on most content, is editable via the section builder, and supports hotspot cropping.

CardBuilderSection cards are excluded — they supply their own images via `card.image`.

## Objective

Auto-derive card thumbnails from the first hero section image in the `sections[]` array. Update GROQ archive queries to project `heroImageUrl` from `sections[0]` hero asset. Update ContentCard's fallback chain to use the new source. No schema changes — this is a query + rendering change only.

---

## Doc Type Coverage Audit

| Doc Type | In scope? | Reason if excluded |
|----------|-----------|-------------------|
| `node` | ☑ Yes | Has sections[] with heroSection |
| `article` | ☑ Yes | Has sections[] with heroSection |
| `caseStudy` | ☑ Yes | Has sections[] with heroSection |
| `page` | ☑ Yes | Has sections[] with heroSection |
| `archivePage` | ☐ No | Archive pages don't appear as cards |

---

## Scope

- [ ] GROQ archive query updates — project `heroImageUrl` from first heroSection in sections[]
- [ ] ContentCard fallback chain update — remove `cardImageUrl`, use `heroImageUrl` as primary
- [ ] Verify null handling — cards without hero sections render without thumbnail (existing behaviour)

---

## Query Layer Checklist

- [ ] `allNodesQuery` — replace `cardImageUrl` projection with hero section image derivation
- [ ] `allArticlesQuery` — same
- [ ] `allCaseStudiesQuery` — same
- [ ] `pageBySlugQuery` — N/A (pages don't appear in archive card grids)
- [ ] Slug queries — N/A (detail pages, not card rendering)

GROQ projection pattern:
```groq
"heroImageUrl": sections[_type == "heroSection"][0].backgroundImage.asset->url,
"heroImageAlt": sections[_type == "heroSection"][0].backgroundImage.alt,
```

---

## AI label hand-off (from ST-179, 2026-10-30)

When a card thumbnail is derived from a hero image, it must carry that hero's `aiGenerated`, `aiTool` and `provenance` (stamped copies) too, or a flagged hero stays unflagged on its card and the card serves the Sanity URL, which strips embedded metadata. Concretely: project `backgroundImage.aiGenerated`, `aiTool` and `${AI_PROVENANCE_PROJECTION}` (see `apps/web/src/lib/queries.js`) into the card projection, pass them through `ContentCard` as `thumbnailAiGenerated`, and pick the URL with `stampedCopies` and `imageUrlFor` from `apps/web/src/lib/provenance.js`. The DS `Card` already renders the label. Found while auditing ST-179: no query projects `heroImageUrl` today, so this fallback branch in `ContentCard.jsx` never runs.

## Non-Goals

- No schema changes (cardImage already hidden by SUG-48)
- No changes to CardBuilderSection (supplies own images)
- No changes to detail page hero rendering
- No migration script needed (hero images already exist in sections[])

---

## Technical Constraints

**GROQ:** The projection uses array filtering (`sections[_type == "heroSection"][0]`) to find the first hero section. If no hero section exists, the projection returns null — ContentCard's existing null guard handles this.

**Hotspot:** Hero section images support hotspot via `backgroundImage.hotspot`. The card thumbnail may need to pass hotspot data for `object-position` CSS. Verify whether ContentCard currently handles hotspot — if not, note as a follow-up.

---

## Files to Modify

- `apps/web/src/lib/queries.js` — update archive query projections
- `apps/web/src/components/ContentCard.jsx` — update fallback chain

---

## Acceptance Criteria

- [ ] Archive pages show hero-derived thumbnails on cards (where hero section exists)
- [ ] Cards without hero sections render without thumbnail (no broken image)
- [ ] CardBuilderSection cards unchanged (still use their own images)
- [ ] No visual regression on existing cards that had `cardImage` populated (hero image replaces it)

---

*Created 2026-04-08. Depends on SUG-48 (cardImage hidden).*
