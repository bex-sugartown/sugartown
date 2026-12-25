# Breadcrumb contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Breadcrumb`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Breadcrumb is the trail of links that shows where a page sits in the site and leads back up it.

## Use for

- The way back from a detail or archive page to its parents: one item per level, in order, each with a `label` and an `href`.
- A single link back to the parent, when there is one level: one item with an `href`.
- The page itself, as the last item: leave out its `href`.

## Not for

- The site's main menu: use Header and its navigation.
- The sections of one page, or the pages of one section: use SidebarNav.
- The next and previous item in a series: use ContentNav.
- The steps of a task. Breadcrumb shows a place, not progress.

## Variants

| Form | Set by | Drawn as |
|---|---|---|
| Back link | Every item has an `href` | Links with a slash between them; nothing is marked as the current page |
| Trail with the current page | The last item has no `href` | The same, with the last item as plain text marked `aria-current="page"` |

The first item always starts with a left arrow, which screen readers skip. The whole trail is a `<nav>` named "Breadcrumb". An empty `items` draws nothing. `className` is for placing the trail in a parent layout, and no production caller passes it.

## States

| State | A link in the trail |
|---|---|
| Rest, hover, focus, pressed | Drawn by the stylesheet |
| Current page | Not a link; `aria-current="page"` |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| An item before the last with no `href` | unenforced: it draws as bare text, neither a link nor the current page |
| A parent that has no page, as the last item | unenforced: it is marked as the current page |
| Two Breadcrumbs on one page | unenforced: both navigation regions would have the same name |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `items` | `BreadcrumbItem[]` | yes |  | Ordered trail. |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
30 render sites in 18 files, counted by `pnpm ds:usage Breadcrumb`.
<!-- /generated:calls -->

## Sources


- The last item is the current page only when it has no `href` (SUG-231): the comment in `Breadcrumb.tsx`.
- WAI-ARIA Authoring Practices, [Breadcrumb pattern](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/).
