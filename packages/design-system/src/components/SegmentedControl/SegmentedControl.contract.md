# SegmentedControl contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write SegmentedControl`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

SegmentedControl is the group of options, joined for `chip` and spaced for `icon`, that switches one value or one view, built from Chip or IconButton so each option keeps their states.

## Use for

- A short set of mutually exclusive options such as sort order or mobile and desktop: `variant="chip"`.
- Layout switches shown as icons such as grid, list and graph: `variant="icon"`.
- A set of views that are pages: give options an `href`; the group is then a `group` of links, not a radio group.
- A sort toggle that shows direction: `activeDirection` on the active option (chip only).

## Not for

- A filter where several options can be on at once: use selectable Chips.
- A single action: use Button.

## Variants

| Variant | Built from | Job |
|---|---|---|
| `chip` (default) | Chip `tag`, `sm`, no lift | Text options, optional icon and direction |
| `icon` | IconButton | Icon-only options; each needs an accessible name |

Options with an `href` and options without can be mixed, as both view switches do: the first are links, the rest are buttons with `aria-pressed`. `onChange` does not run for an option with an `href`.

Without `aria-label` the group is named "View options", so pass one when a page has two. No production caller passes `iconPosition` on 2026-12-25.

## States

| State | Look |
|---|---|
| Option at rest | The Chip or IconButton at rest |
| Active option | `isActive` on a Chip, `selected` on an IconButton; a radio reports `aria-checked`, a link `aria-current="page"` |
| Keyboard | Radio groups: arrow keys select and move focus, with a roving tabindex. Link groups: arrows are off |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `activeDirection` or `iconPosition` with `variant="icon"` | unenforced: both apply to `chip` only and are ignored |
| An option with neither `label` nor `ariaLabel` | unenforced: the option has no accessible name |
| A `value` that matches no option | unenforced: the keyboard cannot reach a radio group (#510) |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `options` | `SegmentOption[]` | yes |  |  |
| `value` | `string` | yes |  |  |
| `onChange` | `(value: string) => void` | yes |  |  |
| `variant` | `'chip' \| 'icon'` | no | `'chip'` | "chip" — joined Chips with text labels (default; CWV mobile/desktop toggle, archive sort) "icon" — spaced IconButtons (archive grid/list/graph toggle) |
| `aria-label` | `string` | no | `'View options'` | Accessible label for the control group |
| `activeDirection` | `'asc' \| 'desc'` | no |  | Sort direction of the active option ("chip" only). |
| `iconPosition` | `'start' \| 'end'` | no | `'start'` | Which side of the label an option's icon sits on ("chip" only). |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
5 render sites in 4 files, counted by `pnpm ds:usage SegmentedControl`.
<!-- /generated:calls -->

## Sources

- Rebuilt on Chip in #425; Chip's contract (`Chip.contract.md`) governs each option's states.
- Selection follows focus (#430).
