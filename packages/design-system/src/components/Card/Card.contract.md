# Card contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Card`, never edit them by hand.

Last verified: 2026-12-23 (contract-review checklist, #471)

## Meaning

Card is the content surface that summarises one item with a title, optional metadata and a single link to the whole item.

## Use for

- A listing of items in a grid or row: `variant="default"` or `"listing"` with `href`.
- A structured set of label and value fields: `variant="metadata"`.
- A card tinted by a colour for its group: `accentColor`, or `variant="accent"`.
- A status or evolution badge on the card: `status` or `evolution`, never both.

## Not for

- A label or a count: use Chip.
- The metadata panel on a detail page: `apps/web/src/components/MetadataCard.jsx` does that job and does not render Card. The `metadata` variant overlaps it and no production code uses it; #472 decides which stays.
- Several links inside one card standing for the card: the card has one link, the whole-card `href`; other links are tags or footer links.

## Variants

| Variant | Job |
|---|---|
| `default` | Card with a shadow; draws the hero thumbnail when `thumbnailUrl` is set |
| `elevated` | The same card without the hero thumbnail: `Card.tsx` draws it only for `default`. Its JSDoc calls it the canonical name for `default`; #472 settles it |
| `listing` | Compact row layout; a thumbnail puts the image beside the text |
| `metadata` | Structured field grid |
| `accent` | 3px brand rule at the left and a tinted header |

Modifiers: `density="compact"` reduces padding and type; `accentColor` sets the colorway; `showFolio` moves the eyebrow and status into a strip above the header.

Ways around the API: `children` (custom body content), `footerChildren` (custom footer content, used by `CardBuilderSection`), `thumbnailClassName` and `thumbnailStyle` (overlay and hotspot treatments on the thumbnail), `className` (layout from the parent grid).

Production uses `default` and `listing` only; `elevated`, `metadata` and `accent` appear in stories alone (`pnpm ds:usage Card`, 2026-12-23).

## States

| State | Look |
|---|---|
| Rest | Per variant |
| Hover and focus | The whole card responds when `href` is set; the hit area is the title link's `::after`, not a wrapping `<a>` |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `status` and `evolution` on one card | unenforced: `evolution` renders and `status` is dropped without a warning |
| `categoryPosition="after"` | unenforced: the JSDoc says deprecated with no effect, but `'after'` still moves the category below the title. No content sets it (#472) |
| `aiTool` | unenforced: deprecated, use `tools[]` |
| `thumbnailUrl` with `elevated`, `metadata` or `accent` | unenforced: the image is drawn only for `default` and `listing`, so `elevated` (the canonical name for `default`) shows none |
| A wrapping link around a Card | unenforced: breaks the single whole-card link |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `variant` | `CardVariant` | no | `'default'` | Visual variant. |
| `density` | `'default' \| 'compact'` | no | `'default'` | Density modifier — 'compact' reduces padding + type scale. |
| `title` | `string` | yes |  | Required title string. |
| `eyebrow` | `string` | no |  | Eyebrow label — mono uppercase. |
| `category` | `{ label: string; href: string; }` | no |  | Category text link. |
| `categoryPosition` | `'before' \| 'after'` | no | `'before'` | Category position relative to the title. |
| `status` | `'draft' \| 'active' \| 'archived' \| 'implemented' \| 'evergreen' \| 'deprecated' \| 'dreaming' \| 'designing' \| 'developing' \| 'testing' \| 'deploying' \| 'iterating'` | no |  | Status badge for project lifecycle (and legacy generic values). |
| `evolution` | `'evergreen' \| 'deprecated' \| 'exploring' \| 'validated' \| 'operationalized'` | no |  | Evolution badge for knowledge graph nodes. |
| `excerpt` | `string` | no |  | Short description prose — default + listing variants. |
| `project` | `{ label: string; href?: string; }` | no |  | Project attribution — listing variant. |
| `metadata` | `{ label: string; value: string; }[]` | no |  | Structured field rows — rendered as a two-column label / value grid. |
| `tags` | `{ label: string; href?: string; }[]` | no |  | Filled pink chips. |
| `tools` | `{ label: string; href?: string; }[]` | no |  | Outlined grey chips (tools/platforms). |
| `toolsLabel` | `string` | no | `'Tools'` | Label shown before the tools chip group (default: 'Tools'). |
| `tagsLabel` | `string` | no | `'Tags'` | Label shown before the tags chip group (default: 'Tags'). |
| `date` | `string` | no |  | ISO date string — component formats for display. |
| `dateLabel` | `string` | no |  | Short label shown before the date, e.g. |
| `nextStep` | `string` | no |  | "Next Step: [text]" — renders in footer-left. |
| `aiTool` | `string` | no |  | AI tool attribution. |
| `kpiLink` | `{ label: string; href: string; }` | no |  | KPI link — "KPIs: [View →]". |
| `thumbnailUrl` | `string` | no |  | Resolved thumbnail URL. |
| `thumbnailAlt` | `string` | no | `''` | Alt text for thumbnail image. |
| `thumbnailLabel` | `MediaLabelProps` | no |  | A MediaLabel on the thumbnail (ST-179, ST-183). |
| `thumbnailClassName` | `string` | no |  | Extra class name applied to the thumbnail wrapper (hero or rail). |
| `thumbnailStyle` | `React.CSSProperties` | no |  | Inline style applied to the thumbnail wrapper (hero or rail). |
| `accentColor` | `string` | no |  | A hex colour for the card's colorway. |
| `href` | `string` | no |  | Full-card link URL. |
| `className` | `string` | no |  | Extra class names for layout overrides from parent grid. |
| `children` | `React.ReactNode` | no |  | Escape hatch for custom body content (e.g. |
| `footerChildren` | `React.ReactNode` | no |  | Escape hatch for custom footer content (e.g. |
| `showFolio` | `boolean` | no | `false` | Render the folio row above the card header. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
18 render sites in 8 files, counted by `pnpm ds:usage Card`.
<!-- /generated:calls -->

## Sources

- Component notes: `packages/design-system/src/components/Card/README.md`. Stale on the web adapter, the variant list and MetadataCard; corrected by #472.
- Audit: `docs/reviews/2026-12-23-contract-audit.md`.
- Open work touching Card: #69 (MetadataCard density) and #40 (card image from hero). Neither changes a prop on this contract today; if one does, update this file in the same change.
