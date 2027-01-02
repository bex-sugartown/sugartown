---
**Epic:** SUG-60 — Video Section — embedded video support (Vimeo, YouTube, uploaded)
**Issue:** [#44](https://github.com/bex-sugartown/sugartown/issues/44) (ST-44; GitHub is the tracker, the Linear link below is historical)
**Linear Issue:** [SUG-60](https://linear.app/sugartown/issue/SUG-60/video-section-embedded-video-support-vimeo-youtube-uploaded)
**Status:** Done (2027-01-02), merged into `next`; live after the next ship
**Design:** [approved vspec](ST-44-embed-section.vspec.html)
**Merge strategy:** (a) Merge-as-you-go. Single-phase.
---

# SUG-60 — Video / embed section

## Background

Two case studies use `htmlSection` to embed third-party iframes: FX Networks (Vimeo
sizzle reel) and Backroads (Lucidchart customer journey map) — 2 of the 6 remaining
`htmlSection` blocks from the SUG-54 inventory. Raw iframe embeds are invisible to
editors, unstyled by the design system, and a security surface (`dangerouslySetInnerHTML`).

## Objective

A new `videoSection` (or `embedSection` — see naming note below) schema type replaces
both existing `htmlSection` embeds, reducing that inventory from 6 to 4, with editor-visible
fields instead of raw iframe HTML.

## Scope

- [x] New schema type supporting: external embed (Vimeo/YouTube URL parsing, generic
      iframe fallback), uploaded video (Sanity `file` type), metadata (title, caption,
      aspect ratio), responsive `aspect-ratio` container, Pink Moon styling (zero radius,
      subtle border, Courier Prime caption), lazy-loading facade pattern, sandboxed
      iframe with explicit `allow` attributes — layer: schema + frontend renderer
- [x] (draft saved, publish after the ship) Migrate `wp.caseStudy.271` (FX Networks, Vimeo sizzle reel) from `htmlSection` to
      the new type — layer: content
- [x] (draft saved, publish after the ship) Migrate `wp.caseStudy.274` (Backroads, Lucidchart journey map) from `htmlSection`
      to the new type — layer: content

## Non-Goals

- `mux.video` plugin integration for self-hosted video — flagged as a future
  consideration, not this epic's scope
- Touching any of the other 4 remaining `htmlSection` blocks from the SUG-54 inventory

## Decisions at sign-off, 2027-01-02

- The type is `embedSection`, shown in Studio as "Video or Board".
- Four sites only: YouTube, Vimeo, Figma and Lucid. There is no generic iframe option.
- Uploaded video is not built. No page needs one.

## Naming note

Field/type name: `videoSection` vs. `embedSection` — Lucidchart is not video, so
`embedSection` may be more accurate. Decide at activation, before writing schema code
(Atomic Reuse Gate / CSS-class-pre-implementation-audit spirit applies to schema naming
too).

## Acceptance Criteria

- [x] (type merged; the count changes when the two drafts are published) New section type ships, both case studies migrated, `htmlSection` inventory at 4
- [x] No `dangerouslySetInnerHTML` in the new component
- [x] Lazy-loading facade verified (iframe does not load until user interaction)

## Related

- **Linear:** [SUG-60](https://linear.app/sugartown/issue/SUG-60)
- **Origin:** SUG-54 (`htmlSection` inventory)

---

## Close-out review

| **Collaboration** | 23h 06m active across 8 days, 2026-12-21 to 2027-01-02 · 195 messages from Bex · measured 2027-01-02 by `pnpm collab:time 44` |
|---|---|

The session also worked on other issues, so the time above is not for this epic alone.

`Reviewed: code-review medium 08de1852^..14c5263e; found 3, fixed 3, declined 0`

<!-- Chromatic: pending -->
Chromatic: pending ship. New story Patterns/PageSections, Embed Section, and two rows in its Snapshot.

Visual QA: pending ship. Look at the two case studies below, on desktop and phone, before and after pressing the button.

| Element in the vspec | Evidence | Result |
|---|---|---|
| Box shape and width | measured on both pages: 756 x 425 (16:9) and 756 x 567 (4:3) at 1300 px; 326 x 183 and 326 x 245 at 390 px | Match |
| Square corners, 1 px border, box colour | computed style and screenshots, light and dark | Match |
| Still image, or title when there is none | screenshots of both pages | Match |
| Button wording, caption style | screenshots | Match |
| Player replaces the button and takes focus | keyboard test with the real Vimeo and Lucid pages | Match |
| Nothing requested before the click | `tests/smoke/embed.spec.ts`, and the request list on both pages | Match |
| YouTube and Figma players | the addresses are unit tested; neither player was opened | Unverified |

### Acceptance criteria

- New section type and both case studies: the type is merged and its schema deployed (`pnpm validate:schema-parity` passes). Both case studies are saved as drafts, with every other section identical to the live page. The live pages change when Bex publishes.
- The `htmlSection` count in this epic ("inventory at 4") is out of date. A query on 2027-01-02 found 17 blocks in 7 documents; publishing the two drafts makes it 15 in 5.
- No `dangerouslySetInnerHTML`: `grep -c dangerouslySetInnerHTML apps/web/src/components/EmbedSection.jsx` gives 0.
- Nothing loads until the click: `tests/smoke/embed.spec.ts` passes.

### What didn't work

- The first version shrank to 165 px wide on pages with no sidebar. I had only looked at the case study layout; the code review found it.
- The link check first accepted Vimeo events and Lucid published images, which cannot be embedded.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Move the other three raw embeds (two Figma boards, one YouTube video) to this section | implementation | declined: outside this epic's Non-Goals, and each is a small edit in Studio |
| Uploaded video | implementation | declined: no page needs it |

### Friction line

A new section was checked in one page layout only, so a fault in the other layout needed a second commit.

---

## Post-ship checks

- [ ] person: publish the FX Networks and Backroads case study drafts, only after the ship. Before it, the live site has no code for the section and would leave it out.
- [ ] After publishing, both pages show the button and nothing loads from Vimeo or Lucid before it is pressed: open each page with the browser's network list.
- [ ] A YouTube and a Figma link each open in Studio's draft preview or on a page.
