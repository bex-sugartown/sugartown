# Card contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Card`, never edit them by hand.

Last verified: 2026-12-21

## Meaning

Card is the content surface that summarises one item with a title, optional metadata and a single link to the whole item.

## Use for

- A listing of items in a grid or row: `variant="default"` or `"listing"` with `href`.
- A structured set of label and value fields: `variant="metadata"`.
- A card tinted by a colour for its group: `accentColor`, or `variant="accent"`.
- A status or evolution badge on the card: `status` or `evolution`, never both.

## Not for

- A label or a count: use Chip.
- Several links inside one card standing for the card: the card has one link, the whole-card `href`; other links are tags or footer links.

## Variants

| Variant | Job |
|---|---|
| `default`, `elevated` | Card with a shadow; `elevated` is the canonical name |
| `listing` | Compact row layout; a thumbnail puts the image beside the text |
| `metadata` | Structured field grid |
| `accent` | 3px brand rule at the left and a tinted header |

Modifiers: `density="compact"` reduces padding and type; `accentColor` sets the colorway; `showFolio` moves the eyebrow and status into a strip above the header.

## States

| State | Look |
|---|---|
| Rest | Per variant |
| Hover and focus | The whole card responds when `href` is set; the hit area is the title link's `::after`, not a wrapping `<a>` |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `status` and `evolution` on one card | unenforced: both render, and the design allows one |
| `categoryPosition` | unenforced: deprecated, has no effect |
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

- Component notes: `packages/design-system/src/components/Card/README.md`.
- Open work touching Card: #69 (MetadataCard density) and #40 (card image from hero). Neither changes a prop on this contract today; if one does, update this file in the same change.
