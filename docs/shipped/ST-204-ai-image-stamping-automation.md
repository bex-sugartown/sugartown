---
**Epic:** ST-204 — AI image stamping: automatic on AI-Generated, with confirm, test first, then backfill
**Issue:** [#204](https://github.com/bex-sugartown/sugartown/issues/204)
**Status:** Done
**Priority:** 🟣 Soon
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Aligned:** 2026-12-01
**Visual:** yes
**Vspec:** `docs/shipped/ST-204-ai-image-stamping-automation.vspec.html`
---

# ST-204 — AI image stamping: automatic on AI-Generated, with confirm, test first, then backfill

Stamping starts by itself when AI-Generated is switched on, after Bex confirms, and leaves the original image and every existing setting untouched.

## Background

Today stamping is manual. A Claude session runs `scripts/ai-provenance/stamp.py` and attaches sized JPEG copies as `provenanceFiles` on the image object (`docs/workflows/ai-image-provenance.md`, ST-178 and ST-181, both closed). Until then Studio shows "Flagged AI-generated but no stamped copies yet" on the field (`apps/studio/schemas/objects/aiImageFields.ts`). The process does not replace the original asset, so alt text, caption, crop, hotspot and link already survive; the copies sit beside the original and the site serves them for flagged images. 42 images are flagged across 20 published documents, and 25 of them, in 14 documents, have no stamped copies (2026-12-01). The count covers every image type: hero, inline `richImage`, card-builder, gallery, `seo.openGraph.image` and `siteSettings.defaultOgImage`. Measured with `sanity documents query` over every non-system document, then `jq 'paths(objects and .aiGenerated==true)'`, reading `provenanceFiles | length` per hit. The 7 unpublished drafts hold no flagged image (scanned with `sanity exec` and a raw-perspective client). The 2026-11-06 figure of 3 counted hero images only. Stamping is pixel-level, so it does not regenerate anything.

## Objective

After this epic, switching AI-Generated on in Studio asks Bex to confirm, then a Sanity Function (Bex's choice, 2026-11-06) makes the stamped copies and writes them to `provenanceFiles` on the draft. The Function never publishes and never changes the original image reference or any other field. It is proven on one existing flagged image before it touches the rest, and a backfill then stamps every already-flagged image after one more approval. Layers: Sanity Function (new), Studio (confirm step), `stamp.py` behaviour ported or wrapped, docs. No change to the site render, GROQ or the AiLabel component. The "replace the original asset" route is rejected in this epic and recorded in Technical notes.

## Metadata plan

Not applicable, no content piece.

## Scope

- [x] Phase 0: vspec for the Studio confirm step (what appears when AI-Generated is switched on, the confirm and cancel states, the in-progress state, the done and failed states), approved by Bex — layer: vspec
- [x] Function runtime audit: can a Sanity Function run the stamping (image processing, IPTC write, file-asset upload) within its limits, in Node, or must it call out — layer: Sanity Function (spike, result recorded in this doc)
- [x] Stamping port or wrapper so the Function produces copies equal to `stamp.py` output (same sizes, mark from `label-spec.json`, IPTC `digitalSourceType`), with `pnpm validate:ai-provenance` still passing — layer: Sanity Function and tooling
- [x] Studio confirm step wired to the Function, off by default for non-flagged images, never auto-fires on save without the confirm — layer: Studio
- [x] Function writes only `provenanceFiles` on the draft, never touches `asset`, `alt`, `caption`, `credit`, `hotspot`, `crop`, `link`, and never publishes — layer: Sanity Function
- [x] Test run on one existing AI-generated image: stamp, then diff every other field before and after, then `--verify` the downloaded copy — layer: content (draft only) and tooling
- [x] Backfill of every already-flagged image after the test is approved, with a per-image before/after table — layer: content (draft only)
- [x] Docs: update `docs/workflows/ai-image-provenance.md` and `docs/ai/ai-generated-images.md` for the automatic path — layer: docs (Instruction & Rule File Write Gate applies)

## Phases

| Phase | Ships | Scope items | Gate |
|---|---|---|---|
| 0 | Approved vspec for the confirm step, and the `stampRequestedAt` field table | 1 | Bex signs off the vspec |
| 1 | Runtime spike result, in this doc | 2 | Only if the spike fails: stop and bring the evidence to Bex (decided 2026-12-01) |
| 2 | Stamping in the Function, equal to `stamp.py`, validator green | 3, 5 | |
| 3 | Studio confirm step | 4 | |
| 4 | Test run on one existing image, diff recorded | 6 | Bex approves the test before Phase 5 |
| 5 | Backfill of all flagged images | 7 | Before/after table approved first |
| 6 | Docs | 8 | Instruction & Rule File Write Gate |

## Acceptance Criteria

- [x] Switching AI-Generated on shows a confirm step; cancelling leaves the document unchanged; confirming starts exactly one stamping run.
- [x] After a run, the draft has `provenanceFiles` entries for 480, 960 and 1920 widths (never upscaled), and `stamp.py --verify` on a downloaded copy reports `digitalSourceType: true`.
- [x] Field diff on the test image shows only `provenanceFiles` changed; `asset._ref`, alt, caption, credit, hotspot, crop and link are identical before and after. The query and result are quoted in the epic doc.
- [x] The Function never publishes: the published document is unchanged after a run (compare `_updatedAt` of the published version).
- [x] A run on an image not flagged `aiGenerated` does nothing.
- [x] The backfill table lists every flagged image found, with its result, and zero flagged images still show the "no stamped copies yet" warning.
- [x] `pnpm validate:ai-provenance` passes.
- [x] Schema deployed if any schema field changes, and an MCP write succeeds (`npx sanity schema deploy`).

## Human QA Walkthrough — example local pages

No file under `apps/web/` changed (`git diff --stat` over the epic's commits touches only `apps/studio/`, `scripts/ai-provenance/`, root config and docs), so no page's CSS or JSX is reachable. The site already serves `provenanceFiles` for flagged images; what changed is the content of those files.

| Page | Checked 2026-12-02 | Result |
|---|---|---|
| `https://sugartown.io/articles/i-automated-the-pipeline` | hero `img` source read in the browser | serves the new Plex copy `13c98e04…jpg` |

## Technical notes

- **Content Write Gate:** a Function writes without a per-run proposal. It writes only a technical field (`provenanceFiles`, no human-readable copy) to the draft, and the Studio confirm step is the human checkpoint for each image. Bex confirmed 2026-12-01 that this counts as the gate's "pure structural or technical patch" exemption. The test run and the backfill each get a before/after table first.
- **Human-Publishes Rule:** the Function never calls publish. A draft with new copies waits for Bex to publish in Studio.
- **Replace versus attach:** replacing the image asset would keep other fields if only `asset._ref` is patched, but it would break stored crop and hotspot if the pixel size changes, lose the clean original, and remove the old Sanity asset reference that other documents may share. Attaching copies (current design) keeps the original and rollback is deleting the array. Chosen: attach.
- **Schema changes:** three hidden fields in `aiImageFields`: `stampRequestedAt` (datetime, set by the confirm), `stampedAt` (datetime, set by the Function on success) and `stampError` (string, set on failure, cleared on success). The Function runs only when `stampRequestedAt` is newer than `stampedAt`, so no run starts without the confirm. Field table signed off with the vspec 2026-12-01, committed as `feat(studio):`, then `npx sanity schema deploy`. `aiImageFields.ts` read 2026-12-01: `provenanceFiles` holds `width` and `file` only, so it cannot record a request.
- **Upstream dependencies:** #178 and #181 (closed) provide `stamp.py`, `label-spec.json` and the field. No in-flight epic touches these files; activation audit: read `docs/backlog/` for any epic touching `apps/studio/schemas/objects/aiImageFields.ts` and state why each is or is not blocking. Not blocked by #202 or #203.
- **Activation audits:** run the count query above plus one for inline `richImage` in `content[]`, card-builder, gallery and `seo.openGraph.image`, so the backfill list is measured, not assumed. Read Sanity's Functions docs (`search_docs`, `read_docs`) for runtime limits, timeouts and allowed packages before choosing a port.
- **Cost:** stamping uses no image generation. The costs are Function runs, file-asset storage for 3 copies per image, and a session to run the backfill.
- **Rule-file edits:** the two docs in Scope item 8 go through the Instruction & Rule File Write Gate, diff first.
- **Mechanism rule:** the readers of the output are the site (serves `provenanceFiles`) and `pnpm validate:ai-provenance`; both exist.

## Phase 5 result: backfill

Run 2026-12-02 after Bex approved the table (`docs/drafts/ST-204/ST-204-backfill-table.md`, local): 41 images in 20 documents, 24 first stamps and 17 re-stamps from Menlo to Plex (Bex, 2026-12-02). One document at a time, each request written the way the Studio confirm writes it, stopping at the first failure.

- **First pass:** 39 stamped. The `page-cv-resume` hero failed with "image could not be downloaded (502)"; the run stopped there, leaving `siteSettings` untouched. The same three CDN URLs answered 200 a minute later.
- **Fix:** the Function now retries a 5xx download once after 3 s (`fetchWithRetry()`, tested), redeployed. The two remaining rows then stamped.

| Document | Type | Images | Result |
|---|---|---|---|
| If It Were Up to Me: The Design System I Would Build Unsupervised | node | 4 | stamped |
| Bait and Switch, or Just a Bug | article | 1 | stamped |
| The Epic That Executed Itself | node | 1 | stamped |
| Section Module Showcase | page | 4 | stamped |
| We Never Actually Adopted Structured Content | article | 1 | stamped |
| The Great Disconnection | node | 2 | stamped |
| Claude Code Joins the Agentic Caucus | article | 1 | stamped |
| Oh, oh… Atomic! Shared model for a Composable Content & Design Ecosystem | article | 2 | stamped |
| The Great iCloud Divorce: A Tale of Two AIs and One Very Angry Mac | article | 3 | stamped |
| About | page | 2 | stamped |
| I Automated the Pipeline | article | 1 | stamped |
| Three Headless CMSes Walk Into a Bar | article | 1 | stamped |
| Sugartown: The Platform Is the Portfolio | caseStudy | 5 | stamped |
| I Treated My Job Search Like a Data Pipeline | article | 1 | stamped |
| Show Me the Computed Values | node | 1 | stamped |
| Meet Becky B00p: The Cast That Keeps My Hero Banners From Drifting | article | 4 | stamped |
| AI Illustration Review: The Node That Audited Itself | node | 4 | stamped |
| Confession: I Don’t Lack Memory, I Just Forgot to Mention Projects | node | 1 | stamped |
| CV / Resume | page | 1 | stamped |
| Sugartown Digital | siteSettings | 1 | stamped |

**Checks** (`sanity exec`, raw perspective, 2026-12-02):

| Check | Result |
|---|---|
| Flagged images on the 20 drafts with Plex copies and `stampedAt` | 42 of 42 (41 backfill + the Phase 4 test); 0 unstamped |
| Each draft vs its published version, ignoring the four stamp fields | identical for all 20 |
| Published documents updated today | only `c1415fdb`, the Phase 4 test Bex chose to publish |
| `stamp.py --verify` on every new copy, downloaded from the file CDN | 81 of 81 pass (identical copies are stored once) |

**Published 2026-12-02** on Bex's instruction (publish popup, "All 20 documents"). Each draft was re-checked just before (still identical to published apart from the stamp fields) and published with `ifRevisionId` on the checked revision. After publishing, a published-perspective query found 0 flagged images without `stampedAt` on any of the six image paths. Live check: `https://sugartown.io/articles/i-automated-the-pipeline` loads the hero from the stamped file `13c98e04520d1ca0d66259d5b25795f476b624ab.jpg`.

## Phase 4 result: deployed, test run on one image

**Deployed 2026-12-02** to a new Blueprint Stack `ST-4npkafiruz` (project `poalmzla`), Function `stamp-ai-image`, from `apps/studio` with `npx sanity blueprints deploy`. The local link lives in `apps/studio/.sanity/blueprint.config.json` (gitignored). The Stack was created with `blueprints init` in a scratch folder so it could not overwrite the committed `sanity.blueprint.ts`.

**Test image:** the hero of article `c1415fdb` ("I Automated the Pipeline", `sections[_key=="hero-1"].backgroundImage`), approved by Bex 2026-12-02. The request was written as the Studio confirm writes it (`stampRequestedAt` on the draft); no draft existed, so the write created one.

Three defects were found and fixed during the run, each redeployed:

| Defect | Seen as | Fix |
|---|---|---|
| Function never saw a draft's first edit | creating a draft is a `create` event, and the event list had only `update` | `on: ['create', 'update']` |
| Function crashed on start | logs: `Cannot find module '/var/task/index.js'` | entry and modules renamed `.mjs` to `.js` (the package is `"type": "module"`); spec JSON imported, not read from disk |
| A finished request could re-trigger | request time ahead of the server clock; logs showed a second full run | `stampedAt` is never earlier than the request (`finishedAt()`, with a test) |

Final run (request 30 s ahead of the server clock on purpose): one invocation, about 6 s, `stampedAt` equal to the request.

**Field diff** (before: published `wdQd2n1rTMrh6VoQ9RhSKT`; after: the draft), read with `sanity exec` and a raw-perspective client:

| Field on the test image | Result |
|---|---|
| `asset`, `alt`, `crop`, `hotspot`, `aiGenerated`, `aiTool`, `_type` | same |
| `provenanceFiles` | added: 480, 960, 1670 (source is 1670 wide, not upscaled) |
| `stampRequestedAt`, `stampedAt` | added |
| every other section, `title`, `seo` | same |
| published `_rev` / `_updatedAt` | `wdQd2n1rTMrh6VoQ9RhSKT` / `2026-11-22T15:28:37Z`, unchanged: nothing was published |

**Copies:** all three, downloaded from the Sanity file CDN, pass `stamp.py --verify` (`digitalSourceType: true`, `xmpPresent: true`) and carry `AISystemUsed` ChatGPT. Files: `article-twice-the-applications-hero-{480,960,1670}.jpg`. The three runs uploaded byte-identical copies, which Sanity stores under one content-hash file ID each, so the repeats left no orphan files.

Bex approved the test and chose to publish the draft (2026-12-02); published by the session on that instruction.

**Fourth defect, found while measuring the backfill (2026-12-02):** inline (`richImage`) and gallery (`galleryImage`) images keep the picture one level down (`asset.asset._ref`), and the handler only looked at `asset._ref`. The deployed Function would have skipped 31 of the 42 flagged images without an error. Fixed with `pictureOf()`, covered by a test, redeployed before any backfill write. The trigger filter and the Studio input were not affected (they read the wrapper's fields).

## Phase 3 result: Studio confirm step

Built 2026-12-01: `apps/studio/components/AiGeneratedInput.tsx` on the `aiGenerated` field, and `StampAwareObjectInput` as `form.components.input` in `apps/studio/sanity.config.ts`. The aiTool list moved to `apps/studio/schemas/objects/aiToolList.ts` so the dialog and the dropdown share it; `test_stamp.py test_lists_agree` now reads that file.

- **How the confirm writes `stampRequestedAt`.** A field input's own `onChange` only reaches its own field. `StampAwareObjectInput` wraps every image object that carries the stamp fields and passes the object's `onChange` down through React context, all public API. `useFormCallbacks` (marked @internal) was tried first; Studio rejected its patch because it is scoped to the nearest array.
- **The switch reports through `elementProps.onChange`** (a DOM change event), not `props.onChange`; the input intercepts there.
- **Validation warning** now reads "Use Stamp copies under the switch" instead of asking for a Claude session.

Checked in local Studio on a scratch draft (`drafts.st204-studio-probe`, discarded afterwards), with the result read back by query after each step:

| State | Action | Result |
|---|---|---|
| Flagged, no copies | open the image | caution card and "Stamp copies" |
| Confirm | "Stamp copies" | dialog matches the vspec, "AI tool: ChatGPT" |
| Cancel from the switch | switch on, Cancel | switch off, draft `_rev` unchanged |
| Stamping | switch on, confirm | `aiGenerated: true` and `stampRequestedAt` written on that image only; the other image untouched; "Stamping copies…" |
| AI tool not set | switch on with no tool | dialog reads "AI tool: not set, the copies will not name a tool" |
| Failed | Function's failure write simulated by patch | critical card with the reason and "Try again" |
| Done | Function's success write simulated by patch | "3 stamped copies added at 09:40 AM. They are on the draft. Publish the document to put them live." |

The Function itself is not deployed yet, so Stamping to Done end to end is Phase 4.

**Addendum, 2026-12-02 (Bex):** writing the Phase 6 docs showed there was no way to re-stamp a stamped image (after a tool change or a replaced picture): the Done card had no button. The Done card now has **Stamp again**, and its publish sentence shows only while a draft exists ("They are live." otherwise, read with the public `useEditState`). Checked on the published `c1415fdb` hero: Done reads "They are live.", Stamp again opens the confirm, Cancel created no draft and left the published `_rev` unchanged.

## Phase 2 result: stamping Function, not deployed

Built 2026-12-01: `apps/studio/functions/stamp-ai-image/` (core `stamp-core.mjs`, handler `index.mjs`) and `apps/studio/sanity.blueprint.ts`. Nothing is deployed; the first `npx sanity blueprints deploy` is Phase 4, behind its gate.

- **Font:** IBM Plex Mono Bold, the site label's font (Bex, 2026-12-01), from `@ibm/plex-mono` 2.5.0 (OFL). The package ships WOFF only; `stamp.py` reads it through PIL, the Function unpacks it with `node:zlib`. `label-spec.json` lists it first, Menlo stays as a fallback. The 17 images stamped before this keep their Menlo mark until re-stamped.
- **`stampedAt` means "last attempt finished".** The Function always sets it; Done is no `stampError`, Failed is `stampError` set. Otherwise a failed run re-matches its own trigger.
- **Share images** use the CDN at 1200 x 630 with the image's crop and hotspot, replacing `stamp.py --share`'s centre crop.
- **Trigger filter:** `count()` nested inside a `sections[...]` filter. The flattened form `count(sections[].content[][aiGenerated == true]) > 0` matched 112 of 113 documents (one null per section); the nested form matched the 20 documents of the jq count. Checked with the `aiGenerated == true` form of the filter against production, 2026-12-01.
- **Colours** come from `label-spec.resolved.json`, generated by `scripts/ai-provenance/build-resolved-spec.mjs`; a test fails when it is stale.

| Check | Result | Command |
|---|---|---|
| Python and Node tests | 22 and 20 pass | `pnpm validate:ai-provenance` |
| Mark box vs `stamp.draw_mark` | within 1 px at 90, 150, 480, 1200, 1670, 2400 wide | same |
| XMP | byte-identical to `stamp.build_xmp` for 4 tool and version cases | same |
| Trigger filter | matches a pending request on all 6 paths on drafts, never on published, never after its own write | same (groq-js) |
| End to end on the `c1415fdb` hero, CDN real, uploads stubbed | 480, 960, 1670 and a 1200 share copy, all pass `stamp.py --verify`; 2.8 s, 307 MB; only `provenanceFiles` and `stampedAt` patched | scratch script, session scratchpad |
| Mark vs `stamp.py` in Plex | same box, glyphs and placement at all three widths | side-by-side crop, read by eye |

## Phase 0 sign-off

Vspec signed off by Bex 2026-12-01. Decisions: record `stampedAt` and `stampError` as well as the request; Cancel from the switch returns it to off, document unchanged; stamping is allowed with no AI tool set, and the dialog says the copies will not name one.

## Phase 1 result: runtime spike

**Pass, 2026-12-01.** Stamping runs in Node with no Python and no native package. A spike script (session scratchpad, not committed) stamped the hero of article `c1415fdb` (1670 x 942 WebP, aiTool `chatgpt`):

| Check | Result | How measured |
|---|---|---|
| Renditions | 480, 960, 1670 wide, the same widths `stamp.py` makes for this source | spike output |
| Metadata | `stamp.py --verify` reports `digitalSourceType: true`, `xmpPresent: true` on all three | `python3 scripts/ai-provenance/stamp.py --verify <file>` |
| Mark | Same box, place, colours and text as `stamp.py` at all three widths. Box a few px wider; the hyphen is shorter (DejaVu vs Menlo) | side-by-side crop of `stamp.py` and spike output, read by eye |
| Time | 3.0 s for all three, network included | `performance.now()` in the spike |
| Memory | 249 MB peak RSS | `process.resourceUsage().maxRSS` |
| Package size | about 3 MB: `@resvg/resvg-wasm` 2.4 MB, `jpeg-js` 0.1 MB, DejaVu Sans Mono Bold 0.3 MB | `du -sh` |

How it works: the Sanity image CDN does the resize (`?w=<width>&fm=png`, lossless), `@resvg/resvg-wasm` draws the image plus the mark as SVG with a bundled font, `jpeg-js` encodes at `jpegQuality` 85, and the XMP packet is inserted as an APP1 segment, ported byte for byte from `stamp.py`'s `insert_xmp`. All three libraries are WASM or plain JS, as Sanity's Functions docs advise.

Findings that shape Phase 2:

- **Font.** DejaVu Sans Mono Bold replaces Menlo Bold. It is an open licence and shares Menlo's lineage (both come from Bitstream Vera). `label-spec.json` `fonts` and `test_stamp.py` need to accept it; Phase 2 tunes width and the hyphen against `test_stamp.py`.
- **Not byte-identical.** The CDN resamples instead of PIL's Lanczos, and `jpeg-js` writes baseline JPEG, not progressive. Neither is checked by `--verify` or `validate:ai-provenance`. "Equal to `stamp.py`" in Scope item 3 means the same widths, mark spec and metadata, not the same bytes.
- **Share images.** `stamp.py --share` centre-crops to 1200 x 630. The CDN's `fit=crop` honours the hotspot, which is closer to how the share image is shown. Phase 2 picks one and records it.
- **Trigger.** A document Function sees draft edits only with `includeDrafts: true`. The filter must name every image path that spreads `aiImageFields`: `sections[].backgroundImage`, `sections[].content[]`, `sections[].cards[].image`, `sections[].images[]`, `seo.openGraph.image`, `defaultOgImage` (the paths in the 2026-12-01 count). It matches only when a `stampRequestedAt` is newer than its `stampedAt`, so ordinary edits never invoke it and the Function's own write does not trigger it again.
- **Limits.** Set `timeout` to 60 s (the default is 10 s, and the spike took 3 s for one image) and leave memory at 1 GB.

## Start audit

Run 2026-12-01. `check-epic-doc.js` exits 0; `--drift` listed 29 rule files changed since 2026-11-06. Most are the `st-` rename and were skipped. Findings:

- #281 moved vspecs into a numbered folder. The epic named the flat path. Fixed: `docs/drafts/ST-204/`.
- 2026-11-07, phases advance on their own unless the Phases table names a Gate. The epic's two human stops were prose. Fixed: Gate column.
- 2026-11-08, Done never waits on the live site. No criterion needs the live site. Fixed: Post-ship checks says none.
- The epic's flagged count covered hero images only. Fixed: measured count in Background.
- Earlier decisions this Scope touches, all still holding: replace-the-asset rejected (this epic, Technical notes); C2PA signing and invisible watermarking a no-go (ST-178); no "AI-edited" state (ST-181).
- Functions runtime (Sanity docs, read 2026-12-01): Node 24, default 10 s and up to 900 s per run, 1 to 10 GB memory, 200 MB package limit, prefer non-native packages. `stamp.py` is Python, so Phase 1 tests a pure-JS port, the IPTC write being the risk.

## Close-out review

Visual QA approved by Bex 2026-12-02, on the design-reviewer table (every vspec element Match, zero drift) and the live Studio checks in Phase 3. Chromatic: not applicable, no file under `apps/web/` or `packages/` changed (`git diff --stat be0b817d..HEAD -- apps/web packages` is empty). Smoke: `pnpm test:smoke` 84 passed, 2026-12-02.

| **Collaboration** | 7h 40m active across 4 days, 2026-11-06 to 2026-12-02 · 57 messages from Bex · measured 2026-12-02 by `pnpm collab:time 204` |

### Acceptance criteria

| Criterion | Evidence |
|---|---|
| Confirm on switch; Cancel unchanged; one run per confirm | Phase 3 table (Cancel left `_rev` unchanged); Phase 4 final run, one invocation in the logs |
| 480, 960, 1920 copies, never upscaled; `--verify` true | Phase 4: 480/960/1670 for a 1670 source; Phase 5: 81 of 81 copies pass `--verify` from the file CDN |
| Field diff shows only the stamp fields | Phase 4 field diff table. Caption, credit and link do not exist on a hero image, so they are not in the diff. `stampRequestedAt` and `stampedAt` are added too, by design (signed-off field table) |
| The Function never publishes | Phase 4: published `_rev` unchanged after the run; Phase 5: no published document updated by the backfill. Publishing was done separately, on Bex's instruction |
| An unflagged image does nothing | test "a published document, an unflagged image and an already-handled request are left alone" (`stamp-core.test.js`) |
| Backfill table and zero warnings | `docs/drafts/ST-204/ST-204-backfill-table.md`; after publishing, 0 flagged images without `stampedAt` (published-perspective query, Phase 5) |
| `pnpm validate:ai-provenance` passes | 22 Python and 23 Node tests, 2026-12-02 |
| Schema deployed, MCP write succeeds | `1f6d1da1`: deploy plus a scratch-draft MCP write, discarded |

### What didn't work

- **Four Function defects reached Sanity before they were caught**, each found by running against the real dataset, not by the tests: draft creation is a `create` event, the runtime loads `index.js`, a fast editor clock re-triggered a finished run, and inline and gallery images nest the picture one level down. The tests stubbed exactly the parts that broke (the event, the runtime, the clock, the document shape). The last was knowable: `MEMORY.md` already records that `richImage` and `galleryImage` use `asset.asset._ref`, and the start review's "existing-system claims verified" item did not ask for the shape of every image type.
- **`useFormCallbacks` was the first route for the confirm's sibling write**, and Studio rejected its patch. Replaced with a public context wrapper.
- **The signed-off vspec had no way to re-stamp**; found while writing the Phase 6 docs, added as "Stamp again" with Bex's approval.
- **One CDN 502** stopped the first backfill pass; the Function now retries once.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Start review lists the stored shape of every type the Scope touches | workflow-docs | #299 |
| Decide on the Function's `package-lock.json` (two lockfiles, nothing checks they agree) | implementation | #300 |
| Delete the unused Menlo-marked copies from the 17 re-stamps | implementation | #301 |
| Warn in Studio when stamped copies are stale (tool or picture changed) | implementation | #302 |

### Friction line

Four defects in the stamping Function were found only by running it against real Sanity, because the tests stubbed the event, runtime, clock and document shape that broke.

## Post-ship checks

None. The Function is deployed and every image is stamped and published; nothing waits on a code push. The commits carry no site change.

## Model & Mode [REQUIRED]

`/model opus` with plan mode for Phase 1 and 2: the Function runtime choice and the port are architecture and carry real ambiguity. Switch to `/model sonnet` for Phases 3 to 6.

## Non-Goals

- No regeneration of any image, and no change to the original asset.
- No C2PA signing or invisible watermarking (recorded no-go in ST-178).
- No "AI-edited" state for retouched human images (declined in ST-181).
- No auto-publish, ever.
- No change to how the site renders the AI label.

## Related

- **GitHub:** [#204](https://github.com/bex-sugartown/sugartown/issues/204)
- Builds on [#178](https://github.com/bex-sugartown/sugartown/issues/178) and [#181](https://github.com/bex-sugartown/sugartown/issues/181), and `docs/workflows/ai-image-provenance.md`
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
