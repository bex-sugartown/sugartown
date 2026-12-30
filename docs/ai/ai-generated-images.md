# When an image counts as AI-generated

**Flag an image `aiGenerated` when an AI tool authored its content, not when a tool only captured or exported it.** Decided by Bex on 2026-10-31 (issue #180).

## The cases

| Case | Flag it? | Why |
|---|---|---|
| An image an image model made (ChatGPT, Gemini, Adobe Firefly, Canva AI, Stable Diffusion) | Yes | The tool authored the pixels. |
| A diagram or SVG an AI tool wrote (for example Claude Code) | Yes | The tool authored the content, even though it is vector art. |
| A screenshot of an AI-authored diagram or page | Yes | The content shown is AI-authored. |
| A screenshot of human-authored content that an AI tool happened to capture | No | A person authored the content. The caption can say how it was captured. |
| A human-authored diagram that an AI tool exported or tidied without changing what it says | No | A person authored the content. |
| A human image that an AI tool retouched, upscaled or extended | Ask Bex | There is no "AI-edited" state yet (declined in ST-181). Record the decision here when one is made. |

## How to record it

1. Switch **AI-Generated** on in Studio and click **Stamp copies** in the confirm. The copies, with the label in the pixels and the metadata in the file, appear on the draft in under a minute.
2. Pick the **AI Tool** (the field appears once the switch is on), then click **Stamp again** so the copies name the tool. Skip this if the confirm already named the right tool.
3. Publish. How it works: `docs/workflows/ai-image-provenance.md`.
4. A flagged image shows an "AI-generated" label on the page and in the lightbox. Keep diagram legends out of the label's corner: `docs/diagrams/README.md` rule 4.

## Alt text and caption

**Every image has alt text and a caption, and the caption is not a copy of the alt text.** Limits come from the Studio schema (`apps/studio/schemas/objects/richImage.ts`, `galleryImage.ts`).

| Field | Limit | What it says | For |
|---|---|---|---|
| Alt text | 125 characters (soft) | What is visible. On a flagged image, also that it is AI-generated. | Readers who cannot see the image |
| Caption | 200 characters | What the image is doing in the piece. On a flagged image, also which tool made it. | Readers who can |
| Credit, if used | 100 characters | Attribution | Everyone |

The schema leaves the caption optional; this rule makes it required. Image types with no caption field (a hero background, a card thumbnail, a share image) need alt text only. `pnpm validate:content` check M enforces this table and the AI flag rules (#284): at publish, `--doc <slug>` blocks on any finding; at ship, only a missing alt blocks and the rest warn. Brand names are not script-checked: that stays a review step (§Pre-publish image gate).

## Pre-publish image gate

**Run this list on every image before its page is published.** `[script]` lines are check M rules: `pnpm validate:content --doc <slug>` reports them (rule ids in `apps/web/scripts/lib/image-rules.cjs`). `[review]` lines need someone to look at the image. `[Bex]` lines are her call. First published in the #116 node; this section is the source.

| Group | Check | Who | Rule id |
|---|---|---|---|
| Honest | AI-Generated is on when an AI tool made the image | `[review]` | none: the toggle is the only AI signal, so no script reads the alt or caption for it (#370) |
| Honest | An AI tool is picked | `[script]` | `ai-no-tool` |
| Honest | Stamped copies are attached | `[script]` | `flagged-no-stamps` |
| Honest | Each copy carries "AI-GENERATED" in the pixels and IPTC metadata | `[review]` | none yet: #295 |
| Honest | Copies match the current image, tool and tool version | `[script]` | `stamps-stale` (inline, gallery and hero images; Studio warns on every type) |
| Honest | No stamped copies on an image with the flag off | `[script]` | `stamps-unflagged` |
| Honest | Clearly illustrative or fictional, not documentary | `[review]` | |
| Readable | Alt text present, 125 characters or fewer | `[script]` | `alt-missing`, `alt-too-long` |
| Readable | Alt text says the image is AI-generated | `[script]` | `alt-no-ai` |
| Readable | Alt text says what is visible in generic terms ("fashion doll"), not what it references | `[review]` | |
| Readable | Caption present, 200 characters or fewer, names the tool, not a copy of the alt | `[script]` | `caption-missing`, `caption-too-long`, `caption-no-tool`, `caption-copies-alt` |
| Readable | With the AI tool set to "Other", the caption names the tool that was used | `[review]` | none: "Other" names no tool to look for |
| Readable | Credit, if used, 100 characters or fewer | `[script]` | `credit-too-long` |
| Safe | No brand name in alt text, caption or credit | `[review]` | |
| Safe | No "vintage ad", "original toy" or "historical photo" | `[script]` | `banned-wording` |
| Safe | No logos, wordmarks or packaging layouts in the image | `[review]` | |
| Safe | No brand name in the pixels | `[review]` | |
| Safe | A reasonable viewer could not mistake it for an official brand asset | `[Bex]` | |

Optional caption disclaimer (116 characters): "Illustrative image generated for editorial purposes; not affiliated with or endorsed by any toy or technology brand." No rule yet says when it is required (#295).

## Where this fits

Public principle: Principle 13 in `docs/briefs/ai-ethics-and-operations.md` (also on the `/ai-ethics` page). Studio field: `apps/studio/schemas/objects/aiImageFields.ts`.
