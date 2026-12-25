# Accordion contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Accordion`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Accordion is the stack of headed panels that a reader opens one at a time to see the detail inside.

## Use for

- Questions and answers, where each reader needs a few of many: `numbered` adds a running number.
- Optional detail that would make the page too long.
- Panels a reader may want to compare: `multi`, so more than one stays open.

## Not for

- Content every reader needs: put it on the page.
- Switching between views of one thing: use SegmentedControl.
- One short aside: use Callout.
- A list of links: use SidebarNav.

## Variants

| Form | Set by | Result |
|---|---|---|
| Single (default) | `multi` not set | Opening one panel closes the other |
| Multiple | `multi` | Each panel opens and closes on its own |
| Numbered | `numbered` | A number before each heading: `numberPrefix`, a dot and two digits, such as Q.01 |

`headingLevel` sets the level of the heading around each question, one below the heading above the accordion (#510). An empty `items` draws nothing. `defaultOpen` lists the panels open at first, by `id`; without `multi`, only the first of them opens. No production caller passes it; it is kept so a page can start with one answer in view (#511).

## States

| State | Heading |
|---|---|
| Closed | Chevron points down; `aria-expanded="false"` |
| Open | Pink chevron points up; `aria-expanded="true"` |
| Hover | Underlined heading, pink chevron |
| Pressed | A shade over the heading |
| Focus | Focus ring |

Each heading holds a button that controls its panel, and the panel is a region named by the heading. A closed panel has no height and is hidden when it finishes closing, so its links leave the Tab order and screen readers do not find the region (#507).

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `numberPrefix` without `numbered` | unenforced: ignored |
| Two items with the same `id` | unenforced: they open and close together |
| Several ids in `defaultOpen` without `multi` | unenforced: only the first opens |
| A `headingLevel` that skips a level on the page | unenforced: the page outline has a gap |
| A link or button inside `trigger` | unenforced: the heading is already a button |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `items` | `AccordionItem[]` | no |  | Array of accordion items. |
| `multi` | `boolean` | no | `false` | Allow multiple items open at once (default: false — single-expand) |
| `defaultOpen` | `string[]` | no | `[]` | Ids of the items open at the start. |
| `numbered` | `boolean` | no | `false` | Render Q.NN prefix column with Cormorant question text |
| `numberPrefix` | `string` | no | `'Q'` | Prefix character for numbered items, e.g. 'Q' → Q.01 |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | no | `3` | Level of the heading around each question: one below the heading above the accordion. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
1 render sites in 1 files, counted by `pnpm ds:usage Accordion`.
<!-- /generated:calls -->

## Sources


- Numbered headings and rules: SUG-99.
- WAI-ARIA Authoring Practices, [Accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/).
