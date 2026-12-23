# Card family audit: every spinoff, and how much of each is used on the site

**Date:** 2026-12-23. **Issue:** #471. **Follows:** `docs/reviews/2026-12-23-contract-audit.md`, which audited Card's contract alone.

Card has two production callers and renders 19 editor-built cards (14 outside the test page `ds-section-showcase`) plus every archive listing, yet it carries 31 props, 9 of which no production code passes. Around it sit seven related components and one dead Studio type. The direction set by Bex on 2026-12-23: **Card is the basic frame, with slots (media, header, main, footer) that other data and components fill. MetadataCard is the one spinoff that stays its own component, renamed away from "card" to a name that says it is a way to express data. Every other spinoff is an implementation-specific pattern: the same frame with different things slotted in (chips, citations, stats).**

## How the counts were taken

| Count | Command or query |
|---|---|
| Production call sites and the props each passes | `pnpm ds:usage <Name>`, excluding `*.stories.*`, `*.typetest.*`, `*Docs.jsx`, `pages/dev/`, `apps/contentful-poc` and `zArchive/`. `ds:usage` lists attributes only; `children` was read from the call sites |
| Content that uses a feature | GROQ on the production dataset, published perspective, 2026-12-23 (queries at the end) |

"Sites" below means production render sites in code. One site can render many cards: `ContentCard` at `ArchivePage.jsx:505` renders every archive item.

## The family

| Component | Layer | Renders Card? | Production sites | On the site (published content) | Job today | Role under the new direction | Roll-up (adopted into #472 by Bex, 2026-12-23) |
|---|---|---|---|---|---|---|---|
| Card | DS, `packages/design-system/src/components/Card/` | is it | 2: `ContentCard.jsx`, `CardBuilderSection.jsx` | every archive item and 19 builder cards | Frame plus 31 props of content | **The frame**, with slots | **Keep.** The only DS component in the family |
| CardListing | Storybook entry only, `Card.listing.stories.tsx` | yes, `variant="listing"` | 0 (stories) | n/a | Shows the listing layout | Not a component. A story of Card's listing layout, or of the pattern that uses it | **Retire the sidebar entry.** Move its cases into the Card story as the `listing` layout, and into ContentCard's story as the list display |
| ContentCard | app, `apps/web/src/components/ContentCard.jsx` | yes | 4 in `ArchivePage.jsx`, `SiteGraphPage.jsx` | 7 archive pages (including 19 articles, 53 nodes, 8 case studies, 25 release notes) and the site graph | Maps a Sanity content item to Card: status, chips, date, hero | **Pattern**: content-item card | **Canonical card pattern.** Every card on the site renders through it. It takes a normalised card model, filled by one adapter per source: a Sanity document today, a builder item next |
| CardBuilderSection, with its inner BuilderCard | app, `apps/web/src/components/CardBuilderSection.jsx` | `grid` and `list` render Card; `tile` renders StatCard | 1 in `PageSections.jsx` | 6 sections, 22 cards, on 4 pages (`platform`, `home`, `services`, and the test page `ds-section-showcase` with 5 of them) | Editor-built cards: Portable Text body, citations, image overlay, chips in the footer | **Pattern**: editorial card (grid, list) plus a stat grid (tile) | **Deprecate BuilderCard, roll into ContentCard.** CardBuilderSection stays as the section (heading, grid or list), with a builder-item adapter. Body, citations and overlay become slot content, not new ContentCard props. The `tile` layout goes to the stat component (#476). The Studio schema `cardBuilderItem` is unchanged |
| MetadataCard | app, `apps/web/src/components/MetadataCard.jsx` | no, own CSS module | 5, one per detail page type | 112 detail pages (19 articles, 8 case studies, 53 nodes, 7 projects, 25 release notes) | Label and value rows for a document's metadata | **Its own component, renamed `Ledger`**, built on `DescriptionList` (#477) | **Keep, renamed.** Leaves the card family |
| StatCard | app, `apps/web/src/components/StatCard.jsx` | no | 29 in 7 files | 11 stat sections with 40 stats, 1 builder tile section with 3, and the platform pages | A number with a label | **Pattern**, but it duplicates Tile and the DS `Metric`; consolidation is #476 | **Stat family, not card family. Roll into `StatTile`** (Bex, 2026-12-23; #476), with the builder `tile` layout |
| Tile | web DS, `apps/web/src/design-system/components/tile/Tile.jsx` | no | 8 in `TrustReportSection.jsx`, `DesignSystemPage.jsx` | trust report and the design-system page | A number or title with a label, a bar and a legend | Duplicate of StatCard; its import says "pending Meter migration" | **Rename to `StatTile`, move to `packages/design-system` as a primitive**; Chip and Meter go in slots (#476). StatCard rolls into it |
| editorialCard | Studio object, `apps/studio/schemas/objects/editorialCard.ts` | no renderer in `apps/web` | 0 | `homepage` documents using it: 0 | Superseded by `cardBuilderItem` (its own doc comment says so) | **Remove** the schema type | **Delete** |

**After the roll-up:** one frame (Card), one card pattern (ContentCard), one stat component (#476), and Ledger. That is four components where there are eight today. The chip duplication goes away too: BuilderCard currently rebuilds the Tools and Tags chips in the footer, and ContentCard already draws them.

**What the roll-up risks:** ContentCard gaining a prop for every builder feature, so that it ends up as the 31-prop Card again one layer up. Keep the builder features as slot content passed through the adapter.

Not in the family but doing the same jobs: DS `Metric` (0 production sites) and DS `Meter` (0) overlap StatCard and Tile; DS `DescriptionList` (1 site) does MetadataCard's job of label and value rows.

## Card's anatomy, and who fills each slot today

| Slot | What Card draws there today | Filled in production by |
|---|---|---|
| Media | Hero thumbnail (`default`), side rail (`listing`), `thumbnailLabel`, overlay via `thumbnailClassName` and `thumbnailStyle` | ContentCard (hero image, off on both archives that set `cardOptions`), BuilderCard (6 of 22 cards, all with an overlay) |
| Folio | Strip above the header: eyebrow and status badge (`showFolio`) | ContentCard (on by default) |
| Header | Eyebrow, category link, status or evolution badge, title (the whole-card link) | ContentCard (all), BuilderCard (eyebrow 22 of 22, link 10 of 22) |
| Main | Excerpt, project line, metadata grid, Tools and Tags chip groups, `children` | ContentCard (excerpt, chips), BuilderCard (Portable Text body as `children`, 22 of 22; subtitle as excerpt, 2 of 22) |
| Footer | Date, next step, AI tool, KPI link, category in folio mode, `footerChildren` | ContentCard (date), BuilderCard (Tools and Tags chips rebuilt here, citations 5 of 22) |

## Card props: how many are used on the site

| Prop | Slot | Sites passing it (of 2) | Content using it | Belongs to |
|---|---|---|---|---|
| `title` | header | 2 | every card | frame |
| `href` | header | 2 | builder: 10 of 22 cards | frame |
| `eyebrow` | header | 2 | builder: 22 of 22 | frame |
| `variant` | layout | 2 | `default` and `listing` only; `elevated`, `metadata`, `accent`: 0 | frame (`default`, `listing`) |
| `thumbnailUrl`, `thumbnailAlt` | media | 2 | builder: 6 of 22; archives: `showHeroImage: false` on both that set it | frame |
| `excerpt` | main | 2 | builder: 2 of 22 | frame |
| `children` | main | 1 (BuilderCard) | builder: 22 of 22 | frame slot |
| `footerChildren` | footer | 1 (BuilderCard) | builder: chips 15 of 22, citations 5 of 22 | frame slot |
| `thumbnailLabel` | media | 1 | AI image label | frame |
| `thumbnailClassName`, `thumbnailStyle` | media | 1 | builder overlays: 6 of 22 | frame slot |
| `density` | layout | 1 | archives: `compact: false` on both that set it | frame |
| `showFolio` | folio | 1 | ContentCard default `true` | frame slot |
| `category` | header | 1 | archive items | pattern (ContentCard) |
| `categoryPosition` | header | 1 | `'after'`: 0 | remove |
| `status` | header | 1 | archive items | pattern (ContentCard) |
| `evolution` | header | 1 | nodes | pattern (ContentCard) |
| `tags`, `tools` | main | 1 (ContentCard) | archive items; BuilderCard rebuilds both in the footer instead | pattern |
| `date`, `dateLabel` | footer | 1 | archive items | pattern (ContentCard) |
| `toolsLabel`, `tagsLabel` | main | 0 | n/a | remove, or pattern |
| `project` | main | 0 | n/a | remove |
| `metadata` | main | 0 | n/a | remove (MetadataCard's job) |
| `nextStep` | footer | 0 | n/a | remove |
| `aiTool` | footer | 0 (deprecated) | n/a | remove |
| `kpiLink` | footer | 0 | n/a | remove |
| `accentColor` | frame | 0 | n/a | remove, or frame |
| `className` | frame | 0 | n/a | frame |

Count: 31 props; 9 passed by no production site (`toolsLabel`, `tagsLabel`, `project`, `metadata`, `nextStep`, `aiTool`, `kpiLink`, `accentColor`, `className`), and `categoryPosition` passed but never set to `'after'`.

## Spinoff props: how many are used on the site

### ContentCard (4 sites)

| Prop | Sites | | Prop | Sites |
|---|---|---|---|---|
| `item` | 4 | | `variant` | 1 |
| `showExcerpt` | 4 | | `categoryPosition` | 1 |
| `showHeroImage` | 4 | | `draftIds` | 1 |
| `density` | 3 | | `dateField`, `dateLabel` | 1 |
| `docType` | 2 | | `imageOverride` | 1 |
| `suppressStatus` | 2 | | `showFolio`, `suppressEyebrow` | **0** |

### MetadataCard (5 sites, one per detail page type)

| Prop | Sites | Prop | Sites |
|---|---|---|---|
| `status`, `categories`, `tags`, `tools` | 4 | `version` (release notes) | 1 |
| `authors`, `contentType`, `contentTypeHref`, `publishedAt`, `draftBadge` | 4 | `projectId` (projects) | 1 |
| `readingTime`, `inlineTerms`, `projects` | 3 | `client`, `employer`, `contractType`, `industry`, `companySize`, `region`, `role`, `dateRange` (case studies) | 1 each |

All 22 declared props are used. Its stories pass `aiTool`, `priority` and `kpis`, which MetadataCard does not declare, so they are dropped without a warning.

### StatCard (29 sites) and Tile (8 sites)

| Prop | StatCard | Tile |
|---|---|---|
| `label` | 29 | 8 |
| `value` (Tile also takes `title`) | 29 | 5 (+3 `title`) |
| `href` | 17 | 4 |
| `sub` | 12 | 3 |
| `body` | 6 | 1 |
| `titleSize` | 6 | 3 |
| `unit` | 2 | 2 |
| `labelColor` | 1 | 3 |
| `bodyClamp` | 1 | 0 |
| `foot` | 1 | n/a |
| `chip` | 0 | 0 |
| `loading` | 0 | 2 |
| `meta`, `bar`, `legend` | n/a | 3, 2, 2 |
| `extraLegend`, `size`, `className` | n/a | 0 |

The two share eleven prop names with the same meaning. Tile is StatCard plus `meta`, `bar` and `legend`.

## Findings

| # | Finding | Evidence |
|---|---|---|
| 1 | Card holds pattern content (status, chips, date, project, metadata, KPI) that belongs to its callers; 9 of 31 props are passed by no production site | the Card props table above |
| 2 | BuilderCard rebuilds Card's Tools and Tags chip groups in the footer, so the same feature has two implementations | `CardBuilderSection.jsx:196-226`, `Card.tsx:336-372` |
| 3 | CardListing is a sidebar entry for a layout, not a component | `Card.listing.stories.tsx` |
| 4 | StatCard, Tile, DS `Metric` and DS `Meter` do one job; the two DS ones are unused. Filed as #476 | the StatCard and Tile table; `pnpm ds:usage Metric` and `Meter`: 0 |
| 5 | MetadataCard and DS `DescriptionList` both draw label and value rows. Decided 2026-12-23: rename MetadataCard to `Ledger` and compose it from DescriptionList (#477) | `MetadataCard.jsx`, `DescriptionList.tsx` |
| 6 | `editorialCard` is a Studio type with no renderer and no content | GROQ: 0 `homepage` documents; no import in `apps/web/src` |
| 7 | ContentCard's `showFolio` and `suppressEyebrow` are never passed | ContentCard table |
| 8 | MetadataCard stories pass three props it does not have | `pnpm ds:usage MetadataCard`, stories rows |
| 9 | `ds-section-showcase` is a test page (Bex, 2026-12-23) but published; it carries 5 of the 22 builder cards and one stat section. Real use is 17 builder cards on 3 pages and 10 stat sections with 36 stats. Unpublishing it is Bex's action in Studio | GROQ, `builder` and `statSections` |

## Decisions and renames (2026-12-23)

| Decision | Made by | Tracked in |
|---|---|---|
| Card becomes a frame with slots; content props move out to ContentCard and BuilderCard | Bex | #472 (retitled "Card: make it a slotted frame, and move content props out to its patterns") |
| MetadataCard is renamed **`Ledger`**, chosen from ledger, grid, matrix, chart, index, register, record, metrics and attributes. Grid, Table, Metric and Index were ruled out because components already use those names | Bex | #477 |
| Ledger is built on DS `DescriptionList` instead of keeping its own rows | Bex | #477 |
| The visual language **"Ledger Tradition" is renamed "Athenaeum Tradition"** (an athenaeum is a library or reading room, named for the temple of Athena where poets and scholars gathered to read their work). Both renames land in one PR so "Ledger" never names two things at once | Bex | #477 |
| `DescriptionList`'s `ledger` prop: keep it or rename it, decided inside #477 | open | #477 |
| StatCard, Tile and Metric merge into **`StatTile`**, a DS primitive. Chip and Meter fill its slots | Bex | #476 |
| **`StatTileSection`** is the one row-of-tiles pattern, fed by editor stats (`cardSection`) and site-data stats. TrustReportSection's tile reports become its data sources; the releases table and CWV snapshot stay in a smaller section | Bex | #476 |
| Sanity `_type` names stay (`cardSection`, `trustReportSection`); only Studio titles and component names change, so no content migration | Bex | #476 |
| `ds-section-showcase` is a test page; its 5 builder cards and 1 stat section are not real use | Bex | this audit, finding 9 |

### Reach of the Athenaeum rename

`git grep -ic "ledger tradition"` on 2026-12-23: 161 mentions in 45 files.

| Where | Files | Action |
|---|---|---|
| `apps/web`, `packages/design-system`, `apps/storybook` | 6, 8, 1 | rename in #477 |
| `docs/briefs`, `docs/backlog` | 11, 1 | rename in #477 |
| `docs/conventions/token-naming.md` | 1 | rename in #477, after the rule-file diff gate |
| memory note `reference_google_fonts.md` | 1 | rename in #477 |
| `docs/archive`, `docs/shipped`, `CHANGELOG.md` | 10, 6, 1 | keep as written; they record history |

Published content naming it (GROQ, 2026-12-23):

| Document | Action |
|---|---|
| Article "Pink Moon & Ledger" (`pink-moon-and-ledger`) | An info callout (`_key` `athenaeumnote01`) announcing the rename sits in its Sanity draft, after the paragraph that names the tradition. Bex publishes it in Studio when #477 ships |
| Release notes v0.22.0, v0.23.0 | keep as written |

## Queries

```groq
// builder cards and their features
*[defined(sections) && "cardBuilderSection" in sections[]._type]{_type, "slug": slug.current,
  "s": sections[_type=="cardBuilderSection"]{layout, "c": cards[]{"image": defined(image.asset),
  overlay, "eyebrow": defined(eyebrow), "subtitle": defined(subtitle), "body": defined(body),
  "cit": length(citations), "tools": length(tools), "tags": length(tags), "link": defined(titleLink),
  "cp": categoryPosition}}}
// stat sections
*[defined(sections) && "cardSection" in sections[]._type]{_type, "slug": slug.current,
  "items": sections[_type=="cardSection"]{"n": length(items)}}
// archive card options
*[_type=="archivePage"]{"slug": slug.current, displayStyle, cardOptions}
// editorialCard host, and detail pages per type
*[_type=="homepage"]{_id, "n": length(cards)}
count(*[_type=="article"])  // and caseStudy, node, project, releaseNote
```

## Proposed DS rule updates (draft; finalise at #472 close-out)

**Status: proposal only. No rule file has been edited.** Each change goes through the Instruction & Rule File Write Gate (exact diff, Bex approves) when #472 closes, rewritten with what implementing #472 taught. Applies to audits and to the first production use of a new component or pattern.

### The questions to answer before building or auditing a component or pattern

| # | Question | Fails when | What the Card family showed |
|---|---|---|---|
| 1 | **Does it exist already?** Search all five layers and every Storybook category, including components with 0 production sites | a second component does the same job | StatCard, Tile, `Metric` and `Meter` all draw a number with a label; two of them have 0 sites |
| 2 | **Can it roll into an existing one?** Through a prop, a slot or a source adapter, not a fork | a pattern re-implements another pattern's render path | BuilderCard re-renders Card's chip groups in its footer; it can feed ContentCard instead |
| 3 | **Is it a primitive, a composite pattern, or an adapter?** Primitive: owns markup and look, has no content knowledge. Pattern: composes primitives into slots for one kind of content. Adapter: maps a data source to a pattern's model, renders nothing of its own | a primitive holds content props, or a pattern owns CSS a primitive should | Card (a primitive) carries `status`, `tools`, `kpiLink` and `nextStep`, which are pattern content |
| 4 | **What are its slots, and what fills them?** Name each slot (media, folio, header, main, footer) and list the components available to fill it (Chip, Citation, Media, DescriptionList and so on) | a feature is a dedicated prop when a slot plus an existing component would do it | Tools and Tags chips are a Card prop and also rebuilt in a slot |
| 5 | **Is the name semantic?** Named for what it does, not for one content type, one implementation or its container | the name holds a content type (`BuilderCard`), a layout (`CardListing`), or a shape word for something that is not that shape (`MetadataCard` is rows, not a card) | MetadataCard becomes `Ledger`; `editorialCard` was named for one use and outlived it |
| 6 | **Does the name clash?** Check component names, props, tokens and the design language's own vocabulary | one word means two things | `Ledger` clashed with the "Ledger Tradition" and a `DescriptionList` prop, which is why that became Athenaeum |
| 7 | **How much of it is used?** Count call sites per prop (`pnpm ds:usage`) and content per feature (GROQ). Record children and slot use by reading call sites, since `ds:usage` lists attributes only | a prop or variant has 0 uses and no issue planning one | 9 of Card's 31 props, and 3 of its 5 variants, have no production use |
| 8 | **Is it a Storybook entry or a component?** A layout or variant is a case inside its component's story, not a sidebar entry | a sidebar entry has no component file behind it | CardListing |
| 9 | **Does a schema still feed it?** Every Studio type has a renderer and content, or is deleted | a schema type renders nothing | `editorialCard` |
| 10 | **Will the pattern grow back into the thing it replaced?** Set a prop ceiling when a roll-up moves features into a pattern | the pattern ends with as many props as the primitive had | the #472 guard: ContentCard ends with fewer props than Card's 31 |

### Where each change would land

| Rule file | Section | Proposed change |
|---|---|---|
| `.claude/rules/react.md` | §Component choice gate | Add questions 3, 4 and 5 to the candidate table: the layer (primitive, pattern or adapter), the slots with what fills them, and whether the name is semantic. Add "source adapter" to the 80% rule, next to "extend via props" |
| `.claude/rules/react.md` | §DS change protocol | Add question 10 (the prop ceiling on a roll-up), and require the per-prop usage count from question 7 in the target API |
| `CLAUDE.md` | §Atomic Reuse Gate | Point layer 1 at the Storybook categories too, so components with 0 sites (Metric, Meter) are found (question 1) |
| `docs/conventions/contract-review.md` | Checklist | Add rows for questions 3, 6, 8 and 9. Rows 3, 7, 8 and 11 already cover parts of 7, 5, 4 and 1 |
| `docs/conventions/component-registry.md` | Columns | Add a layer column (primitive, pattern or adapter) and a family column, so roll-ups can be read from the registry |
| `.claude/rules/storybook.md` | §The variant test | State question 8 there: a layout is a case in its component's story |
| memory `feedback_semantic_component_names` | | Extend it with question 6 (check the design language's own words for clashes) |

To confirm at #472 close-out: whether these hold once ContentCard has adapters, which rows the work showed were wrong or missing, and whether question 10 can be a check rather than a sentence.

