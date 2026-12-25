# Sidebar contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Sidebar`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Sidebar is the column that runs beside a page's main content.

## Use for

- A page's contents list and related facts: `side="right"`.
- The menu of a section of the site: `side="left"`.

## Not for

- The list of links inside the column: use SidebarNav.
- The panel a small screen shows in its place: use Drawer.
- Content the reader must not miss. Put it in the main column.

## Variants

| Side | The column is | Dividing line | Production use on 2026-12-25 |
|---|---|---|---|
| `right` (default) | Right of the content | On its left edge | Detail pages |
| `left` | Left of the content | On its right edge | Platform pages |

The component sets no width: a detail page gives it a grid column, and on a platform page it fits its content. `aria-label` names the column for screen readers.

## States

| Screen | Result |
|---|---|
| 1024px and wider | The column is drawn |
| Narrower | The column is hidden. The caller draws a ContentsStrip that opens a Drawer with the same content |

A column taller than the window scrolls on its own. The column stays in view while the page scrolls only where the parent stretches it to the height of the content: detail pages do, platform pages do not (#510).

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| A Sidebar without a Drawer in the caller | unenforced: the content cannot be reached on a small screen |
| Two sidebars on one page without a different `aria-label` on each | unenforced: a screen reader cannot tell them apart |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `side` | `SidebarSide` | no | `'right'` | Which side of the content the column is on. |
| `aria-label` | `string` | no |  | Names the column for screen readers. |
| `children` | `React.ReactNode` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
3 render sites in 3 files, counted by `pnpm ds:usage Sidebar`.
<!-- /generated:calls -->

## Sources


- SUG-224 Phase 5. Split from SidebarNav: #484. The two unused small-screen forms were removed in #511.
- Callers: PageSidebar and PlatformSidebar in `apps/web/src/components`.
