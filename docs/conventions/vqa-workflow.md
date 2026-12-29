# Visual QA Workflow

**Origin:** SUG-195 (2026-06-30). Sugartown's VQA gate is defined in CLAUDE.md
§Visual Verification Rules: after every implementation epic, a vspec-to-build
comparison table flags every visual element as Match / Drift /
Missing / Unverified, produced at close-out and presented to Bex at the ship (`/st-ship` step
2e), where an issue stays `Done`, its merge reverted on the ship branch so it does not deploy,
until the explicit text **"Visual QA approved."** (#455: the
gate moved from close-out to the ship; its evidence did not change.)

This doc covers the tool that produces that evidence.

---

## The rationalisation problem

The VQA table has always been authored by the same session that wrote the code.
The model that wrote the CSS is also deciding whether the CSS matches the spec —
an inherent bias toward "looks done" over "matches the brief." The
design-reviewer subagent removes that bias by running the check in a fresh
context with no visibility into the implementation session: it knows the rules,
not the excuses.

Source concept: Carmen Rincon, "Design-reviewer sub agent in Claude Code"
(2026-06).

## The Design-Reviewer Subagent

**File:** [`.claude/agents/design-reviewer.md`](../../.claude/agents/design-reviewer.md)
**Model:** `claude-haiku-4-5-20251001` (fast and cheap — runs after every
implementation commit without session-cost concern).
**Tools:** `Read, Grep, Glob, Bash` — **no Write**. The agent proposes; the main
session decides and acts. The missing Write tool is the independent-review
guarantee, not an oversight.

### Invocation

From the main session, after an implementation commit, with a dev server running, save
light and dark screenshots of each page the vspec covers:

```bash
pnpm vqa:screenshots --out docs/drafts/{ID}/vqa http://localhost:5173/<path> [<more urls>]
pnpm vqa:screenshots --out docs/drafts/{ID}/vqa --width 375 http://localhost:5173/<path>
```

It prints one PNG path per page per theme (`scripts/vqa-screenshots.mjs`). Pass those paths:

> use the design-reviewer subagent to review [component or page]; screenshots: [paths]

The subagent has no browser. Without screenshots every row about how the page looks comes back
Unverified (#156), and the gate cannot clear until the main session renders those rows.

Examples:

> use the design-reviewer subagent to review the Ledger component
> use the design-reviewer subagent to review ProjectDetailPage

### What it reads

- The component/page CSS module and JSX under `apps/web/src/`.
- The Phase 0 vspec at `docs/drafts/SUG-{N}-*.vspec.html` or `docs/drafts/ST-{n}-*.vspec.html`, or inside `docs/drafts/ST-{n}/` or `docs/drafts/SUG-{N}/`, if one exists.
- The token source of truth `apps/web/src/design-system/styles/tokens.css`.
- Screenshots passed in the invocation, opened with Read.
- It may run `pnpm validate:tokens` and `pnpm validate:tokens --strict-colors`
  for corroboration.

### What it checks

Six dimensions, each mapped to a CLAUDE.md rule:

1. **Token compliance** — every colour/font property resolves through a
   `--st-*` token; raw hex/rgba/hsla is a Blocker; referenced tokens must exist.
2. **Phase 0 vspec comparison** — typography, spacing, colour, layout against the
   vspec when one is present.
3. **Component choice** — DS-primitive reuse; raw `<table>`/`<button>` or
   re-implemented primitives are Drift.
4. **Spacing contract** — no hardcoded `px` margins/padding; section-break
   tokens; parent-owns-gap.
5. **CSS class naming** — semantic names only; no location- or content-type
   prefixes.
6. **Dark mode** — `dark-pink-moon` token overrides present where expected.

### Output → the CLAUDE.md VQA gate

The subagent emits a Match / Drift / Missing / Unverified table with an Evidence column
(Rendered, Code or Validator), file/line references and Blocker/Note severity, ending in a
verdict (Blocker and Unverified counts + clears-the-gate?). A row about how the page looks is
Match only with Rendered evidence; with code alone it is Unverified.
That table **is** the evidence the CLAUDE.md VQA gate requires. The main session
presents it to Bex; Bex gives the "Visual QA approved" sign-off. The subagent
does not replace the human approval — it replaces the ad-hoc self-review that
used to stand in for structured evidence.

## Funnel review

**To review a click path rather than one page, run `pnpm vqa:flow <flow.json>` with a dev or
preview server running.** It follows only the steps in the flow file and writes PNGs,
`manifest.json` and `review.md` to the output folder. Keep a reusable flow in `docs/flows/`, and
any other in the issue's `docs/drafts/` folder.

1. Open every PNG and fill the agent columns of `review.md`. A row you could not see is
   Unverified (#156).
2. Leave the human columns empty for Bex.
3. File each finding Bex marks "issue". The review does not replace the Visual QA gate.

If the run prints `TRUNCATED`, the cap was reached: raise `maxCaptures` in the flow file or split
the flow before calling the review complete.

## What this does not do

- Does not give the final sign-off — the human still approves.
- Does not cover Chromatic VRT — that is a separate snapshot-regression gate.
- Does not review Sanity Studio UI or content quality — web CSS and component
  structure only.
- Does not auto-fix drift — read-only by design.
- Does not run in CI — on-demand invocation, not a pipeline step.
