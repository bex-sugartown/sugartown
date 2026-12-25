# StatTile contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write StatTile`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

StatTile is the borderless tile that states one number, or one short title, with the label that names it.

## Use for

- A measured figure with its unit and qualifier: `value`, `unit`, `sub`.
- A result with its explanation and source: `value`, `sub`, `body`, `foot`.
- A total split into parts: a Meter with `segments` in the `bar` slot.
- A short list of latest items, each a title and a date: `valueSize="lg"` with `labelColor="brand"`, `foot` and `href`.
- A row of any of these: place the tiles in `Grid spacing="0"`, which draws the lines between them.

## Not for

- Summarising a piece of content with an image, tags or several links: use Card.
- A score rated against thresholds: use ScoreRing.
- A Core Web Vital with its good or poor rating: `CwvSnapshot` in `apps/web` draws its own tile.
- A tile outside a grid that needs its own border: StatTile has none; use Card.
- Rows of comparable records, such as a release history: use Table.

## Variants

None. A tile changes by what it holds, not by kind.

### Modifiers

- Value size: `display` (48px), `2xl` (28px, default), `xl` (22.4px), `lg` (18px). Use one size across a row.
- Label colour: `ink` (default) or `brand`.
- Slots: `chip` takes a Chip, `bar` takes a Meter. `foot` stays at the bottom of the tile, so feet line up across a row.
- `clampBody` cuts the body to two lines, for text whose length the page does not control.
- `className` is for placing the tile in a parent layout, never for restyling it. No production caller passes it, or `chip`, on 2026-12-24.

## States

| State | Look |
|---|---|
| Static | A `<div>`, no response to the pointer |
| Linked (`href`) | The whole tile is one `<a>`; an external address opens in a new tab |
| Hover, linked | Hover background, pink rule on the top edge |
| Focus, linked | Focus ring, drawn inside the tile so a zero-gap grid does not clip it |
| Pressed, linked | Hover look plus the pressed shade; small text takes the default text colour to keep 4.5:1 |
| Loading | Placeholder bars for the label and the value; no link, and no other content |

Forced colours replace the hover rule and pressed shade with 1px and 3px outlines.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `unit` without `value` | unenforced: the unit is not drawn |
| `clampBody` without `body` | unenforced: the prop has no effect |
| `loading` with `href` | unenforced: allowed, the link appears once loading ends |
| A link inside `chip`, `bar` or `foot` when `href` is set | unenforced: it nests one link in another, which is invalid HTML |
| A `value` with no `label` | unenforced: the number has no name |

`pnpm validate:ds-props` checks the props of every render site in `apps/web` except `StatTileSection.jsx`, which passes them through an untyped spread.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `label` | `string` | no |  | Names the number. |
| `labelColor` | `'ink' \| 'brand'` | no | `'ink'` | Label colour: `ink` (default) is the muted text colour, `brand` is pink. |
| `value` | `React.ReactNode` | no |  | The number, or the short title, the tile is about. |
| `valueSize` | `StatTileValueSize` | no | `'2xl'` | Size of the value. |
| `unit` | `string` | no |  | Small suffix after the value, such as `%`. |
| `sub` | `string` | no |  | One mono line under the value that qualifies it. |
| `body` | `string` | no |  | Supporting text. |
| `clampBody` | `boolean` | no | `false` | Cuts `body` to two lines. |
| `chip` | `React.ReactNode` | no |  | Slot under the body for a Chip. |
| `bar` | `React.ReactNode` | no |  | Slot under the chip for a Meter. |
| `foot` | `React.ReactNode` | no |  | Last line, held to the bottom of the tile under a rule: a source or a date. |
| `href` | `string` | no |  | Makes the whole tile one link. |
| `loading` | `boolean` | no | `false` | Draws placeholder bars in place of the label and value, with no link. |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
31 render sites in 8 files, counted by `pnpm ds:usage StatTile`.
<!-- /generated:calls -->

## Sources

- Replaces StatCard, the web Tile and Metric (#476).
- Link states follow the ST-251 interaction contract (`docs/shipped/ST-251-ds-interaction-state-contract.md`).
