# Taxonomy Listview Spec

**Epic:** SUG-123  
**Status:** Living document — updated as convergence pass ships  
**Scope:** Five taxonomy archive pages + five taxonomy detail pages (ten surfaces total)

This document is the registry-format spec for taxonomy page-level layout patterns. It covers page-level concerns (layout, CSS classes, token usage, DS component gaps). It does not replace `component-registry.md`, which covers DS primitives independently.

---

## Archive layer

Single component (`TaxonomyArchivePage.jsx`) serves all five archive URLs via `ARCHIVE_CONFIG`. Two layout patterns: `rows` (single-column, four types) and `flat-grid` (3-col alphabetical list with letter filter, tags only).

**Agreed layout spec (Phase 0 approved):**
- Container: `--st-width-detail` (760px) for single-col; `--st-width-detail-wide` (1080px) for multi-col
- Rows (categories, projects, tools, people): DS `List` with columns Items, Title, Latest (#397). Lead slot: absent (tools), 10px dot (categories, projects), avatar (people)
- Multi-col: 3-col for tags (short labels), 2-col for future glossary (longer labels + sublabels)
- Layout switch: driven by `ARCHIVE_CONFIG` type setting, not runtime term count

| Page | URL | Component | Layout | CSS module(s) | Key classes | DS components used | DS components applicable | Hardcoded values | Notes |
|------|-----|-----------|--------|---------------|-------------|-------------------|--------------------------|-----------------|-------|
| Categories | `/categories` | `TaxonomyArchivePage` | `rows`: DS `List`, lead: dot | `TaxonomyArchivePage.module.css` | `archivePage` | `List` | None | None | `lede` subtitle via `ARCHIVE_CONFIG`; dot colour from `colorHex` |
| Projects | `/projects` | `TaxonomyArchivePage` | `rows`: DS `List`, lead: dot | `TaxonomyArchivePage.module.css` | `archivePage` | `List` | None | None | Same rows as categories |
| Tools | `/tools` | `TaxonomyArchivePage` | `rows`: DS `List`, lead: none | `TaxonomyArchivePage.module.css` | `archivePage` | `List` | None | None | Same rows as categories |
| People | `/people` | `TaxonomyArchivePage` | `rows`: DS `List`, lead: avatar | `TaxonomyArchivePage.module.css` | `archivePage` | `List`, `Avatar` | None | None | With one published person, `/people` goes to that profile |
| Tags | `/tags` | `TaxonomyArchivePage` | `flat-grid` — 3-col alphabetical flat list split by count, alpha letter-filter strip (no bucket headers) | `TaxonomyArchivePage.module.css` | `alphaStrip`, `alphaBtn`, `alphaBtnActive`, `alphaBtnSelected`, `alphaBtnDisabled`, `taxGrid`, `taxGridSingle`, `taxBucketList`, `taxRow`, `taxRowInner`, `taxRowName`, `taxRowSub`, `taxRowCount` | None | `Grid` (evaluated — does not fit; see notes), `Chip` (count) | None | Alpha strip is React state filter (not anchor nav). Filtered state collapses to `taxGridSingle` (1-col). `min-width: 0` on `taxBucketList` is required for equal 1fr columns. Dead CSS: `taxBucket`, `taxLetter`, `taxLetterGlyph`, `taxLetterRule` (retained for reference) |

### Phase 2 DS component evaluation — archive

**`Grid` for `taxGrid` flat-column layout:** The current `taxGrid` uses `display: grid; grid-template-columns: repeat(3, 1fr)` — a fixed 3-column grid. The DS `Grid` component accepts a `columns` prop. These are mechanically compatible, but the flat grid needs `min-width: 0` on list children to avoid `nowrap` blowout, which DS `Grid` doesn't set on slot children. Decision: leave `taxGrid` as hand-authored CSS; document this as intentional.

**Letter-bucket headers removed:** The `taxLetter` + `taxLetterRule` pattern (letter glyph + hairline) was present in the prior bucket layout. Tags now uses a flat alphabetical list with alpha letter-filter strip instead. Dead CSS classes (`taxBucket`, `taxLetter`, `taxLetterGlyph`, `taxLetterRule`) are retained for reference but are no longer rendered.

**`Chip` for count badges:** Deferred to Phase 2 implementation decision. The DS `Chip` has visual weight suitable for tag chips but may be too heavy for inline list counts. Evaluate in context before replacing.

---

## Detail layer — two-tier architecture

**Approved architecture (Phase 0):**

- **Tier 1 — Collection index** (tags, categories, future glossary): `TaxonomyDetailPage.jsx`. Minimal template — back link + title + optional description/color accent + ContentCard grid. Container: `--st-width-detail`. No folio.
- **Tier 2 — Entity profile** (projects, tools, people): converging toward a shared `EntityDetailPage` shell. Slots: folio zone + identity zone + metadata zone + optional rich content zone + content sections. Container: `--st-width-detail-wide`.

| Page | URL | Component | Layout | CSS module(s) | Key classes | DS components used | Hardcoded values / inline bypasses | SEO | Notes |
|------|-----|-----------|--------|---------------|-------------|-------------------|------------------------------------|-----|-------|
| Categories detail | `/categories/:slug` | `TaxonomyDetailPage` | Back link + color bar + type label + h1 + description + ContentCard grid | `TaxonomyDetailPage.module.css`, `pages.module.css` | `taxonomyColorBar`, `taxonomyTypeLabel`, `taxonomyTitle`, `taxonomyDescription`, `contentSection`, `archiveGrid` | `ContentCard`, `Pagination` | `border-radius: 2px` on `.taxonomyColorBar` → **converged: `--st-radius-xs`**; no `font-family` on `.taxonomyTypeLabel` / `.taxonomyTitle` → **converged: mono / ui tokens** | **None (gap)** → **converged: `<SeoHead>` added** | Shared with tags |
| Tags detail | `/tags/:slug` | `TaxonomyDetailPage` | Same as categories, no color bar | `TaxonomyDetailPage.module.css`, `pages.module.css` | Same | `ContentCard`, `Pagination` | Same convergence | Same | No `colorHex` in tag schema |
| Projects detail | `/projects/:slug` | `ProjectDetailPage` | Accent bar + h1 + description + Ledger + 2-col content sections | `ProjectDetailPage.module.css`, `pages.module.css` | `projectPage`, `accentBar`, `projectName`, `projectDescription`, `contentSection` | `Grid`, `SectionLabel`, `ContentCard`, `Ledger`, `DraftBadge` | `font-size: clamp(1.75rem, 4vw, 2.5rem)` on `.projectName` (no token equivalent — left as-is); `margin-top: 2rem` on `.contentSection` (no matching spacing token — left as-is) | `<SeoHead>` + JSON-LD | `--project-accent` CSS custom prop set inline — acceptable (dynamic per-doc value) |
| Tools detail | `/tools/:slug` | `ToolDetailPage` | Folio (logo + identity) + URL + 2-col content sections | `pages.module.css` only | `entityFolio`, `entityThumbnail`, `entityThumbnailFallback`, `narrativeHeading`, `entityDescription`, `detailEyebrow`, `backLink`, `archiveEmpty` | `Grid`, `SectionLabel` | 3 inline styles → **converged: moved to CSS classes** | `<SeoHead>` + JSON-LD | Only detail page with no own CSS module |
| People detail | `/people/:slug` | `PersonProfilePage` | Folio (avatar + identity) + social links + bio + roles + expertise chips + 2-col content sections | `PersonProfilePage.module.css`, `pages.module.css` | `profilePage`, `profileFolio`, `folioIdentity`, `profileShortName`, `profileMeta`, `socialLinks`, `socialLink`, `profileBio`, `rolesSection`, `rolesHead`, `rolesList`, `expertiseSection`, `expertiseHead`, `expertiseChips`, `expertiseChip`, `contentSection` | `Grid`, `SectionLabel`, `ContentCard`, `PortableText` | `border-radius: 50%` on `.rolesList li::before` (4px bullet dot — left as-is, cosmetic); hardcoded `/categories/` path prefix → **converged: `getCanonicalPath()`** | `<SeoHead>` + JSON-LD | Hand-rolled LinkedIn SVG (Simple Icons v13 dropped SiLinkedin) |

### Phase 2b DS component evaluation — detail

**`Chip` for `expertiseChip` (PersonProfilePage):** The `.expertiseChip` class renders a mono-font label with pink-50 bg, maroon text, pink hover — visually close to DS `Chip`. Deferred: adopting `Chip` requires confirming it accepts a `tone` or `variant` covering this state. If adoption requires a new DS prop, that is a separate DS change. Left as bespoke class for now; tracked as a future DS extension candidate.

**`Grid` for `archiveGrid` (TaxonomyDetailPage):** The current `archiveGrid` in `pages.module.css` is a flex-wrap grid. DS `Grid` with `columns={2}` would be equivalent. Deferred to `EntityDetailPage` shell work — when TaxonomyDetailPage is refactored as Tier 1, this swap can happen in the same commit.

---

## Gaps remaining after convergence pass

| Gap | Location | Status |
|-----|----------|--------|
| `expertiseChip` → DS `Chip` | `PersonProfilePage.module.css` | Deferred — needs DS Chip `tone` prop extension |
| `margin-top: 2rem` on `.contentSection` | `ProjectDetailPage.module.css`, `PersonProfilePage.module.css` | Left as-is — no matching `--st-*` spacing token at 32px (closest is `--st-space-section-break-detail: 40px`) |
| `font-size: clamp(...)` on `.projectName` | `ProjectDetailPage.module.css` | Left as-is — no token equivalent for a fluid clamp; not caught by validators |
| `EntityDetailPage` shell | `ProjectDetailPage`, `ToolDetailPage`, `PersonProfilePage` | Tier 2 unification deferred to a future epic once `EntityDetailPage` API is designed |
| SEO on `TaxonomyDetailPage` for people/projects routes | `TaxonomyDetailPage.jsx` | Those routes now redirect to dedicated pages; Tier 1 SEO covers tags + categories |

---

## Related files

- `apps/web/src/pages/TaxonomyArchivePage.jsx` + `.module.css`
- `apps/web/src/pages/TaxonomyDetailPage.jsx` + `.module.css`
- `apps/web/src/pages/ProjectDetailPage.jsx` + `.module.css`
- `apps/web/src/pages/ToolDetailPage.jsx`
- `apps/web/src/pages/PersonProfilePage.jsx` + `.module.css`
- `apps/web/src/pages/pages.module.css`
- `docs/conventions/component-registry.md` — DS primitive registry (separate concern)
- `docs/shipped/zArchive/2026/SUG-123-taxonomy-listview-audit.md` — full epic with Storybook phase
