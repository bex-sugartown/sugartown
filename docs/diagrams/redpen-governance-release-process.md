# Red-pen — Governance release process diagram

**Diagram source:** `docs/diagrams/diagram-platform-release-process.mmd`, read at build time by `apps/web/src/pages/platform/GovernancePage.jsx` (`RELEASE_DIAGRAM`), so the page and the source cannot differ (#360).
**Published at:** `/platform/governance`, §03 Release process.
**Checked against:** `docs/workflows/release-assistant-prompt.md` v10 (#358), 2026-12-13.
**Rendered check:** local preview of `/platform/governance`, light and dark themes, 2026-12-13. Eight nodes, one labelled edge, and the caption all render.

| Diagram element | Evidence (file / mechanism) | Class |
|---|---|---|
| "Collect Signals" | Prompt STEP 0: reads `[Unreleased]`, verifies against git log | convention |
| "Source of Truth" | Prompt STEP 1, no gate | convention |
| "Normalize" | Prompt STEP 2, no gate | convention |
| "Draft CHANGELOG" | Prompt STEP 3A: drafted to a scratch file, `CHANGELOG.md` untouched | convention |
| "Draft Release Notes" | Prompt STEP 3B: drafted to a scratch file from the 3A draft | convention |
| Edge label "Release review" (the only labelled edge) | Prompt §RELEASE REVIEW: the one `AskUserQuestion` gate, and nothing is written before it | convention |
| "Write, Version + Commit" | Prompt STEP 3C items 1–7: writes files, bumps both `package.json`s, commits | convention |
| "Tag Release" | Prompt STEP 3D: annotated tag, no gate | convention |
| "Sanity Draft" | Prompt STEP 3E: `releaseNote` created as a draft, never published | convention |
| Caption "Release process: one review gate" | Prompt §HOW TO USE: "The release process has one gate" | convention |
| No push or GitHub Release node | Both are `/st-ship`'s, not `/st-release`'s (prompt STEP 3D, `docs/ship-prompt.md` steps 3 and 8). Left off on purpose. | convention |

Every row is `convention`: the prompt is followed by a session, and no validator enforces the order.
