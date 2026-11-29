# Platform comparison template

**Use this layout for any "same job, different platform" comparison:** CMS (done, ST-177), then PIM and DAM. Written 2026-11-29 from the ST-177 CMS comparison.

## Layout

One FigJam board, Pink Moon light, three sections stacked top to bottom.

| Section | What it shows | FigJam node |
|---|---|---|
| Title and meta | Board title, then one line: what is compared, the date it was checked, draft or published | Text |
| 1 · One job, N implementations | One column per platform: header, an authoring lane (model box, editor box), a delivery lane (three boxes, top to bottom), all chains ending at one shared end node. Stroke shows who runs each box: pink for the vendor, ink for you, grey for authoring | Section, shapes with text, connectors |
| 2 · Same job, different name | Table: one row per job, one column per platform, the platform's own name for that job | Section, table |
| 3 · Where they genuinely differ | Table: the rows where platforms really differ | Section, table |
| Footnote | Check date, where the sources are, what ANALOGY means, any vendor recommendation the reader needs | Text |

Sizes: columns 440px with 40px gutters, table label column 320px, text 16px, section titles 40px, board title 64px. The colour and font mapping is in the ST-177 vspec, section 10 (`docs/drafts/ST-177/`, local; copied to `docs/shipped/` at close-out).

## Row set, CMS version

**Same job (9):**

1. Structured content model
2. Reuse by reference
3. Governed UI baseline (ANALOGY)
4. Page structure control (ANALOGY)
5. Rich text
6. In-context preview and editing
7. Draft, review, publish
8. Query the content over an API
9. Cache at the edge

**Differ (4):**

1. Where the model is defined
2. Who can change the model and who reviews it
3. How far the editor UI bends
4. Who runs delivery

## Adapting it for PIM or DAM

1. **Keep the four "differ" rows first.** Model location, model change and review, editor flexibility and who runs delivery apply to any content-data platform. Replace one only when it does not apply, and say why in the epic.
2. **Rewrite the "same job" rows for the domain.** For PIM, expect rows like product model, attribute families, variants, enrichment workflow and channel syndication. For DAM, expect asset model, metadata schema, renditions, rights and expiry, and delivery. Each row is a job, named in plain words, not a vendor's term.
3. **Mark an ANALOGY row** whenever the row is your mapping rather than a job every vendor names.
4. **Check every cell against the vendor's own documentation** before the board leaves draft, and write a red-pen claim table (`docs/diagrams/redpen-{target}.md`) with one row per box, arrow, label and cell.
5. **Commit the SVG to `docs/diagrams/`** before any upload or publish (`CLAUDE.md` §Technical diagram red-pen gate).
