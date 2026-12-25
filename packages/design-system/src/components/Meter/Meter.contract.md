# Meter contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Meter`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Meter is the thin horizontal bar that shows a measured amount against its range, or a total split into its parts.

## Use for

- One value in a known range, such as a score out of 10: `value` with `min` and `max`.
- A total split into named parts, such as tokens by layer: `segments`.
- The `bar` slot of a StatTile.

## Not for

- A task that is under way: that is progress, which has its own role (`progressbar`).
- A score rated good, fair or poor: use ScoreRing.
- Values that do not add up to one whole: use Table.

## Variants

| Form | Set by | Drawn as | Semantics |
|---|---|---|---|
| Single value | `value` | Visible label, a track with a pink fill, and the percentage when `showValue` is set | `role="meter"` with its value, minimum and maximum |
| Segmented | `segments` | A bar of coloured parts with a legend below it; no visible label | `role="img"`, named by the label and every part with its value, because `meter` allows one value only |

The legend of a segmented bar is always drawn: colour alone does not name a part.

Both production callers use `segments`; the single-value form has none on 2026-12-24. `className` is for placing the Meter in a parent layout, and no production caller passes it.

## States

None. A Meter is not a control. A value outside its range is drawn at the nearest end.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `segments` with `value` | `tsc: Meter.typetest.tsx` |
| `segments` with `min` | `tsc: Meter.typetest.tsx` |
| `segments` with `max` | `tsc: Meter.typetest.tsx` |
| `segments` with `showValue` | `tsc: Meter.typetest.tsx` |
| Neither `value` nor `segments` | `tsc: Meter.typetest.tsx` |
| Two segments with the same `label` | unenforced: a reader cannot tell them apart |
| `min` equal to `max` | unenforced: the percentage cannot be worked out |

`tsc:` rows reach the components in this package (`pnpm typecheck`) and every render site in `apps/web`, `.jsx` included (`pnpm validate:ds-props`, #473). They do not reach this package's own story files, or a prop passed through an untyped spread.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `value` | `number` | no |  | Current value. |
| `min` | `number` | no | `0` | Minimum value. |
| `max` | `number` | no | `100` | Maximum value. |
| `showValue` | `boolean` | no | `false` | Whether to show the percentage as text. |
| `segments` | `MeterSegment[]` | no |  | The parts of the whole. |
| `label` | `string` | yes |  | Accessible name, required for screen readers. |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
10 render sites in 4 files, counted by `pnpm ds:usage Meter`.
<!-- /generated:calls -->

## Sources

- The segmented form moved here from the web Tile (#476).
- WAI-ARIA 1.2, [meter role](https://www.w3.org/TR/wai-aria-1.2/#meter).
