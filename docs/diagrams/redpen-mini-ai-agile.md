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
| 4. Audit live: run the check on everything published | `docs/ship-prompt.md` step 2b runs `pnpm validate:content` on all live content; it stopped the 2026-12-01 ship on 6 images | convention (a prompt step running code) |
| 5. Build: AI drafts against the rule | `docs/write-pipeline-prompt.md` §0b, working draft; §9 step 4 runs check M before handover | convention |
| 6. One review (planned), then PM reads as a reader | Not current practice: #116 has five red-pen round files in `docs/reviews/red-pen/` (`ls docs/reviews/red-pen \| grep ai-illustration`), four before the 2026-11-30 rewrite | roadmap |
| 7. Ship: post-ship checks | `docs/ship-prompt.md` steps 5 and 5b | convention |
| 8. Learn: findings become issues | `CLAUDE.md` close-out step 5c; `SUGARTOWN_DEV/conventions/process-feedback-loop.md` three-strike rule | convention |
| Dotted loop: a rule change re-audits everything (planned) | #285 "AI image re-audit script", open | roadmap |
| Owner named in each label (PM, AI, both) | Who does what is by discipline, not enforced | convention |
| Caption: "Steps marked planned are not how we work yet" | Rows 6 and the loop above | measured |

Bottom-left label zone (`docs/diagrams/README.md` rule 4): applies to images flagged AI-generated. A `mermaidSection` has no AI-Generated field (gap filed on #295), so no label is drawn over it today.
