# AI image provenance: stamping and attaching copies

**Stamping is automatic: switching AI-Generated on in Studio asks to confirm, then the `stamp-ai-image` Sanity Function makes the copies on the draft.** Publishing the document puts them live. No terminal step is Bex's (ST-204).

Why: the Sanity image CDN strips embedded metadata from every image URL, so the site serves flagged images from stamped file assets instead (ST-178 Phase 1 audit, `docs/shipped/ST-178-ai-image-provenance-metadata-and-watermark.md`).

## The automatic path

| Step | Who | What happens |
|---|---|---|
| Switch AI-Generated on, or click **Stamp copies**, **Try again** or **Stamp again** under it | Bex in Studio | A confirm opens. Cancel changes nothing. Confirm sets `aiGenerated` and `stampRequestedAt` on the draft. |
| Make the copies | `apps/studio/functions/stamp-ai-image` | 480, 960 and 1920 wide (never upscaled), or one 1200 x 630 copy for `seo.openGraph.image` and `defaultOgImage`, cropped around the hotspot. Uploads them as file assets and sets `provenanceFiles` and `stampedAt` on that image only. On failure it sets `stampError`. |
| Check | Bex in Studio | The message under the switch reads "3 stamped copies added at <time>". A failure names its reason and offers **Try again**. |
| Publish | Bex | The Function never publishes. |

When the picture, `aiTool` or `aiToolVersion` changes after stamping, the message under the switch turns to a caution, "The stamped copies are out of date" (#302). Click **Stamp again** there; the new copies replace the old ones. The Function records what each copy was made from in `stampedFrom` on the copy's file asset, and `pnpm validate:content` check M (`stamps-stale`) reads the same record.

**For a session asked to stamp or re-stamp many images:** show the before/after table first (Content Write Gate). Then, one document at a time: create the draft from the published document if none exists (`createIfNotExists`), set `stampRequestedAt` (now, ISO) on each image object, and wait until each image's `stampedAt` is at or after the request. Stop at the first `stampError`. Inline and gallery images keep the picture at `asset.asset._ref`, hero, card and share images at `asset._ref`. The run is recorded in `docs/shipped/ST-204-ai-image-stamping-automation.md` §Phase 5 result.

**Deploying the Function:** run `npx sanity blueprints deploy` from `apps/studio` (Stack `ST-4npkafiruz`; the local link is the gitignored `apps/studio/.sanity/blueprint.config.json`). Logs: `npx sanity functions logs stamp-ai-image`. The deploy replaces each Function's `node_modules` with an npm install, so run `pnpm install` from the repo root afterwards. Never commit a `package-lock.json` in a Function folder: the deploy then runs `npm ci`, which fails once `package.json` moves ahead of it (#300; each folder's `.npmrc` stops npm writing one).

## Manual fallback: steps for a session

Use this only when the Function cannot run (for example it is not deployed, or a source file Bex supplies is not yet in Sanity).

| # | Step | How |
|---|---|---|
| 1 | Find the flagged image and its tool | Query `aiGenerated == true` on the image object (inline `richImage` in `content[]`, or hero `backgroundImage` in `sections[]`). Take `aiTool`. |
| 2 | Get the source pixels | The file Bex supplies, or the full-size Sanity image URL (pixels only; metadata is not needed from the source). |
| 2b | Suggest the tool | `python3 scripts/ai-provenance/stamp.py --detect SOURCE` reads the file's own metadata and suggests `aiTool` (prefill only: confirm with Bex before use; Claude and Claude Code leave no marker). If it reports `c2pa: true`, tell Bex that stamping drops the file's Content Credentials. |
| 3 | Stamp | `python3 scripts/ai-provenance/stamp.py SOURCE --tool <aiTool> [--tool-version <v>] --outdir <scratchpad dir> --name <slug>` writes `<slug>-480.jpg`, `-960.jpg` and `-1920.jpg` (never upscaled). For a social share image add `--share`: one `<slug>-share-1200.jpg` (1200 x 630 centre crop; the Function crops around the hotspot instead), attached as the only `provenanceFiles` entry on `seo.openGraph.image` or `defaultOgImage`. Needs Pillow, and `pnpm install` for the IBM Plex Mono font it reads from the Function's packages. |
| 4 | Check each copy | `python3 scripts/ai-provenance/stamp.py --verify <file>` must report `digitalSourceType: true`. Open one copy and look at the mark. |
| 5 | Upload each copy as a **file** asset | Sanity MCP `dataset_assets_upload_from_file` with `assetType: file`, then POST the bytes. An image asset would strip the metadata. |
| 6 | Propose, then attach | Content Write Gate: show a before/after table for `provenanceFiles` (`width` plus `file` reference per copy) and wait for approval. Patch the image object. Do not publish. Then set `stampedFrom` on each file asset to `["<image asset id>\|<aiTool>\|<aiToolVersion>"]` (empty string for an unset part), or Studio reports the copies as out of date. |
| 7 | Prove it | `curl` the file URL from the asset, then `--verify` the downloaded file. Report the result. |

## Rules

- The mark's look is `scripts/ai-provenance/label-spec.json`; `pnpm validate:ai-provenance` fails if `MediaLabel.module.css` or the AI wording in `apps/web/src/lib/provenance.js` disagrees, or if the Function's output drifts from `stamp.py` (mark box, XMP, `--verify`).
- After changing `label-spec.json` or the token colours, run `node scripts/ai-provenance/build-resolved-spec.mjs` and redeploy the Function; the validator fails until the generated file is current.
- Re-stamp when `aiTool` changes or the source image is replaced. Old copies are replaced, not added.
- Never stamp an image that is not flagged `aiGenerated`.
- Invisible watermarking and C2PA signing are a recorded no-go (ST-178); revisit only through a new issue.
