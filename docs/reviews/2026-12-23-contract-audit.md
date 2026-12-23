# Contract audit: Card, CardListing and CardBuilder, and the checklist run on all five contracts

**Date:** 2026-12-23. **Issue:** #471. **Checklist:** `docs/conventions/contract-review.md`.

The five rollout contracts from #432 were checked against their code, their call sites (`pnpm ds:usage <Name>`) and, for Card, the Sanity content that feeds it. Card had a finding on every checklist row except row 2. The finding that affects the most components is row 2: `apps/web` has no `typecheck` script, so `tsc:` rows protect no production caller. Fixes are filed as #472, #473 and #474; this branch corrects only where a contract misstated the code.

## Card and its related components

| Component | Where | Renders DS Card? | Job |
|---|---|---|---|
| Card | `packages/design-system/src/components/Card/` | is it | The primitive |
| web Card | `apps/web/src/design-system/index` | re-export | `export { Card } from '@sugartown/design-system'`; the old adapter folder `components/card/` no longer exists |
| ContentCard | `apps/web/src/components/ContentCard.jsx` | yes, `ContentCard.jsx:202` | Maps a Sanity content item to Card props, for archives, lists and the site graph |
| CardBuilderSection | `apps/web/src/components/CardBuilderSection.jsx` | yes, `:261` | Editor-built card grids; passes `default` or `listing` |
| MetadataCard | `apps/web/src/components/MetadataCard.jsx` | no, own CSS module | Detail-page metadata surface; the same job as Card's `metadata` variant, which no production code uses |

Production call sites (`pnpm ds:usage Card`, excluding stories and `apps/contentful-poc`): 2, `ContentCard.jsx` and `CardBuilderSection.jsx`. Variants passed in production: `default` and `listing` only.

`pnpm ds:usage` lists attributes only. `CardBuilderSection.jsx` also passes `children` (the card body, Portable Text), which the count misses; checklist row 3 now says so.

## CardListing and CardBuilder

| Entry | File | Finding |
|---|---|---|
| Components/CardListing | `packages/design-system/src/components/Card/Card.listing.stories.tsx` | A second Components entry for one variant of Card (`variant="listing"`). It has no Default first and no Guidelines or Contract story (both allowlisted in `scripts/story-structure-allowlist.json`). Its stories pass `project`, which no production caller passes, and none of what the production listing caller `ContentCard.jsx` passes: `status`, `evolution`, `tools`, `tags`, `density`, `showFolio`. (#472) |
| Patterns/CardBuilder | `apps/web/src/components/CardBuilderSection.stories.tsx`, `CardBuilderSection.jsx` | Renders Card with `default` (grid) or `listing` (list). Rebuilds labelled Tools and Tags chip groups inside `footerChildren` (`CardBuilderSection.jsx:196-226`, own CSS classes) although Card already draws them from `tools`, `tags`, `toolsLabel`, `tagsLabel` (`Card.tsx:336-372`); the difference is placement, footer against body. Passes the body as `children`. The Studio field `cardBuilderItem.categoryPosition` is never passed. Overlay and hotspot use `thumbnailClassName` and `thumbnailStyle`, as intended. (#472) |

## Checklist run

| # | Card | Chip | Button | IconButton | SegmentedControl |
|---|---|---|---|---|---|
| 1 Claims match code | **2 false claims, corrected here.** `categoryPosition` "has no effect": `Card.tsx:285,294` honour `'after'`. `status` and `evolution` "both render": `Card.tsx:266` renders `evolution` only | pass | pass | pass | pass |
| 2 `tsc:` rows reach callers | no `tsc:` rows | **4 rows, 0 production callers checked** (#473) | no `tsc:` rows | **1 row, 0 production callers checked** (#473) | no `tsc:` rows |
| 3 Unused variants and props | **`metadata`, `accent`, `elevated`; 8 props** (`children` is used, by CardBuilderSection) (#472) | pass | pass | pass | pass |
| 4 `@deprecated` named | **`aiTool` missing, added here** | none | none | none | none |
| 5 Aliases behave alike | **`elevated` drops the hero image that `default` shows**, `Card.tsx:433`; corrected here, fix in #472 | n/a | n/a | n/a | n/a |
| 6 Props ignored per variant | `thumbnailUrl`, already listed | already listed (`dotStyle`, `tone`) | already listed | already listed | already listed |
| 7 Props named for content | **`nextStep`, `aiTool`, `kpiLink`, `project`** (#472) | pass | pass | pass | pass |
| 8 Ways around the API | `children`, `footerChildren`, `thumbnailClassName`, `thumbnailStyle`, `className`: in Props, now named in the contract. **CardBuilder rebuilds Tools and Tags in `footerChildren`** (#472) | `className`, declared | **`...rest` forwards `style`, `onClickCapture`, `target`, undeclared** (#474) | `...props` forwards `title`, undeclared; HTML attribute, not filed | pass |
| 9 Studio fields reach the prop | **`cardBuilderItem.categoryPosition` reaches nothing**; `archivePage` reaches Card; no content sets `'after'` (GROQ, 2026-12-23) (#472) | n/a | n/a | n/a | n/a |
| 10 Sources current | **`Card/README.md` stale** on the web adapter, the variant union and MetadataCard (#472) | pass | pass | pass | pass |
| 11 Same job elsewhere | **MetadataCard vs the `metadata` variant**; named in Not for here, owner decided in #472 | pass | pass | uses Chip and IconButton, intended | uses Chip and IconButton, intended |
| 12 Stories show production use | **Two entries: Components/Card and Components/CardListing**; CardListing stories pass `project`, which production never passes (#472) | one entry; story props not compared with production | one entry; story props not compared | one entry, plus `Patterns/IconButtonAudit`; story props not compared | one entry, under Patterns; story props not compared |

Also found: `GlossaryTermDetailPage.stories.jsx:122` passes a `status` prop Chip does not have, dropped silently (evidence in #473).

## Commands

```bash
pnpm ds:usage Card        # and Chip, Button, IconButton, SegmentedControl
grep -n "@deprecated\|variant ===\|\.\.\.rest\|\.\.\.props" packages/design-system/src/components/*/*.tsx
grep -n typecheck apps/web/package.json packages/design-system/package.json
git ls-files apps/web/src | grep -cE '\.(js|jsx)$'     # 165
grep -rn categoryPosition apps/studio/schemas apps/web/src/lib/queries.js
grep -rhoE "title: '(Components|Patterns)/[A-Za-z]+'" --include='*.stories.*' apps packages
```

GROQ, production dataset, raw perspective: `*[defined(sections) && "cardBuilderSection" in sections[]._type]{_id, "cp": sections[_type=="cardBuilderSection"].cards[].categoryPosition}` returned only nulls; `*[categoryPosition=="after" || cardOptions.categoryPosition=="after"]` returned none.
