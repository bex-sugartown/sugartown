# Sugartown Component Registry

> Last updated: 2026-12-28 · #578
>
> Single source of truth for which components exist, where each one lives, and whether
> Storybook shows it. Seven sections, from contract to finished page.
> Studio schema objects are mapped to their rendering components.
>
> Paths: `packages/ds/` is `packages/design-system/src/components/`, and `web/` is
> `apps/web/src/`. A struck-through name is retired and is left out of the counts.
>
> Gap analysis completed in SUG-98. See `docs/shipped/` for the closed epic.

---

## Coverage key

| Symbol | Meaning |
|--------|---------|
| ✅ | Exists and covered |
| ⚠️ | Exists but gap identified (see Notes) |
| — | Not applicable at this layer |

---

## Storybook story rule

Which components get a Storybook entry, and in which category, is decided by the five questions in `.claude/rules/storybook.md` §The variant test. A row whose component has no entry says "no story, see {parent story title}" in its Storybook column; `pnpm validate:registry-stories` looks for the words "no story".

---

## Contracts

> Generated from each component's `<Name>.contract.md` by `pnpm validate:contracts -- --write-registry` (#445). Edit the contract, never this table. The rows below hold the layers and notes a contract does not.

<!-- generated:contracts -->
| Component | Meaning | Variants | Call sites | Contract |
|---|---|---|---|---|
| Chip | Chip is the small label that names a thing, or lets a reader pick it, in a row, a filter or a card header. | Tag, Badge | 102 render sites in 30 files | `packages/ds/Chip/Chip.contract.md` |
| Button | Button is the control that starts an action or goes to a place, drawn as a solid or outlined block with an uppercase label. | primary, secondary, tertiary | 43 render sites in 15 files | `packages/ds/Button/Button.contract.md` |
| IconButton | IconButton is the square or round control that holds one icon and no visible text, so its accessible name must come from `aria-label`. | Square, Circle | 33 render sites in 7 files | `packages/ds/IconButton/IconButton.contract.md` |
| Card | Card is the frame for a content surface that summarises one item: a title, an optional link to the whole item, and slots that the caller fills. | default, listing | 24 render sites in 6 files | `packages/ds/Card/Card.contract.md` |
| SegmentedControl | SegmentedControl is the group of options, joined for `chip` and spaced for `icon`, that switches one value or one view, built from Chip or IconButton so each option keeps their states. | chip, icon | 6 render sites in 5 files | `packages/ds/SegmentedControl/SegmentedControl.contract.md` |
| StatTile | StatTile is the borderless tile that states one number, or one short title, with the label that names it. |  | 31 render sites in 8 files | `packages/ds/StatTile/StatTile.contract.md` |
| Meter | Meter is the thin horizontal bar that shows a measured amount against its range, or a total split into its parts. | Single value, Segmented | 10 render sites in 4 files | `packages/ds/Meter/Meter.contract.md` |
| SectionLabel | SectionLabel is the heading row that names a section of a page and separates it with a line. | folio, index | 54 render sites in 17 files | `packages/ds/SectionLabel/SectionLabel.contract.md` |
| Ledger | Ledger is the record of one piece of content or one person, shown once at the top of its detail page: who made it, when, for whom, and what it is filed under. | Fields, Person rows, Chips, Draft badge | 11 render sites in 8 files | `web/components/Ledger.contract.md` |
| Breadcrumb | Breadcrumb is the trail of links that shows where a page sits in the site and leads back up it. | Back link, Trail with the current page | 27 render sites in 20 files | `packages/ds/Breadcrumb/Breadcrumb.contract.md` |
| Table | Table is the grid of rows and columns that lets a reader look up or compare values. | default, responsive, wide | Table: 25 render sites in 9 files; TableWrap: 24 render sites in 9 files | `packages/ds/Table/Table.contract.md` |
| Callout | Callout is the boxed note that pulls one point out of the text around it, with a label beside it. | info, tip, warn, danger, banner | 24 render sites in 9 files | `packages/ds/Callout/Callout.contract.md` |
| IndexCell | IndexCell is the square cell that stands for one step in a row of letters, numbers or arrows. | active, selected, inactive | 20 render sites in 5 files | `packages/ds/IndexCell/IndexCell.contract.md` |
| Citation | Citation is the numbered footnote that ties a claim in the text to its source, drawn as a marker, a note and the zone that holds the notes. | CitationMarker, CitationNote, CitationZone | CitationMarker: 11 render sites in 4 files; CitationNote: 15 render sites in 8 files; CitationZone: 12 render sites in 8 files | `packages/ds/Citation/Citation.contract.md` |
| Media | Media is the figure that shows one image, with an optional colour treatment, caption and label over it. | None, or none, duotone-featured, duotone-subtle, duotone-extreme, dark-scrim, greyscale, color | 23 render sites in 4 files | `packages/ds/Media/Media.contract.md` |
| Accordion | Accordion is the stack of headed panels that a reader opens one at a time to see the detail inside. | Single, Multiple, Numbered | 1 render sites in 1 files | `packages/ds/Accordion/Accordion.contract.md` |
| ButtonGroup | ButtonGroup is the row that sets the spacing and alignment of the buttons that belong together. | start, center, end | 6 render sites in 4 files | `packages/ds/ButtonGroup/ButtonGroup.contract.md` |
| CodeBlock | CodeBlock is the dark panel that shows source code or plain-text output with its line breaks and spacing kept. | Plain, Highlighted, With a file name | 3 render sites in 3 files | `packages/ds/CodeBlock/CodeBlock.contract.md` |
| Inset | Inset is the passage set apart from the text around it by a rule down its left side. | quote, summary | 12 render sites in 5 files | `packages/ds/Inset/Inset.contract.md` |
| ScoreRing | ScoreRing is the dial that shows a score out of 100 and rates it good, fair or poor by colour. | good, warn, poor, None | 8 render sites in 2 files | `packages/ds/ScoreRing/ScoreRing.contract.md` |
| Drawer | Drawer is the panel that slides in from the right edge of the screen and holds the page still until it closes. |  | 5 render sites in 5 files | `web/components/Drawer.contract.md` |
| DescriptionList | DescriptionList is the set of labelled values that gives the facts about one thing. | stacked, cells, rows | 14 render sites in 6 files | `packages/ds/DescriptionList/DescriptionList.contract.md` |
| Avatar | Avatar is the round picture that stands for a person, or their initials when there is no picture. | lg, xl | 12 render sites in 6 files | `packages/ds/Avatar/Avatar.contract.md` |
| Sidebar | Sidebar is the column that runs beside a page's main content. | right, left | 3 render sites in 3 files | `packages/ds/Sidebar/Sidebar.contract.md` |
| SidebarNav | SidebarNav is the short vertical list of links that marks where the reader is now. | Region, Nested | 3 render sites in 3 files | `web/design-system/components/sidebar-nav/SidebarNav.contract.md` |
| TextLink | TextLink is the text that takes the reader to another page, in this site or outside it. | Internal, External, New tab, No address | 2 render sites in 2 files | `web/components/atoms/TextLink.contract.md` |
| Divider | Divider is the thin horizontal line that separates two parts of a text, a menu or a panel. | default, subtle | 5 render sites in 4 files | `web/components/Divider.contract.md` |
| Swatch | Swatch is the small square of colour that sits beside the name of what the colour stands for. | Filled, Empty | 108 render sites in 3 files | `packages/ds/Swatch/Swatch.contract.md` |
| Field | Field is the frame that joins one form control to its label, its help text and its error. | Label, Required mark, Help, Error | 7 render sites in 2 files | `packages/ds/Field/Field.contract.md` |
| Input | Input is the box where a reader types one line of text. | text, email, password, search, url, tel, number | 7 render sites in 2 files | `packages/ds/Input/Input.contract.md` |
| Textarea | Textarea is the box where a reader types several lines of text. |  | 2 render sites in 2 files | `packages/ds/Textarea/Textarea.contract.md` |
| Skeleton | Skeleton is the grey moving shape that holds the place of a line, a block or a circle while content loads. | text, block, circle | 5 render sites in 1 files | `packages/ds/Skeleton/Skeleton.contract.md` |
| Label | Label is the caption that names one form control placed outside a Field. | Plain, Required | 3 render sites in 1 files | `packages/ds/Label/Label.contract.md` |
| HelperText | HelperText is the line of guidance below one form control placed outside a Field. |  | 0 render sites in 0 files | `packages/ds/HelperText/HelperText.contract.md` |
| ErrorMessage | ErrorMessage is the line below one form control, placed outside a Field, that says what is wrong with its value. |  | 0 render sites in 0 files | `packages/ds/ErrorMessage/ErrorMessage.contract.md` |
| Checkbox | Checkbox is the square box, with its label, that a reader ticks to say yes to one thing. |  | 12 render sites in 2 files | `web/components/Checkbox/Checkbox.contract.md` |
| Radio | Radio is the round button, with its label, that stands for one answer in a set where only one can be chosen. |  | 8 render sites in 1 files | `web/components/Radio/Radio.contract.md` |
| Switch | Switch is the sliding control, with its label, that turns one setting on or off at once. | Label only, With a hint | 9 render sites in 1 files | `web/components/Switch/Switch.contract.md` |
| List | List is the column of ruled rows that lets a reader scan a collection by title and open one item. | register | List: 11 render sites in 10 files; ListItem: 1 render sites in 1 files | `packages/ds/List/List.contract.md` |
<!-- /generated:contracts -->

---

## Shared components

Components in the `packages/design-system` package, for any app to use. The website imports them
from `@sugartown/design-system`, directly or through the re-exports in
`web/design-system/index.js`. `DesignSystemProvider` makes their links use the website's router.

| Component | Source | Storybook | Dark mode | Studio schema object | Notes |
|---|---|---|---|---|---|
| Avatar | ✅ `packages/ds/Avatar/` | ✅ Components/Avatar | ✅ (token-inherited) | — | Image or initials fallback. lg and xl sizes (40px and 88px). Circular via `--st-radius-full`. SUG-148. |
| Box | ✅ `packages/ds/Box/` | ✅ Foundations/Layout/Box | ✅ (token-inherited) | — | Token-driven layout base. Polymorphic `as` prop. No layout logic — padding/margin/background/radius/border via `--st-*` inline vars. SUG-148. |
| Container | ✅ `packages/ds/Container/` | ✅ Foundations/Layout/Container | ✅ (token-inherited) | — | Max-width scaffold. `size` prop: reading (760px) / detail (1080px) / archive (960px) / bleed. Maps to `--st-width-*` tokens only. SUG-149. |
| Stack | ✅ `packages/ds/Stack/` | ✅ Foundations/Layout/Stack | ✅ (token-inherited) | — | One-axis flex spacing. `gap` = space-token key; `direction` accepts responsive object `{ base, md, lg }`. Absorbs Flex — no standalone Flex primitive. SUG-149. |
| Columns | ✅ `packages/ds/Columns/` | ✅ Foundations/Layout/Columns | ✅ (token-inherited) | — | N-column grid (2/3/4). `collapse` breakpoint (sm/md/lg). Replaces TwoColumnLayout. SUG-149. |
| Surface | ✅ `packages/ds/Surface/` | ✅ Foundations/Layout/Surface | ✅ | — | Elevation container (0–3) mapping to shadow tokens. Composes Box. SUG-149. |
| Page | ✅ `packages/ds/Page/` | ✅ Foundations/Layout/Page | ✅ (token-inherited) | — | Top-level scaffold: header/main/footer slots. Composes Container for content region — does NOT carry maxWidth prop. SUG-149. |
| AppShell | ✅ `packages/ds/AppShell/` | ✅ Foundations/Layout/AppShell | ✅ (token-inherited) | — | Full UI shell: header/sidebar/main/footer slots. Sidebar collapses to full-width below 768px. SUG-149. |
| List / ListItem | ✅ `packages/ds/List/` | ✅ Components/List | ✅ (token-inherited) | — | Ruled rows of label, title and date (`register`, the only variant). Optional head with count, column names, and a summary per row. Contract: `List.contract.md`. SUG-167. |
| IndexGroup | ✅ `packages/ds/IndexGroup/` | no story, see Components/IndexCell (Group) | ✅ (token-inherited) | — | Wraps IndexCells in one labelled `role="group"` strip. Used by AlphaFilter. SUG-125. |
| IndexCell | ✅ `packages/ds/IndexCell/` | ✅ Components/IndexCell | ✅ | — | One square cell in an index strip: active, selected or inactive. Grouped by IndexGroup. SUG-125. |
| DescriptionList | ✅ `packages/ds/DescriptionList/` | ✅ Components/DescriptionList | ✅ verified (ruled, SUG-162) | — | `<dl>` key/value grid. 1-col (stacked, border dividers) and 2-col (CSS grid) layouts. SUG-148. `ruled` prop (SUG-162, renamed from `ledger` in #477): 2-col hairline treatment, full-width last row, <768px collapse. `layout`: `stacked` (default), `cells` (label header over each value) and `rows` (label column beside the value), used by Ledger (#477). |
| ErrorMessage | ✅ `packages/ds/ErrorMessage/` | ✅ Components/Form/ErrorMessage | ✅ (token-inherited) | — | Inline validation feedback. `role="alert"` + `aria-live="polite"`. Wired via `aria-describedby` in Field. SUG-148. |
| Field | ✅ `packages/ds/Field/` | ✅ Components/Form/Field | ✅ (token-inherited) | — | Renders the label, control slot, helper text and error text itself. Owns all a11y wiring: `htmlFor`, `aria-describedby`, `aria-invalid`, `aria-required`. SUG-148. |
| HelperText | ✅ `packages/ds/HelperText/` | ✅ Components/Form/HelperText | ✅ (token-inherited) | — | Guidance caption below a form control. Linked via `aria-describedby`. SUG-148. |
| Input | ✅ `packages/ds/Input/` | ✅ Components/Form/Input | ✅ | — | Single-line text control. 7 types. `hasError` and `required` states. No multiline — Textarea is the sibling. SUG-148. |
| Label | ✅ `packages/ds/Label/` | ✅ Components/Form/Label | ✅ (token-inherited) | — | `<label htmlFor>` form caption. Mono uppercase style. `required` prop adds pink ` *` indicator. NOT SectionLabel. SUG-148. |
| Meter | ✅ `packages/ds/Meter/` | ✅ Components/Meter | ✅ | — | One value in a range (`role="meter"`), or a total split into named parts with a legend (`segments`, #476). Distinct from Progress (`role="progressbar"`). SUG-148. |
| StatTile | ✅ `packages/ds/StatTile/` | ✅ Components/StatTile | ✅ | — | One number, or one short title, with its label. Borderless, for `Grid spacing="0"`. Replaces StatCard, Tile and Metric. #476. |
| ~~Metric~~ | Deleted (#476) | — | — | — | Had no production call site. Superseded by StatTile. |
| Skeleton | ✅ `packages/ds/Skeleton/` | ✅ Components/Skeleton | ✅ (token-inherited) | — | Shimmer loading placeholder. text/block/circle variants. Width/height accept raw CSS values. SUG-148. |
| Textarea | ✅ `packages/ds/Textarea/` | ✅ Components/Form/Textarea | ✅ | — | Multiline control. Sibling to Input — never folded in. `hasError` and `required` states. SUG-148. |
| Accordion | ✅ `packages/ds/Accordion/` | ✅ Components/Accordion | ✅ | ✅ `accordionSection` |  |
| Breadcrumb | ✅ `packages/ds/Breadcrumb/` | ✅ Components/Breadcrumb | ✅ (token-inherited) | — | 1–3 level `items[]` API. Replaces ad-hoc backLink/eyebrowCurrent pattern across 8 Library pages (SUG-139). |
| ButtonGroup | ✅ `packages/ds/ButtonGroup/` | ✅ Components/ButtonGroup | ✅ (token-inherited) | — | Layout-only primitive. `align` + `wrap` props. Replaces ad-hoc `.ctaButtons`/`.heroActions` flex wrappers (SUG-126). |
| Inset | ✅ `packages/ds/Inset/` | ✅ Components/Inset | ✅ | ✅ `tldr` field (article, node, caseStudy, page) | Prose set into the page behind a left rule. `variant="quote"` (default): `<blockquote>`, optional `citation`; replaced Blockquote, look unchanged; renders PT blockquotes and the glossary lead definition. `variant="summary"`: the TL;DR, `<section aria-label>`, mono label above roman text, placed by `lib/tldr.js`. Callout is the boxed family, Inset the unboxed one. ST-292. |
| Button | ✅ `packages/ds/Button/` | ✅ Components/Button | ✅ | ✅ `ctaButton` (object) + `ctaButtonDoc` (document) | Paired schema — changes to one must mirror the other |
| Callout | ✅ `packages/ds/Callout/` | ✅ Components/Callout | ✅ | ✅ `calloutSection` | `variant="banner"` is a single-row strip (`role="status"`, no label column). SUG-155. `role` / `ariaLabel` override props; light-theme banner label uses `--st-color-text-brand` for AA; banner body fills the row and stacks under the label below 640px (SUG-202). |
| Card | ✅ `packages/ds/Card/` | ✅ Components/Card | ✅ | — | A frame with slots: `media`, `badge`, `children`, `footer`. Variants: default, listing. Holds no content rules; ContentCard fills the slots on the site. #472. |
| Chip | ✅ `packages/ds/Chip/` | ✅ Components/Chip | ✅ | — | Two variants: Tag (selectable or a plain label) and Badge (static). `color` renders a dot, `dotStyle` solid or outline, `icon` and `iconPosition` place an icon; `aria-expanded` marks drawer triggers (ST-228, ST-424). |
| Citation | ✅ `packages/ds/Citation/` | ✅ Components/Citation | ✅ | ✅ `citationRef` PT mark |  |
| CodeBlock | ✅ `packages/ds/CodeBlock/` | ✅ Components/CodeBlock | ✅ | ✅ `code` inline PT decorator |  |
| FilterBar | ✅ `packages/ds/FilterBar/` | ✅ Patterns/FilterBar | ✅ | — | Filter panel on the archive pages. |
| Media | ✅ `packages/ds/Media/` | ✅ Components/Media | ✅ | ✅ `heroSection.media[]` |  |
| MediaLabel | ✅ `packages/ds/MediaLabel/` | no story, see Components/Media (WithLabel) and Components/Card (Thumbnail label) | ✅ | ✅ `aiImageFields` (`aiGenerated`, `aiTool`), via the web app | Positions a Chip (`variant="badge" tone="inverse" size="fluid"`) over an image, with width tiers and expandable detail. Text comes from the caller. Renamed from AiLabel (ST-183); AiLabel was never registered (SUG-178 gap). |
| ScoreRing | ✅ `packages/ds/ScoreRing/` | ✅ Components/ScoreRing | ✅ | — | SUG-100 |
| SegmentedControl | ✅ `packages/ds/SegmentedControl/` | ✅ Components/SegmentedControl | ✅ | — | SUG-100 |
| Sidebar | ✅ `packages/ds/Sidebar/` | ✅ Components/Sidebar | ✅ (token-inherited) | — | The side column itself: sticky panel and border, hidden below 1024px, where the page shows a Drawer. Holds any content. Not the link list, that is SidebarNav. Used by PageSidebar and PlatformSidebar. SUG-153, #484. |
| Table | ✅ `packages/ds/Table/` | ✅ Components/Table | ✅ accent + subdued, light + dark | ✅ `tableBlock` | SUG-119 shipped — tone prop (accent/subdued), caption surface, props-driven API. |
| Swatch | ✅ `packages/ds/Swatch/` | ✅ Components/Swatch | ✅ verified | — | Square color dot + mono label. Generic `color`/`label` API. `null` color = outlined square. Callers own priority→color mapping. Renamed from PriorityChip (SUG-119). Dark mode story added SUG-155. |
| Grid | ✅ `packages/ds/Grid/` | ✅ Foundations/Layout/Grid | ✅ | — | Card and tile grid. `spacing="lg"` is an open gap, `spacing="0"` draws hairline dividers. `accentColor` (brand or ink) and `tabletColumns`. SUG-120. |
| IconButton | ✅ `packages/ds/IconButton/` | ✅ Components/IconButton | ✅ (token-inherited) | — | One icon, no visible text. ThemeToggle, the light and dark switch in the header, is an IconButton. |
| PageHeader | ✅ `packages/ds/PageHeader/` | ✅ Patterns/PageHeader | ✅ (token-inherited) | — | Full-width identity band for archive, entity and taxonomy pages. Slots: breadcrumb, media, eyebrow, title, metadataCard, actions. SUG-157. |
| SectionLabel | ✅ `packages/ds/SectionLabel/` | ✅ Components/SectionLabel | ✅ | — | Variants and rules: its contract, listed above. |
| ~~StatGrid~~ | Deleted (SUG-120) | — | — | ~~`statTileSection`~~ → `cardSection` | DS primitive + web adapter both deleted. Superseded by Grid. Schema renamed to `cardSection` in SUG-151; PageSections renderer uses Grid directly. |

---

## Website only

Single components that live in `apps/web` and have no version in the shared package. Their
Storybook entries sit under Components, next to the shared ones.

| Component | File | Storybook | Dark mode | Notes |
|-----------|------|-----------|-----------|-------|
| SidebarNav | `web/design-system/components/sidebar-nav/SidebarNav.tsx` | ✅ Components/SidebarNav | ✅ (token-inherited) | The list of links to sections of a page or to other pages, with the current one marked. Goes inside Sidebar, or inside Drawer on small screens. Not a layout. Used by PageSidebar and PlatformSidebar. SUG-112, #484. |
| Drawer | `web/components/Drawer.tsx` | ✅ Components/Drawer | ✅ (token-inherited) | Full-height panel over the page. Holds the mobile menu, the sidebars on small screens and the archive filters. SUG-167. |
| Divider | `web/components/Divider.tsx` | ✅ Components/Divider | ✅ | default + subtle styles, pink or grey (#514). Also the `dividerBlock` PT type. SUG-155. |
| TextLink | `web/components/atoms/TextLink.tsx` | ✅ Components/TextLink | ✅ | Internal (RouterLink) / external (a + noopener) / no-url (span). Backed by linkUtils.isExternalUrl(). SUG-155. Renamed from Link in #511. |
| Checkbox | `web/components/Checkbox/Checkbox.tsx` | ✅ Components/Form/Checkbox | ✅ (token-inherited) | Square box with a label, for a yes or no answer in a form. Kept with no production use (#506). SUG-174. |
| Radio | `web/components/Radio/Radio.tsx` | ✅ Components/Form/Radio | ✅ (token-inherited) | Round button with a label, for one answer in a set. Kept with no production use (#506). SUG-174. |
| Switch | `web/components/Switch/Switch.tsx` | ✅ Components/Form/Switch | ✅ (token-inherited) | Sliding control with a label and an optional hint, for a setting that takes effect at once. Kept with no production use (#506). SUG-174. |
| ~~Tile~~ | Deleted (#476) | — | — | Superseded by StatTile; its bar moved to Meter `segments`. |
| ~~TwoColumnLayout~~ | Deleted (SUG-151) | — | — | Deleted. Zero active call-sites. Superseded by `Columns count={2}`. |
| ~~Flex~~ | — | — | — | Was synonym for Stack with `direction="horizontal"`. Use Stack `direction` prop directly. |
| ~~DataTable~~ | Deleted (SUG-155) | — | — | Was a deprecated shim over `<Table>`. Directory deleted, barrel export removed, zero callers. Use `<Table>` directly. |
| ~~LaneHeader~~ | Retired (SUG-119) | — | — | Deleted from both mirrors. Lane label and epic count now live in `<Table caption captionMeta>`. |
| ~~RoadmapTable~~ | Deleted | — | — | Deleted after GovernancePage and TablesDevPage migrated to `<Table tone="subdued">` directly. |
| ~~SectionContainer~~ | Deleted (SUG-120) | — | — | Deleted in SUG-120. All callers migrated to Grid. |

---

## App composites

Pieces of the website built from the components above. They own layout and data.

| Component | File | Storybook | Sanity data source | Notes |
|-----------|------|-----------|-------------------|-------|
| ContentCard | `web/components/ContentCard.jsx` | ✅ Patterns/ContentCard | None directly: takes a card model from `web/lib/cardModel.jsx` (`fromContentItem`, `fromBuilderItem`) | The one card pattern. Fills Card's slots with status, image, chips, body, category, date and citations. A new content source gets a new adapter, not a new card. #472. |
| ContentList | `web/components/ContentList.jsx` | ✅ Patterns/ContentList | article / caseStudy / node listing queries | Rows of content on the DS List. The left column shows the type on lists that mix types (tag and category pages, /library), else node status, release version or first category (#73). |
| ContentNav | `web/components/ContentNav.jsx` | ✅ Patterns/ContentNav | Adjacent-item Sanity query | App composite — fetches prev/next items. Story uses plain-`<a>` inline demo. |
| PageCitations | `web/components/PageCitations.jsx` | no story, see Components/Citation | `citations[]` on a detail or root page | The numbered endnotes of a page: maps `citations[]` onto CitationZone and CitationNote, and draws nothing when there are none. |
| Ledger | `web/components/Ledger.tsx` | ✅ Patterns/Ledger | All detail page queries | The record of one piece of content, on every detail page: fields, then linked chips, in two DS `DescriptionList` layouts. Never re-implement inline. Contract: `Ledger.contract.md`. Was MetadataCard (#477). |
| ~~MetadataCard~~ | `web/components/MetadataCard.jsx` | retired #477 | — | Renamed Ledger and rebuilt on DS `DescriptionList`. |
| StatTileSection | `web/components/StatTileSection.jsx` | ✅ Patterns/StatTileSection | `cardSection` in `sections[]` | SectionLabel over a hairline Grid of StatTiles, with an optional footer. Also draws the recently-shipped and design-system-stats trust reports. #476. |
| ~~StatCard~~ | Deleted (#476) | — | `cardSection` in `sections[]` | Superseded by StatTile and StatTileSection. |
| RichText | `web/components/RichText.jsx` | ✅ Patterns/RichText | Any `content` PortableText field | Canonical prose renderer. H2–H4, blockquote, bold, italic, inline code, links, lists. No image/table/citation — those are section-level. Replaces ContentBlock. `defaultRichTextComponents` exported for extension. SUG-151. |
| Form | `web/components/Form.jsx` | ✅ Patterns/Form | — | Generic form pattern. Renders `Field[]` from schema. Netlify `action` or `onSubmit` callback. SUG-150. |
| CardBuilderSection | `web/components/CardBuilderSection.jsx` | ✅ Patterns/CardBuilder | `cardBuilderSection` in `sections[]` | Heading and layout only. Grid and list cards are ContentCard; tile layout is StatTile. #472. |
| ~~RecentContentSection~~ | Deleted (SUG-99) | — | — | Moved into PageSections on 2026-05-04. |
| DrawerNav | `web/components/DrawerNav.jsx` | ✅ Patterns/DrawerNav | `navigation` document | Drawer-scoped nav list. Consumes Drawer. |
| ContentsStrip | `web/components/ContentsStrip.jsx` | no story, see Patterns/PageSidebar (Mobile) | Derived from page `sections[]` headings | The strip under the header that opens the sidebar drawer on small screens. Used by PageSidebar and PlatformSidebar. Its trigger is a DS Chip (ST-228). |
| AlphaFilter | `web/components/AlphaFilter.jsx` | ✅ Patterns/AlphaFilter | — | A–Z letter filter, on the glossary and tags archives. |
| FilterStrip | `web/components/FilterStrip.jsx` | ✅ Patterns/FilterStrip | — | Strip of filter chips with a count, on the knowledge graph page. |
| DraftBadge | `web/components/DraftBadge.jsx` | ⚠️ no story | Drafts via `useDocHasDraft` / `useDraftIds` | Overlays a "Draft" badge (DS `Chip variant="badge" color="pink" dotStyle="outline"`, #414, #424) on unpublished content. Props: `docId`, `hasDraft`. Shows in preview mode only. |
| ~~TaxonomyChips~~ | `web/components/TaxonomyChips.jsx` | retired #414 | — | Replaced by DS `Chip variant="tag"` with `color` and `href` in Ledger. |
| CwvSnapshot | `web/components/CwvSnapshot.jsx` | ✅ Patterns/CwvSnapshot | `stats.json` (CI-generated) | Site performance on /platform/governance: Lighthouse scores and Core Web Vitals from one monthly snapshot, with a mobile and desktop toggle. SUG-100, ST-347. |
| TrustReportSection | `web/components/TrustReportSection.jsx` | ✅ Patterns/TrustReportSection | `stats.json` (CI-generated) | The recently-shipped and design-system-stats reports, drawn with StatTileSection, and the site performance report, drawn with CwvSnapshot. SUG-100. |
| ~~VersionBadge~~ | `web/components/VersionBadge.jsx` | retired #414 | — | Replaced by DS `Chip variant="badge"` plus `releaseKindChipProps()` in `lib/releaseKindChip.js`. |
| GlossaryTermAnnotation | `web/components/GlossaryTermAnnotation.jsx` | ✅ Patterns/GlossaryTermAnnotation | `glossaryTerm` documents | Inline PT mark renderer — underlines glossary terms and renders definition tooltip. |
| SeoHead | `web/components/SeoHead.jsx` | no story, draws nothing; checked by `tests/smoke/seo-head.spec.ts` | `seo` field on all document types | Injects `<title>`, meta description, og tags. Used by all page templates. |
| ImageLightbox | `web/components/ImageLightbox.jsx` | ✅ Patterns/ImageLightbox | image galleries | |
| PageSidebar | `web/components/PageSidebar.jsx` | ✅ Patterns/PageSidebar | TOC / related / series / AI disclosure | |
| Pagination | `web/components/Pagination.jsx` | ✅ Patterns/Pagination | archive page query results | |
| PageSections | `web/components/PageSections.jsx` | ✅ Patterns/PageSections | All `sections[]` types | Draws a page's sections in order. Each type is listed under Page sections. |
| MermaidDiagram | `web/components/PageSections.jsx` | ✅ Patterns/MermaidDiagram | `mermaidSection` in `sections[]` | Draws a diagram from Mermaid code, with a caption and zoom. Also used on the platform pages. |
| EmbedSection | `web/components/EmbedSection.jsx` | no story, see Patterns/PageSections | `embedSection` in `sections[]` | A video or board from YouTube, Vimeo, Figma or Lucid, loaded when the reader presses its button. #44. |
| KnowledgeGraph | `web/components/KnowledgeGraph/KnowledgeGraph.jsx` | ✅ Patterns/KnowledgeGraph | `stats.json` (CI-generated) | The interactive map of how content links together. SUG-73. |
| SchemaERD | `web/components/SchemaERD/SchemaERD.jsx` | ⚠️ no story | — | Interactive diagram of the CMS content types, on /platform/cms. Its data comes from a file in the repo. |
| ViewToggle | `web/components/ViewToggle.jsx` | ⚠️ no story | — | Grid, list and graph view switch on archive pages. A SegmentedControl with three icons. ST-251. |
| GlossaryTermChip | `web/components/GlossaryTermChip.jsx` | ⚠️ no story | `glossaryTerm` documents | A chip that opens a glossary definition on click or tap. #386. |
| NavigationItem | `web/components/atoms/NavigationItem.jsx` | no story, see Regions/Header | `navigation` document | One link in the header menu, with its dropdown. |
| SocialLink | `web/components/atoms/SocialLink.jsx` | no story, see Regions/Footer | `siteSettings` document | One social icon link, in the footer and the mobile menu. |
| ~~NodesExample~~ | Deleted (#319) | — | — | Superseded by KnowledgeGraph. |
| ~~ContactForm~~ | Deleted (SUG-151) | — | — | Deleted. Use `Form` component with `contactFormFields` schema. |
| ~~ContentBlock~~ | `web/components/ContentBlock.jsx` — @deprecated | ~~Legacy/ContentBlock~~ | — | Deprecated — use RichText. Was orphaned (zero production callers). |
| ~~ArchiveLayout~~ | Deleted (SUG-156) | — | — | Replaced by `Pages/ArchivePage`. Inaccurate stub — used bare Card + inline styles. |

---

## Page sections

What an editor can add to a page in the CMS, and the component that draws it. All but the last
row are cases in `PageSections.jsx`.

| Schema type | Drawn by | Storybook |
|-------------|----------|-----------|
| `heroSection` | `PageSections.jsx` → `HeroSection` | ✅ Regions/Hero |
| `textSection` | `PageSections.jsx` → `RichText` | ✅ Patterns/PageSections (Text Section) |
| `ctaSection` | `PageSections.jsx` → `ButtonGroup` | ✅ Patterns/PageSections (Cta Section) |
| `htmlSection` | `PageSections.jsx` | ⚠️ no story |
| `mermaidSection` | `PageSections.jsx` → `MermaidDiagram` | ✅ Patterns/PageSections (Mermaid Section) |
| `embedSection` | `EmbedSection.jsx` | ✅ Patterns/PageSections (Embed Section) |
| `imageGallery` | `PageSections.jsx` | ✅ Patterns/PageSections (Image Gallery Section) |
| `citedBlock` | `PageSections.jsx` | ✅ Patterns/PageSections (Cited Block Section) |
| `cardSection` | `StatTileSection.jsx` | ✅ via Patterns/StatTileSection |
| `accordionSection` | `PageSections.jsx` → `Accordion` | ✅ via Components/Accordion |
| `calloutSection` | `PageSections.jsx` → `Callout` | ✅ via Components/Callout |
| `cardBuilderSection` | `CardBuilderSection.jsx` | ✅ Patterns/CardBuilder |
| `trustReportSection` | `TrustReportSection.jsx` | ✅ Patterns/TrustReportSection |
| `tldr` field | `PageSections.jsx` → `Inset` | ✅ via Components/Inset |
| `tableBlock` | `portableTextComponents.jsx` → `Table`, inside text | ✅ via Components/Table |

---

## Regions

| Component | File | Storybook | Sanity data source |
|-----------|------|-----------|-------------------|
| Header | `web/components/Header.jsx` | ✅ Regions/Header | `navigation` document |
| Hero | `web/components/PageSections.jsx` | ✅ Regions/Hero | `heroSection` in `sections[]` |
| Footer | `web/components/Footer.jsx` | ✅ Regions/Footer | `siteSettings` document |
| Preheader | `web/components/Preheader.jsx` | ✅ Regions/Preheader | `preheader` document |
| ConsentBanner | `web/components/ConsentBanner.jsx` | ✅ Regions/ConsentBanner | — |
| PreviewBanner | `web/components/PreviewBanner.jsx` | ✅ Regions/PreviewBanner | — |
| ~~MobileNav~~ | Renamed Drawer (SUG-155) | — | — |

---

## Pages

Full page template documentation stories. Introduced in SUG-156. Category sits above `Patterns/` in the sidebar hierarchy.

Storybook category: `Pages/`. Zero-config — created implicitly by `title: 'Pages/...'` in any story file.

| Page template | Source file | Storybook | Exports | Notes |
|---------------|-------------|-----------|---------|-------|
| ArchivePage | `web/pages/ArchivePage.jsx` | ✅ Pages/ArchivePage | ArticlesArchive, ArticlesArchiveList, NodesArchive, CaseStudiesArchive, ReleasesArchive, LibraryArchive, EmptyState | Unified archive template for /articles, /nodes, /case-studies, /releases, /library. /releases is a list with a Version column and no filter panel (#356). Shows FilterBar + ContentCard grid + Pagination. SUG-156. Note: `/knowledge-graph` moved to `SiteGraphPage` in SUG-81 (2026-05-08) — no longer an `ArchivePage` route. |
| TaxonomyArchivePage | `web/pages/TaxonomyArchivePage.jsx` | ✅ Pages/TaxonomyArchivePage | CategoriesLayout, TagsLayout, ToolsLayout, PeopleLayout, ProjectsLayout | One story per route: DS `List` rows with a colour dot (categories, projects), no mark (tools) or a photo (people); A–Z filter over a three-column grid (tags). `/people` goes to the profile while one person is published. SUG-156, #395, #397. |
| Series pages | `web/pages/SeriesArchivePage.jsx` · `SeriesPage.jsx` | ✅ Pages/Series | Archive, Detail | `/series` and one series, both as a DS `List` with column names; rows built in `web/lib/seriesRows.js`. #396. |
| TaxonomyDetailPage | `web/pages/TaxonomyDetailPage.jsx` | ✅ Pages/TaxonomyDetailPage | TagDetail, CategoryDetail | Detail header with optional accent bar + ContentCard listing. SUG-156. |
| ContentDetailPage | `web/pages/ArticlePage.jsx` · `NodePage.jsx` · `CaseStudyPage.jsx` · `ReleaseNotePage.jsx` | ✅ Pages/ContentDetailPage | ArticleShell, NodeShell, CaseStudyShell, ReleaseNoteShell | Hero with a type eyebrow linked to the archive (#393), then the two-column shell: Ledger, body and PageSidebar. `data-has-margin` triggers grid via `pages.module.css .detailPage`. SUG-156. |
| EntityDetailPage | `web/pages/PersonProfilePage.jsx` · `ToolDetailPage.jsx` · `ProjectDetailPage.jsx` | ✅ Pages/EntityDetailPage | PersonFolio, ToolFolio, ProjectDetail | Folio anatomy (thumbnail/avatar + identity block) + related-content Grid sections. Shared `.entityFolio` / `.narrativeHeading` / `.entityDescription` classes from `pages.module.css`. SUG-156. |
| GlossaryArchivePage | `web/pages/GlossaryArchivePage.jsx` | ✅ Pages/GlossaryArchivePage | Default, LetterFiltered | A–Z glossary listing with a SectionLabel `variant="index"` heading per letter, and AlphaFilter. |
| GlossaryTermDetailPage | `web/pages/GlossaryTermPage.jsx` | ✅ Pages/GlossaryTermDetailPage | FullMetadata, Minimal, MissingStatus | Term definition detail: folio + PortableText body + related terms. |
| HomePage | `web/pages/HomePage.jsx` | ⚠️ no story | — | The homepage. |
| RootPage | `web/pages/RootPage.jsx` | ⚠️ no story | — | Any CMS page at the top level, such as /about, and the /platform overview. |
| SiteGraphPage | `web/pages/SiteGraphPage.jsx` | ⚠️ no story | — | /knowledge-graph: KnowledgeGraph with its filters. SUG-81. |
| Platform pages | `web/pages/platform/` | ⚠️ no story | — | The pages under /platform, this registry included. |
| SearchPage | `web/pages/SearchPage.jsx` | ✅ Pages/Search | Results, NoQuery, NoResults, Loading, Failed | /search: results as the reader types, grouped by type in Lists. #39. |
| SitemapPage | `web/pages/SitemapPage.jsx` | ⚠️ no story | — | /sitemap. |
| NotFoundPage | `web/pages/NotFoundPage.jsx` | ⚠️ no story | — | The 404 page. |

---

## Token files

Both token files must stay in sync. Changes to one require the same change to the other in the same commit.

| File | Role |
|------|------|
| `apps/web/src/design-system/styles/tokens.css` | Canonical — web runtime |
| `packages/design-system/src/styles/tokens.css` | Mirror — DS package |

Validate with: `pnpm validate:tokens` and `pnpm validate:tokens --strict-colors` from `apps/web/`
