# Red-pen: epic lifecycle diagram

**Diagram source:** `docs/diagrams/diagram-platform-epic-lifecycle.mmd`, read at build time by `apps/web/src/pages/platform/GovernancePage.jsx` (`WORKFLOW_DIAGRAM`), so the page and the source cannot differ (#360).
**Published at:** `/platform/governance`, §06 AI governance workflow.
**Checked against:** `CLAUDE.md`, `docs/epic-template.md` and `docs/workflows/ship-and-close-out.md` on 2026-12-28 (#574).
**Rendered check:** local preview of the page on 2026-12-28, light and dark themes.
**Roadmap items:** none drawn.

Each `[L…]` tag is a label chosen by a person: the governance layer that phase serves most. SUG-244 set them on 2026-07-26 from `governance-coverage.md`, which was retired on 2026-08-13 (SUG-284). The Evidence column names what backs each tag today.

| Diagram element | Evidence (file / mechanism) | Class |
|---|---|---|
| Intake `[L1]` AI Inventory | `/st-new-epic` Step 1 creates the issue; who does what is set in `docs/ai/agentic-caucus/risk-tiers.md` and `agent-cards.md` | convention |
| Planning `[L5]` Human Oversight | `docs/epic-template.md`, Pre-Execution Completeness Gate | convention |
| Design `[L5]` Human Oversight | `CLAUDE.md` §Phase 0 visual spec gate: Bex approves the visual spec before any code | convention |
| Implementation `[L6]` Compliance & Audit | `.husky/pre-commit` blocks a commit that fails its checks | enforced-by-code |
| Verification `[L6]` Compliance & Audit | `.github/workflows/ci.yml`; the code review in `CLAUDE.md` §Epic close-out sequence step 1c | enforced-by-code |
| Close-out `[L2]` Data Foundation | §Epic close-out sequence steps 5c to 8: the review, the epic doc in `docs/shipped/`, the CHANGELOG line, the closed issue | convention |
| Ship + Release `[L6]` Compliance & Audit | `docs/ship-prompt.md`; `main` takes only a pull request with green checks (`.github/rulesets/main.json`); a release adds the CHANGELOG version (`docs/workflows/release-assistant-prompt.md`) | enforced-by-code |
| Feedback `[L6]` Compliance & Audit | `docs/conventions/feedback-loop.md`: the monthly evidence digest and the friction line | convention |
| Arrows, Intake to Close-out | The status table in `CLAUDE.md` §Issue status = workflow stage | convention |
| Arrow, Close-out to Ship + Release | An issue is `Done` when merged into `next`; `/st-ship` then ships everything `Done` (`docs/workflows/ship-and-close-out.md`). Visual QA and Chromatic run here, once per batch, not in Verification | convention |
| Arrow, Ship + Release to Feedback | The digest reads `apps/web/src/generated/stats.json`, measured on the live site | convention |
| Dotted arrow, Feedback to Planning | `docs/conventions/feedback-loop.md`: a person reads the digest when choosing work. Nothing automatic | convention |
| Caption "Epic lifecycle — 8 phases, layer-tagged" | Eight boxes in the source | measured |

**Corrected on 2026-12-28:** "Release" is now "Ship + Release". Shipping has been its own step since 2026-08-19, and not every ship cuts a release.
