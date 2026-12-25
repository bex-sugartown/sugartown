# SidebarNav contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write SidebarNav`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

SidebarNav is the short vertical list of links that marks where the reader is now.

## Use for

- The sections of a long page: give each item the section's `id`, and the list marks the one in view.
- The pages of one part of the site: pass `activeId`.
- The same list inside Drawer on a small screen.

## Not for

- The column that holds the list: use Sidebar.
- The way back up the site: use Breadcrumb.
- The site's main menu: use Header.
- Links to related content: use Card or a list.

## Variants

| Form | Set by | Result |
|---|---|---|
| Plain (default) | `collapsible` not set | Always open, in a `<nav>` |
| Collapsible | `collapsible` | The list opens and closes under its label; no production caller uses it on 2026-12-25 |

An item with `level: 3` is indented. An item with `external` opens in a new tab and shows an arrow.

Without `activeId`, the list marks the last section whose top has passed a quarter of the way down the window. `activeId={null}` marks nothing. `scrollspyOptions` does not move that line: `rootMargin` changes when the list checks again, and `resetKey` restarts it. No production caller passes it.

## States

| State | A link |
|---|---|
| Hover | Darker, underlined |
| Pressed | Darker, thicker underline |
| Focus | Focus ring |
| Current | Darker and heavier, with a pink bar on its left and `aria-current="location"` |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| Neither `label` nor `ariaLabel` | unenforced: the navigation region has no name (#509) |
| `collapsible` without `label` | unenforced: the toggle has no text |
| `collapsible` with `ariaLabel` | unenforced: ignored, because a collapsible list has no `<nav>` |
| `defaultOpen` without `collapsible` | unenforced: ignored |
| An `external` item as the current one | unenforced: an external link is never marked |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `items` | `SidebarNavItem[]` | no | `[]` | The links, in order. |
| `label` | `string` | no |  | Heading above the list. |
| `activeId` | `string \| null` | no |  | The current item, when the caller decides it. |
| `scrollspyOptions` | `{ rootMargin?: string; resetKey?: string; }` | no |  | Passed to `useScrollspy`. |
| `collapsible` | `boolean` | no | `false` | Puts the list in a `<details>` element, with the label as its summary. |
| `defaultOpen` | `boolean` | no | `true` | Whether a collapsible list starts open. |
| `ariaLabel` | `string` | no |  | Accessible name of the `<nav>`. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
2 render sites in 2 files, counted by `pnpm ds:usage SidebarNav`.
<!-- /generated:calls -->

## Sources


- `apps/web/src/lib/useScrollspy.js`.
- Moved to Components and split from Sidebar: #484.
