# List contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write List`, never edit them by hand.

Last verified: 2026-12-31

## Meaning

List is the column of ruled rows that lets a reader scan a collection by title and open one item.

## Use for

- A collection shown as rows, each with a label, a title and a date: pass `items`.
- A group of rows under its own heading: set `title`. The count at the right is the number of rows unless `count` is set.
- Search results, where the match may be in the text and not the title: give each row a `summary`.
- Rows whose date can mean two things, such as published or updated: name the columns with `columnHeads`.

## Not for

- A collection shown as tiles, with images: use Card in a Grid.
- Records with more than three fields, or values to compare: use Table.
- Facts about one thing, each with a label: use DescriptionList.
- Links that move around a site or a page: use SidebarNav or Breadcrumb.

## Variants

| Variant | Result |
|---|---|
| `register` (default) | Label on the left, serif title, date on the right, with a 2px line on top, dotted lines between rows and a rule on each side of the title |

List has one variant. Each row is set by its item:

| Item field | Result |
|---|---|
| `leading` | A slot before the label, for a mark such as a coloured dot. List does not choose its colour |
| `summary` | One or two lines of plain text under the title. The caller cuts it to length |
| `tagTitle` | The full label, shown as a tooltip when the label is cut. Defaults to `tag` |
| `key` | A stable key for the row. Defaults to its position |

## States

| State | Result |
|---|---|
| Row with `href`: hover, pressed, focus | Lime wash and an underlined title; a darker wash; the focus ring inside the row |
| Row without `href` | The same layout as plain text: no hover, no focus |
| Long label | Cut with an ellipsis |
| Long title | Wraps |
| List 560px wide or less | The side rules and column names are hidden. The label and date share a line above the title |
| No items | The top and bottom lines with nothing between them, and a count of 0 when `title` is set |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `count` without `title` | unenforced: the count is not drawn |
| `columnHeads` as the only place a column is explained | unenforced: the names are hidden from screen readers |
| `title` where an h2 breaks the page's heading order | unenforced: the head is always an h2 |

## Props

<!-- generated:props -->
### List

| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `variant` | `'register'` | no | `'register'` |  |
| `items` | `ListRow[]` | no | `[]` |  |
| `title` | `string` | no |  | Optional section-head title. |
| `count` | `number` | no |  | Count shown right-aligned in the head; defaults to items.length. |
| `columnHeads` | `{ tag?: string; title?: string; date?: string; }` | no |  | Optional column header row above the rows. |

### ListItem

| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `key` | `string` | no |  | Stable key; falls back to array index. |
| `tag` | `string` | no |  | Gutter label, rendered uppercase mono (e.g. a category or status). |
| `tagTitle` | `string` | no |  | Full label for the title="" tooltip when the tag truncates. |
| `leading` | `ReactNode` | no |  | Optional node rendered before the tag text — e.g. a status dot. |
| `title` | `string` | yes |  | Row title (narrative serif). |
| `summary` | `string` | no |  | One or two lines under the title, for rows found by their text, such as search results (#39). |
| `date` | `string` | no |  | Pre-formatted date string, e.g. "28 Apr 2026". |
| `href` | `string` | no |  | Destination. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
List: 11 render sites in 10 files; ListItem: 1 render sites in 1 files, counted by `pnpm ds:usage List`, `pnpm ds:usage ListItem`.
<!-- /generated:calls -->

## Sources

- The register layout: SUG-167.
- Rows without a link: SUG-231.
- Column names: ST-275.
- Summaries: #39, drawn in the #195 vspec.
- `apps/web/src/components/ContentList.jsx` maps content items to rows. Pages with other data, such as the governance roadmap (#157), pass `items` themselves.
