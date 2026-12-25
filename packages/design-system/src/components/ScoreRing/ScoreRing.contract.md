# ScoreRing contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write ScoreRing`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

ScoreRing is the dial that shows a score out of 100 and rates it good, fair or poor by colour.

## Use for

- A Lighthouse score, with `label` naming what was scored.
- A few such scores side by side, for comparison.

## Not for

- A measure that is not out of 100, or has no good and poor: use Meter.
- The parts of a total: use Meter with `segments`.
- A count or an amount: use StatTile.
- A score that was not measured. A missing score is not a zero: say that there is no data.

## Variants

The rating follows from `score`. `category` overrides it.

| Rating | Score | Look |
|---|---|---|
| `good` | 90 and above | Green |
| `warn` | 50 to 89 | Amber |
| `poor` | Below 50 | Maroon, or pink in the dark theme |

A score is rounded, and held between 0 and 100. `size` sets the ring's width and height and `strokeWidth` its line; the number and the label keep their type size. `size`, `strokeWidth`, `category` and `className` have no production caller on 2026-12-25.

## States

The ring fills and the number counts up the first time it is on screen. A changed score counts up again from 0. Until the ring is on screen its number is 0, for screen readers too. With reduced motion set, both are drawn at once. A ScoreRing is not a control: a screen reader hears the number and then the label, and not the rating.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| ScoreRing without `label` | unenforced: the number stands alone, with nothing to say what it scores |
| `category` that contradicts the score | unenforced: the colour would mislead |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `score` | `number` | yes |  | 0–100 Lighthouse score |
| `label` | `string` | no |  | Metric label rendered below the score (e.g. "Performance") |
| `size` | `number` | no | `96` | Width and height of the ring in px. |
| `strokeWidth` | `number` | no | `8` | Stroke width of the arc. |
| `category` | `ScoreCategory` | no |  | Override the derived color category |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
7 render sites in 2 files, counted by `pnpm ds:usage ScoreRing`.
<!-- /generated:calls -->

## Sources


- `scoreCategory` in `ScoreRing.tsx`.
- Bands: [Lighthouse performance scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring).
