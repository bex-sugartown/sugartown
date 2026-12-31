# SectionLabel contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write SectionLabel`, never edit them by hand.

Last verified: 2026-12-28

## Meaning

SectionLabel is the heading row that names a section of a page and separates it with a line.

## Use for

- The heading of a page section, with an optional number and a short note on the right: `folio`.
- The letter that opens each group of an A to Z list: `index`.

## Not for

- The title of a whole page: use PageHeader.
- A line with no heading: use Divider.
- A control that picks a letter: use IndexCell.
- The caption of a form field: use Field, which draws its own label.

## Variants

| Variant | Set by | Drawn as | Semantics |
|---|---|---|---|
| folio (default) | `variant="folio"` or no `variant` | Number and name on the left, title in the centre, kicker on the right, over a 1px line | The title is the heading. With no title, the name is |
| index | `variant="index"` | The title as a 28px pink serif heading, with a 2px line filling the rest of the row | The title is the heading |

At 640px and below the folio row wraps: the title takes its own line, aligned left, with the kicker below it. With no title, number, name and kicker share a line when they fit.

The `index` heading stays 28px at every width: pink on the light page passes contrast as large text only.

`level` sets the heading element, not its size. Pick the level that follows the heading above it. `className` is for placing the row in a parent layout.

## States

None. A SectionLabel is not a control.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `variant="index"` with `number` | `tsc: SectionLabel.typetest.tsx` |
| `variant="index"` with `name` | `tsc: SectionLabel.typetest.tsx` |
| `variant="index"` with `kicker` | `tsc: SectionLabel.typetest.tsx` |
| `variant="index"` without `title` | `tsc: SectionLabel.typetest.tsx` |
| `folio` with neither `title` nor `name` | unenforced: it draws a line with no heading |

`tsc:` rows reach the components in this package and every render site in `apps/web`, `.jsx` included (`pnpm typecheck`, #503). They do not reach this package's own story files, or a prop passed through an untyped spread. In `apps/web` that is `TrustReportSection.jsx`.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `variant` | `'folio' \| 'index'` | no | `'folio'` | `folio` is the three-zone row; `index` is one large letter with a line beside it. |
| `number` | `React.ReactNode` | no |  | Section number, such as "§ 03". A type error when variant is 'index'. |
| `name` | `React.ReactNode` | no |  | Decorative label — becomes the heading when title is absent. A type error when variant is 'index'. |
| `title` | `React.ReactNode` | no |  | The semantic heading text, when present. |
| `kicker` | `React.ReactNode` | no |  | Right-aligned mono kicker text. A type error when variant is 'index'. |
| `level` | `SectionLabelLevel` | no | `'h2'` | Heading level for the title element (or name, when title is absent). |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
54 render sites in 17 files, counted by `pnpm ds:usage SectionLabel`.
<!-- /generated:calls -->

## Sources

- The `index` variant replaces a web-only letter header (#482).
- The lines follow List: 2px opens a section, dotted separates rows, 1px closes the list (#482).
