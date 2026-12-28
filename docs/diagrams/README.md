# docs/diagrams/

Committed sources for every technical or architecture diagram published anywhere (Sanity, articles, case studies, social). Governed by the **technical diagram red-pen gate** in CLAUDE.md §Visual Verification Rules:

1. The source (SVG or Mermaid) is committed here **before** the diagram is uploaded or published. `docs/drafts/` does not count — it is local-only and gitignored. `pnpm validate:diagram-assets` checks that each published diagram still matches its source here.
2. Every diagram ships with a red-pen claim table (`redpen-*.md` in this directory, or in the owning epic doc): one row per box/arrow/label, each with named evidence and a class — enforced-by-code / measured / convention / roadmap.
3. Roadmap items are drawn dashed or labelled, never as current state. In Mermaid, label them: dashes do not render (rule 5).
4. **Keep the bottom-left corner of every diagram clear.** Reserve the bottom-left 26% of the width by 13% of the height (229 x 67 units on an 880 x 512 canvas). The site draws an "AI-generated" label there on flagged images, and the mark baked into the file sits in the same spot. Put legends, notes and footers on the right, right-aligned (`text-anchor="end"`), or anywhere outside the zone. (ST-181: the label plus its inset measures 25.0% x 12.3% of the artwork at 620 px wide.) Check: no text, line or box starts inside the zone.

5. **Check the diagram as the site renders it, not only the source.** Open the page (or a local preview) and compare it with the claim table. The site's Mermaid renderer strips `style`, `classDef` and `class` lines (`apps/web/src/components/PageSections.jsx`), so colour, dashes and fills in a Mermaid source never reach the page: say "planned" or an owner in the label text instead. (#116, 2026-12-01: a dashed "planned" box and its caption were committed and synced; the page showed a solid box.)

6. **A diagram on a `/platform/` page is read from its `.mmd` file here, never written in the page.** The page imports the file with Vite's `?raw` suffix, so the source and the published diagram are one file (#360). Example: `GovernancePage.jsx` imports `diagram-platform-release-process.mmd`.

**A diagram that no longer describes the system and is not published moves to `docs/archive/{year}/diagrams/`** with its claim table and a dated line in that folder's README.

Naming follows the image asset convention (`docs/conventions/image-naming-convention.md`): `diagram-{subject}-{descriptor}.svg`.

A published diagram with no source in this directory cannot be fact-checked by a later session except by forensic reconstruction — which is exactly how this directory came to exist.
