# Chip

One component, four jobs. A chip's job decides its `variant`, its element and how it rests, so a reader can tell a static label from a control without hovering.

Rules follow two sources, both read 2026-12-14. Where they disagree, Pink Moon follows Friedman. Decisions and the full comparison are in `docs/shipped/ST-361-chip-badge-and-tag-audit.md`.

- Vitaly Friedman, [Badges vs. Pills vs. Chips vs. Tags](https://www.linkedin.com/pulse/badges-vs-pills-chips-tags-vitaly-friedman-uo8ie/), LinkedIn, 2025-04-01. A badge is always static. A tag is static (display, data) or interactive (filter, selection). Static and interactive must look different. Name by job.
- Alex Chung, [UX Drill 01: Tags, Badges, and Chips](https://medium.com/@alexisyehachung/ux-drill-01-d69a1069945e), Medium, 2024-05-15. A badge is a count or status. Chips are interactive. Filter chips need selected and unselected states.

Glossary: [Badge](/glossary/badge), [Chip](/glossary/chip), [Tag](/glossary/tag).

## The four jobs

| Job | `variant` | Element | At rest | Selected | Semantics |
|---|---|---|---|---|---|
| Status badge | `badge` | `<span>` | Uppercase bold, status dot plus word, hairline border | none | No role. The word carries the meaning; the dot is `aria-hidden`. |
| Display tag (a label, an abbreviation, a data value) | `tag`, no `href` | `<span>` | Neutral mono, hairline border | none | No role. |
| Link tag | `tag` + `href` | `<a>` | Neutral mono, **text-colour border** (the resting cue) | n/a | Link. |
| Filter chip | `filter` + `onClick` | `<button>` | Uppercase mono, optional dot, **text-colour border** | solid fill (`isActive`) | `aria-pressed`. |

A menu chip (opens a drawer or menu) is a default chip, no `variant`, with `onClick` and `aria-expanded`. It carries the same resting cue.

**A badge cannot be interactive.** `href` and `onClick` on `variant="badge"` are a TypeScript error. A control that carries a status dot is a filter chip.

**The resting cue is the one thing that tells an interactive chip from a static one.** Hover, pressed, selected and focus are the ST-251 interaction contract (`docs/shipped/ST-251-ds-interaction-state-contract.md`) and do not change.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'badge' \| 'tag' \| 'filter'` | none | The job. Omit for the default chip (menu chips). |
| `label` | `string` | none | Visible text. `children` wins when both are set. |
| `children` | `ReactNode` | none | Takes precedence over `label`. Use for an icon or a count beside the text (ST-228). |
| `href` | `string` | none | Renders `<a>` through the DS link seam. Not allowed on `variant="badge"`. |
| `onClick` | `() => void` | none | Renders `<button>`. Not allowed on `variant="badge"`. |
| `isActive` | `boolean` | `false` | Selected: solid fill, canvas-coloured label. Sets `aria-pressed` on a button. |
| `aria-expanded` | `boolean` | none | For a chip that opens a drawer or menu. Reported in place of `aria-pressed`. |
| `status` | `ChipStatus` | none | Dot colour for `variant="badge"`. |
| `color` | `'pink' \| 'seafoam' \| 'lime' \| 'violet' \| 'amber' \| 'grey'` | none | Opt-in tint. Chips without it are neutral. |
| `colorHex` | `string` | none | Hex tint; wins over `color`. |
| `dotColor` | `string` | none | Hex for the leading dot (a project colour). |
| `size` | `'sm' \| 'md' \| 'fluid'` | `'md'` | `fluid` sizes type from the container (ST-181, MediaLabel). |
| `tone` | `'inverse'` | none | Dark fill for a chip over an image. |
| `className` | `string` | none | Layout overrides only. |
| `aria-label` | `string` | none | Accessible name when the visible text is not enough. |
| `featured` | `boolean` | none | Deprecated. No effect since ST-150. |

## Touch targets and spacing

| Size | Font size | Min height |
|---|---|---|
| `md` | `0.75rem` | 28px |
| `sm` | `0.7rem` | 24px |

Both meet WCAG 2.2 SC 2.5.8 (24px). Friedman recommends 48px on mobile and 8px between interactive items; Pink Moon keeps the 24px floor and puts `--st-space-2` (8px) between chips in a row. Raising touch targets to 44 to 48px is not done (ST-361 decision 4).

## Dismissible filter tags

Not built. FilterBar's options are native checkboxes and no active-filter chips exist, so a remove control would add a surface rather than fix one (ST-361 decision 3). If one is built, the remove control is its own `<button>` named "Remove {label}", not a clickable × inside the label.

## Tokens consumed

| Token | Usage |
|---|---|
| `--st-chip-border` | Static chip hairline |
| `--st-color-text-default` | Interactive resting border; selected fill |
| `--st-color-pink`, `--st-state-hover-glow` | Hover (ST-251) |
| `--st-state-pressed-shade` | Pressed (ST-251) |
| `--st-focus-ring`, `--st-focus-ring-offset` | Focus ring |
| `--st-chip-tag-bg`, `--st-chip-fg`, `--st-chip-bg` | Chassis |
| `--st-chip-inverse-bg`, `--st-chip-inverse-fg` | `tone="inverse"` |
| `--st-chip-dot-size`, `--st-chip-dot-*` | Status dot |

## Examples

```tsx
// Status badge (static)
<Chip variant="badge" status="evergreen" label="Evergreen" />

// Display tag
<Chip variant="tag" label="A11Y" />

// Link tag
<Chip variant="tag" label="Design systems" href="/tags/design-systems" />

// Filter chip (toggle)
<Chip variant="filter" label="Governance" dotColor="#2bd4aa" onClick={toggle} isActive={selected} />

// Menu chip
<Chip onClick={open} aria-expanded={isOpen} aria-label="Open filters">Filters</Chip>

// Type error: a badge is never a control
<Chip variant="badge" href="/x" label="Nope" />
```
