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
| Region (default) | `label` or `ariaLabel` | The list in its own named `<nav>` |
| Nested | `nested` | The list only, for a caller that draws its own named `<nav>` around several lists |

A link to another page changes the page without reloading the site. An item with `level: 3` is indented. An item with `external` opens in a new tab and shows an arrow.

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
| None of `label`, `ariaLabel` and `nested` | unenforced: typed, but nothing type-checks `apps/web` yet (#510); the region has no name |
| `nested` with `label` or `ariaLabel` | unenforced: typed, but nothing type-checks `apps/web` yet (#510); the name is ignored |
| `nested` outside a named `<nav>` | unenforced: the list is in no navigation region |
| An `external` item as the current one | unenforced: an external link is never marked |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `items` | `SidebarNavItem[]` | no | `[]` | The links, in order. |
| `activeId` | `string \| null` | no |  | The current item, when the caller decides it. |
| `scrollspyOptions` | `{ rootMargin?: string; resetKey?: string; }` | no |  | Passed to `useScrollspy`. |
| `label` | `string` | no |  | Heading above the list. |
| `ariaLabel` | `string` | no |  | Accessible name of the `<nav>`. |
| `nested` | `false \| true` | no | `false` | The list sits inside the caller's own named `<nav>`, so it draws none. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
3 render sites in 3 files, counted by `pnpm ds:usage SidebarNav`.
<!-- /generated:calls -->

## Sources


- `apps/web/src/lib/useScrollspy.js`.
- Moved to Components and split from Sidebar: #484.
- `nested` added, the collapsible form removed: #509.
