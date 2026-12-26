# Chip

One component, two variants. A chip's job decides its `variant`, its element and how it rests, so a reader can tell a static label from a control without hovering.

Rules follow two sources, both read 2026-12-14. Where they disagree, Pink Moon follows Friedman. Decisions and the full comparison are in `docs/shipped/ST-361-chip-badge-and-tag-audit.md`.

- Vitaly Friedman, [Badges vs. Pills vs. Chips vs. Tags](https://www.linkedin.com/pulse/badges-vs-pills-chips-tags-vitaly-friedman-uo8ie/), LinkedIn, 2025-04-01. A badge is always static. A tag is static (display, data) or interactive (filter, selection). Static and interactive must look different. Name by job.
- Alex Chung, [UX Drill 01: Tags, Badges, and Chips](https://medium.com/@alexisyehachung/ux-drill-01-d69a1069945e), Medium, 2024-05-15. A badge is a count or status. Chips are interactive. Filter chips need selected and unselected states.

Glossary: [Badge](/glossary/badge), [Chip](/glossary/chip), [Tag](/glossary/tag).

## Tag and Badge

A **Tag** is anything selectable, or a plain label. A **Badge** is always static. Static and interactive look different at rest.

| Job | `variant` | Element | At rest | Selected | Semantics |
|---|---|---|---|---|---|
| Badge | `badge` | `<span>` | Uppercase bold, hairline border, optional colour dot | none | No role. The word carries the meaning; the dot is `aria-hidden`. |
| Tag, static | `tag`, no `href` or `onClick` | `<span>` | Neutral mono, hairline border | none | No role. |
| Tag, link | `tag` + `href` | `<a>` | Neutral mono, **text-colour border** (the resting cue) | n/a | Link. |
| Tag, button | `tag` + `onClick` | `<button>` | Neutral mono, **text-colour border** | solid fill (`isActive`) | `aria-pressed`, or `aria-expanded` for a drawer trigger. |

Modifiers on a Tag or Badge: a colour dot (`color`, `dotStyle`) and an icon (`icon`, `iconPosition`).

**A badge cannot be interactive.** `href` and `onClick` on `variant="badge"` are a TypeScript error. A control that needs a dot is a Tag with `color`.

**The resting cue is the one thing that tells an interactive chip from a static one.** Hover, pressed, selected and focus are the ST-251 interaction contract (`docs/shipped/ST-251-ds-interaction-state-contract.md`) and do not change.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'badge' \| 'tag'` | required | The job: `badge` is a static status, `tag` a label or anything selectable. |
| `label` | `string` | none | Visible text. `children` wins when both are set. |
| `children` | `ReactNode` | none | Takes precedence over `label`. |
| `href` | `string` | none | Renders `<a>` through the DS link seam. Not allowed on `variant="badge"`. |
| `onClick` | `() => void` | none | Renders `<button>`. Not allowed on `variant="badge"`. |
| `isActive` | `boolean` | `false` | Selected: solid fill, canvas-coloured label. Sets `aria-pressed` on a button. |
| `aria-expanded` | `boolean` | none | For a chip that opens a drawer or menu. Reported in place of `aria-pressed`. |
| `color` | preset name or CSS colour | none | Renders a dot in this colour. Presets: `pink`, `seafoam`, `lime`, `violet`, `amber`, `grey`. No `color`, no dot. |
| `dotStyle` | `'solid' \| 'outline'` | `'solid'` | `outline` draws the dot as a hollow ring. Both are 8px across. |
| `icon` | `ReactNode` | none | An icon beside the label, sized to the text. Pass a lucide icon. |
| `iconPosition` | `'start' \| 'end'` | `'start'` | Which side of the label the icon sits on. |
| `size` | `'sm' \| 'md' \| 'fluid'` | `'md'` | `fluid` sizes type from the container (ST-181, MediaLabel). |
| `tone` | `'inverse'` | none | Dark fill for a chip over an image. |
| `className` | `string` | none | Layout overrides only. |
| `aria-label` | `string` | none | Accessible name when the visible text is not enough. |

Removed in ST-424: `variant="filter"`, `status`, `dotColor`.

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
| `--st-chip-dot-size` | Dot size |
| `--st-color-border-strong` | Ring around a solid colour dot |

## Examples

```tsx
// Badge, static, with a colour dot
<Chip variant="badge" color="pink" label="Evergreen" />

// Badge, hollow dot
<Chip variant="badge" color="pink" dotStyle="outline" label="Draft" />

// Static tag
<Chip variant="tag" label="A11Y" />

// Link tag
<Chip variant="tag" label="Design systems" href="/tags/design-systems" />

// Toggle tag with a colour dot
<Chip variant="tag" label="Governance" color="#2bd4aa" onClick={toggle} isActive={selected} />

// Drawer trigger: a tag with an icon
<Chip variant="tag" icon={<ListFilter />} onClick={open} aria-expanded={isOpen}>Filters</Chip>

// Type error: a badge is never a control
<Chip variant="badge" href="/x" label="Nope" />
```
