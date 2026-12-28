# Chip contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Hand-written sections are Meaning, Use for, Not for, Variants, States, Forbidden combinations and Sources. Props and Call sites are generated: run `pnpm validate:contracts -- --write Chip`, never edit them by hand.

Last verified: 2026-12-28

## Meaning

Chip is the small label that names a thing, or lets a reader pick it, in a row, a filter or a card header.

## Use for

- A static label or data value: a Tag with no `href` or `onClick`.
- A status word, with an optional colour dot: a Badge.
- A filter, a toggle, or a link to a taxonomy page: a Tag with `onClick` or `href`.
- A trigger that opens a drawer or menu: a Tag with `onClick` and `aria-expanded`.
- A label laid over an image: `tone="inverse"` with `size="fluid"`.

## Not for

- An action such as Save or Submit: use Button.
- An icon-only control: use IconButton.
- One choice among several shown as a joined bar: use SegmentedControl, which is built on Chip.
- A status that must look clickable: a Badge is never interactive; use a Tag.
- Meaning carried by colour alone: the label carries the meaning, the dot only tells items apart.

## Variants

### Tag: `variant="tag"`

Anything selectable, or a plain label. `variant` is required: a chip always says which job it does (#511).

| Job | Element | At rest | Selected | Semantics |
|---|---|---|---|---|
| Static | `<span>` | Neutral mono, hairline border | none | No role. |
| Link | `<a>` (`href`) | Neutral mono, text-colour border | solid fill (`isActive`), with `aria-current` | Link. |
| Button | `<button>` (`onClick`) | Neutral mono, text-colour border | solid fill (`isActive`) | `aria-pressed`, or `aria-expanded` for a drawer trigger. |

The text-colour border is the one resting cue that tells an interactive chip from a static one.

### Badge: `variant="badge"`

Static, a `<span>`. Its `aria-label` is drawn as hidden text, because a plain span cannot take one (#510). Uppercase bold, an outlined label with an optional colour dot. It is never a control.

### Modifiers on both variants

- Colour dot: `color` takes a preset (`pink`, `seafoam`, `lime`, `violet`, `amber`, `grey`) or any CSS colour, and a dot renders whenever it is set. `dotStyle` is `solid` (default) or `outline`, a hollow ring.
- Icon: `icon` takes a node such as a lucide icon; `iconPosition` is `start` (default) or `end`.
- Size: `sm`, `md` (default), or `fluid` (type sized from the container, for labels over an image).

## States

| State | Tag static | Tag link or button | Badge |
|---|---|---|---|
| Rest | hairline border | text-colour border | hairline border |
| Hover | none | pink border and glow, 1px lift unless `lift={false}` or the chip is selected | none |
| Focus | none | focus ring | none |
| Pressed | none | pressed shade | none |
| Selected | none | solid reversed fill (`isActive`) | none |

Hover, pressed, selected and focus follow the ST-251 interaction contract (`docs/shipped/ST-251-ds-interaction-state-contract.md`).

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| No `variant` | `tsc: Chip.typetest.tsx` |
| Badge with `href` | `tsc: Chip.typetest.tsx` |
| Badge with `onClick` | `tsc: Chip.typetest.tsx` |
| Badge with `role="radio"` | `tsc: Chip.typetest.tsx` |
| Badge with `aria-current` | `tsc: Chip.typetest.tsx` |
| Badge with `aria-controls` | `tsc: Chip.typetest.tsx` |
| `dotStyle` without `color` | unenforced: the prop has no effect and no error |
| `aria-expanded` or `aria-controls` without `onClick` | unenforced: documented in the prop comment only |
| `isActive` on a Badge or a static Tag | unenforced: it draws the selected fill on something nobody can select |
| Any `aria-*` prop not in the table below | unenforced: outside `apps/web`, where `pnpm validate:ds-props` checks it (#510) |
| `tone="inverse"` on a `md` chip | unenforced: designed for `size="fluid"` over an image |

`tsc:` rows reach the components in this package and every render site in `apps/web`, `.jsx` included (`pnpm typecheck`, #503). They do not reach this package's own story files, or a prop passed through an untyped spread. In `apps/web` those are `TrustReportSection.jsx` and `GovernancePage.jsx`.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `variant` | `'badge' \| 'tag'` | yes |  | Badge (SUG-88): static, uppercase, an outline with an optional colour dot. |
| `href` | `string` | no |  | When provided, the chip renders as a link. A type error when variant is 'badge'. |
| `onClick` | `() => void` | no |  | When provided (and no href), the chip renders as a <button>. A type error when variant is 'badge'. |
| `role` | `'radio'` | no |  | Radio semantics for a chip inside a radio group (SegmentedControl, ST-425). A type error when variant is 'badge'. |
| `aria-checked` | `boolean` | no |  | A type error when variant is 'badge'. |
| `tabIndex` | `number` | no |  | Roving tabindex for a radio group: 0 for the checked option, -1 for the rest. A type error when variant is 'badge'. |
| `aria-current` | `'page'` | no |  | Marks a link chip as the current item in its group (SegmentedControl passes "page", ST-425). A type error when variant is 'badge'. |
| `aria-controls` | `string` | no |  | Id of the drawer or popover the chip opens. A type error when variant is 'badge'. |
| `label` | `string` | no |  | Text label displayed inside the chip |
| `children` | `React.ReactNode` | no |  | Child content. |
| `color` | `string` | no |  | A colour for the chip's dot. |
| `dotStyle` | `ChipDotStyle` | no | `'solid'` | How the dot is drawn: `solid` (default) or `outline`, a hollow ring. |
| `icon` | `React.ReactNode` | no |  | An icon beside the label, sized to the text. |
| `iconPosition` | `ChipIconPosition` | no | `'start'` | Which side of the label the icon sits on. |
| `isActive` | `boolean` | no | `false` | Selected state — a solid reversed chip (text colour as fill, canvas as label). |
| `size` | `'sm' \| 'md' \| 'fluid'` | no | `'md'` | Size variant. |
| `tone` | `'inverse'` | no |  | Dark fill with white text, for chips laid over an image (ST-181). |
| `lift` | `boolean` | no | `true` | Whether hover lifts the chip 1px. |
| `className` | `string` | no |  | Extra class names (for external layout overrides) |
| `aria-label` | `string` | no |  | Accessible label when the visible text alone is insufficient. |
| `aria-expanded` | `boolean` | no |  | For a chip that opens a drawer or menu (ST-228). |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
102 render sites in 30 files, counted by `pnpm ds:usage Chip`.
<!-- /generated:calls -->

## Sources

- Vitaly Friedman, [Badges vs. Pills vs. Chips vs. Tags](https://www.linkedin.com/pulse/badges-vs-pills-chips-tags-vitaly-friedman-uo8ie/), LinkedIn, 2025-04-01. Pink Moon follows this where the sources differ.
- Alex Chung, [UX Drill 01: Tags, Badges, and Chips](https://medium.com/@alexisyehachung/ux-drill-01-d69a1069945e), Medium, 2024-05-15.
- Decisions and the full comparison: `docs/shipped/ST-361-chip-badge-and-tag-audit.md`.
