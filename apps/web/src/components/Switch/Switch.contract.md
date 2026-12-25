# Switch contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Switch`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Switch is the sliding control, with its label, that turns one setting on or off at once.

## Use for

- A setting that takes effect when it is touched, such as a cookie choice: `label` names the setting, and `hint` says what it does.

## Not for

- An answer that is sent with a form: use Checkbox.
- A choice between two named things, such as Mobile and Desktop: use SegmentedControl.
- A toggle shown as an icon: use IconButton with `selected`.

## Variants

| Form | Set by | Look |
|---|---|---|
| Label only | `label` | The label on the left and the switch on the right, across the full width of the parent |
| With a hint | `hint` | A smaller line below the label |

A click anywhere on the row turns the switch. The hint is inside the label, so it is part of the name that a screen reader says. Any other prop goes to the `<input>`: `checked` with `onChange` when the caller holds the value, or `defaultChecked` when it does not, and `name`, `value`, `required` and `disabled`. `className` goes on the row, for placement in a parent layout.

No page uses Switch on 2026-12-25. It is kept because it is the only control for a setting that takes effect at once (#506).

## States

| State | Look |
|---|---|
| Off | Outlined track, square knob on the left |
| On | Track filled in the focus colour, white knob on the right |
| Focus | A pale ring around the track, not the site's focus ring (#510) |
| Disabled | The track at half opacity with the "not allowed" pointer; the label does not change (#510) |

It is a checkbox with `role="switch"`, so a screen reader says on or off. Space turns it.

In forced colours (Windows high contrast) the knob and the fill are not drawn, so on and off look the same. Seen in Chromium on 2026-12-25 (#510).

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| No `label`, and no `aria-label` | unenforced: the switch has no name |
| `checked` without `onChange` | unenforced: React warns, and the reader cannot change it |
| A label that names a state, such as "Notifications off" | unenforced: it reads as wrong when the switch turns |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `label` | `ReactNode` | no |  | Text on the left. |
| `hint` | `ReactNode` | no |  | A smaller line under the label. |
| `className` | `string` | no | `''` | On the row, for placement in a parent layout. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
9 render sites in 1 files, counted by `pnpm ds:usage Switch`.
<!-- /generated:calls -->

## Sources

- SUG-174.
- Kept with no production use: #506.
- WAI-ARIA Authoring Practices, [Switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/).
