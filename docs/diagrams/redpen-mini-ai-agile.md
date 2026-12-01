# Red-pen claim table: mini AI-agile

**Diagram:** `docs/diagrams/diagram-mini-ai-agile.mmd`
**Published in:** #116 node "AI Illustration Review: The Node That Audited Itself", `mermaidSection` `miniagile001` (draft, not published)
**Measured:** 2026-12-01

The diagram shows a proposed working order, not the full current process. Steps that are not current practice say "planned" in their label, and the caption says so. The site's renderer strips `style` and `classDef` lines (`apps/web/src/components/PageSections.jsx`), so nothing in this diagram relies on colour or a dashed box; the dotted loop is diagram syntax and does render.

| Diagram element | Evidence (file / mechanism) | Class |
|---|---|---|
| 1. Frame: PM states problem and done-when | `CLAUDE.md` §Restate the goal before ad hoc work; §Issue status, start review for a bare issue | convention |
| 2. Rule: one checklist, an owner per line | `docs/ai/ai-generated-images.md` §Pre-publish image gate (`6331e1cb`): each line tagged `[script]`, `[review]` or `[Bex]` | convention |
| 3. Check: AI scripts the `[script]` lines | `apps/web/scripts/lib/image-rules.cjs`, `pnpm validate:content` check M (#284) | enforced-by-code |
| 4. Audit and fix live: AI finds, PM publishes fixes | `docs/ship-prompt.md` step 2b runs `pnpm validate:content` on all live content; it stopped the 2026-12-01 ship on 6 images, which Bex then published fixes for; open findings in #295 | convention (a prompt step running code) |
| 5. Release: check, policy page, release note | `/st-ship --release` invokes `docs/workflows/release-assistant-prompt.md`; `pnpm check:release` requires a release-notes file and a published Sanity `releaseNote`. The policy page shipping in the same version is convention | convention |
| 6. Build: AI drafts with examples that pass | `docs/write-pipeline-prompt.md` §0b, working draft; §9 step 4 runs check M before handover | convention |
| 7. One review (planned), then PM reads as a reader | Not current practice: #116 has six red-pen round files in `docs/reviews/red-pen/` (`ls docs/reviews/red-pen \| grep ai-illustration`, 2026-12-01), four before the 2026-11-30 rewrite | roadmap |
| 8. Announce: PM publishes | CLAUDE.md §The Human-Publishes Rule | convention |
| 9. Learn: findings become issues | `CLAUDE.md` close-out step 5c; `SUGARTOWN_DEV/conventions/process-feedback-loop.md` three-strike rule | convention |
| Dotted loop: every ship re-checks live images (script lines) | `docs/ship-prompt.md` step 2b, all live content each ship; #285 closed 2026-12-01 under its kill criterion | convention (a prompt step running code) |
| Owner named in each label (PM, AI, both) | Who does what is by discipline, not enforced | convention |
| Caption: "Steps marked planned are not how we work yet" | Row 7 above | measured |

Bottom-left label zone (`docs/diagrams/README.md` rule 4): applies to images flagged AI-generated. A `mermaidSection` has no AI-Generated field (gap filed on #295), so no label is drawn over it today.
