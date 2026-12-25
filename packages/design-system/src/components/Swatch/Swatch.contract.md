# Swatch contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Swatch`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Swatch is the small square of colour that sits beside the name of what the colour stands for.

## Use for

- A value that has a colour elsewhere on the page, such as a priority in a table.
- A key that explains the colours of a chart. No page does this on 2026-12-25: Meter and the knowledge graph draw their own keys.

## Not for

- A label that is a tag, a filter or a status: use Chip, which takes a colour too.
- A colour with no name beside it. Colour alone says nothing to many readers.
- A measured amount: use Meter.

## Variants

| Form | Set by | Look |
|---|---|---|
| Filled | `color` is a CSS colour | A solid square |
| Empty | `color` is `null` | An outlined square, for "none" |

The label keeps the text colour, so it stays readable whatever the square's colour. `size` is the square's width in pixels, 8 by default; no production caller passes it or `className`.

## States

None. A Swatch is not a control. Screen readers hear the label and skip the square.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| Two values with the same colour in one set | unenforced: only the label tells them apart |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `color` | `string \| null` | yes |  | CSS color value for the swatch dot. |
| `label` | `string` | yes |  | Text label rendered beside the swatch. |
| `size` | `number` | no | `8` | Swatch square size in px. |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
111 render sites in 4 files, counted by `pnpm ds:usage Swatch`.
<!-- /generated:calls -->

## Sources


- The label's colour: ST-270.
- Caller: the roadmap table in `apps/web/src/pages/platform/GovernancePage.jsx`.
