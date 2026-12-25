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

`mobileStyle` says what happens on a screen narrower than `breakpoint`.

| Mobile style | On a small screen | Production use on 2026-12-25 |
|---|---|---|
| `appendix` (default) | Below the content, with a rule above it and a toggle | None |
| `strip` | A full-width toggle, for use above the content | None |
| `drawer` | Hidden. The caller draws a ContentsStrip that opens a Drawer with the same content | Both callers |

`side` puts the dividing line on the edge that faces the content: `right` draws it on the left. `breakpoint` is where the column appears: `lg` (default) at 1024px, `md` at 768px. No production caller uses `md`. At `lg` the component sets no width: a detail page gives it a grid column, and on a platform page it fits its content. At `md` the column is 220px wide.

`label` is the toggle's text, so it shows only on a small screen in `appendix` and `strip`. `aria-label` names the column for screen readers. No production caller passes `className`.

## States

On a small screen, `appendix` and `strip` show a toggle that opens and closes the column, which starts open; `drawer` hides the column. Above the breakpoint there is no toggle. A column taller than the window scrolls on its own. The column stays in view while the page scrolls only where the parent stretches it to the height of the content: detail pages do, platform pages do not (#510).

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `mobileStyle="drawer"` without a Drawer in the caller | unenforced: the content cannot be reached on a small screen |
| `appendix` or `strip` without `label` | unenforced: the toggle has no name |
| Two sidebars on one page without a different `aria-label` on each | unenforced: a screen reader cannot tell them apart |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `label` | `React.ReactNode` | no |  | Mobile toggle label ("On this page", "Platform", etc.) |
| `side` | `SidebarSide` | no | `'right'` | Which edge gets the border on desktop. |
| `breakpoint` | `SidebarBreakpoint` | no | `'lg'` | When the rail activates. |
| `mobileStyle` | `SidebarMobileStyle` | no | `'appendix'` | appendix: flows below content with border-top (article/node sidebars, default) strip: full-width disclosure above content with border-bottom (nav rails) drawer: hidden on mobile; caller renders ContentsStrip + Drawer instead |
| `aria-label` | `string` | no |  |  |
| `className` | `string` | no |  |  |
| `children` | `React.ReactNode` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
8 render sites in 3 files, counted by `pnpm ds:usage Sidebar`.
<!-- /generated:calls -->

## Sources


- SUG-224 Phase 5. Split from SidebarNav: #484.
- Callers: PageSidebar and PlatformSidebar in `apps/web/src/components`.
