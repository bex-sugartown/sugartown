# Citation contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Citation`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Citation is the numbered footnote that ties a claim in the text to its source, drawn as a marker, a note and the zone that holds the notes.

## Use for

- The number beside a claim: CitationMarker with its `index`.
- The source that number points to: CitationNote with the same `index`, and the source as `children`.
- All the notes of one page or card, at its end: one CitationZone around them.

## Not for

- A link to more reading: use a link in the text.
- An explanation of a term: link the glossary entry.
- An aside from the author: use Callout.
- The attribution of a quotation: name the source in the text.

## Variants

| Part | Drawn as | Goes in |
|---|---|---|
| `CitationMarker` | A small `[n]` above the line, linked to its note | Body text, straight after the claim |
| `CitationNote` | `[n]`, the source, and an arrow back to the marker | CitationZone |
| `CitationZone` | A dashed rule with the notes below it, as a section named "Footnotes" | The end of the content that cites |

The marker and the note find each other by `index`: the note's id is `st-citation-{index}` and the marker's is `cite-ref-{index}`. Where a page has several lists that each count from 1, such as cards, give each list its own `idPrefix`, the same on its markers and notes (#510).

## States

The marker and the back arrow are links, with hover, pressed and focus looks. The note and the zone have none.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| CitationMarker with no CitationNote of the same `index` | unenforced: the link goes nowhere |
| Two notes with the same `index` and `idPrefix` on one page | unenforced: they share an id, so both markers go to the first |
| Two markers with the same `index` and `idPrefix` on one page | unenforced: they share an id, so the back arrow goes to the first |
| A different `idPrefix` on a marker and its note | unenforced: both links go nowhere |
| CitationNote outside CitationZone | unenforced: the note loses its named section |

## Props

<!-- generated:props -->
### CitationMarker

| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `index` | `number` | yes |  | The citation number, e.g. 1 |
| `idPrefix` | `string` | no |  | Keeps ids apart when one page has several numbered lists. |

### CitationNote

| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `index` | `number` | yes |  | The citation number, e.g. 1 |
| `idPrefix` | `string` | no |  | The same value as on the marker (#510). |
| `children` | `React.ReactNode` | yes |  | The footnote text content |

### CitationZone

| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `children` | `React.ReactNode` | yes |  | CitationNote items |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
CitationMarker: 12 render sites in 5 files; CitationNote: 15 render sites in 8 files; CitationZone: 12 render sites in 8 files, counted by `pnpm ds:usage CitationMarker`, `pnpm ds:usage CitationNote`, `pnpm ds:usage CitationZone`.
<!-- /generated:calls -->

## Sources


- The back arrow: ST-151.
- The zone is a named `<section>`, not `doc-endnotes`: #84, #164, and the comment in `Citation.tsx`.
