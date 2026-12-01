# Red Pen — round 7 (length only): AI Illustration Review: The Node That Audited Itself

**Date:** 2026-12-01
**Document:** `drafts.node-ai-illustration-review-ethics-accessibility-ip`, rev `0tGQfK8nEPHW5iDCHPjRym`
**Brief (Bex):** propose a cut list; the node is 1,954 prose words against the node band of 600 to 1,800 (round 6: length economy weak).
**Scope:** cuts only. No new copy beyond the short replacement lines below. Prose words are counted by `bodyWords` in `scripts/export-draft/render.mjs`: text blocks only, not tables, code, callouts or captions, so the "What does a pass look like?" table is not a lever.

## Cut list

Each row's saving is measured on the exact text (whitespace word count).

| # | Location | Current | Proposed | Saves | Why | Decision |
|---|---|---|---|---|---|---|
| C1 | "What worked, and what did not?", the "What did not" list (`didnotlabel01` + 4 bullets) | "What did not:" + "The gate was never run, so the ✅ grades certified themselves." / "Empty alt text sat on a logged issue for fifty-six days." / "ChatGPT's label never reached a reader, because the CDN strips it." / "Image 3 was live on three published pages before anyone looked." | "What did not: everything in the audit above." | 39 | All four bullets restate the audit section; two are the repeats round 6 flagged ("fifty-six days", "three published pages") | approved |
| C2 | Post-mortem bullet 5 | "Round 3 of the review rated the structure strong. It checked that the beats were in order, not that they were the right beats." | (cut) | 24 | The closing paragraph makes the same point with the 16-minute read | approved |
| C3 | `pmhuman00001` | "…pulled it about sixteen minutes later. Two agent rounds had passed it. The human needed sixteen minutes." | "…pulled it about sixteen minutes later. The human needed sixteen minutes." | 6 | "Rounds two and three called it 'publishable'" already says it, one sentence earlier | approved |
| C4 | "What should it have looked like?" p1 (`shouldp00001`) | "Bex asked the product manager's question: in a normal workflow, how should this have rolled out? Formal agile would have given it discovery, a PRD, user stories, an epic and a roadmap slot: weeks of ceremony for one checklist. We did the opposite. We wrote first and checked later, and paid for it with six red-pen rounds, three post-mortems and an unpublish." | "Bex asked how this should have rolled out. Formal agile would have spent weeks of ceremony on one checklist. We did the opposite: wrote first, checked later, and paid for it with six red-pen rounds, three post-mortems and an unpublish." | 22 | The callout names the PRD and user stories it skips | approved |
| C5 | "How were they sourced?" p3 (`ws3qll6r`) and its three bullets | "The rest is standard practice … each question heads a group of rules above:" + three bullets (AI ethics and transparency; Accessibility; IP and brand safety) | "The rest is standard practice for editorial use, transformative works and brand safety. Bex set one question per risk, and each heads a group in the gate above." | 70 | The gate's three group headings are the same three questions. Loses one gloss ("the description a screen reader speaks in place of the image"); "alt text" is used from the TL;DR on without it | not approved |
| C6 | `whyhere00001` | "The rules come first, so you can check the images against them before I say how they did." | (cut) | 18 | Signposting; the next heading does the job | approved |

**Total: 179 words. 1,954 → about 1,775, inside the band.**

## Not cut, on purpose

- "It was. Bex raised it to High priority and left it there for fifty-six days … We counted." The first "fifty-six days" carries the scold; C1 removes the repeat.
- "Not legal advice…" (required), "They are good questions. I would like that on the record before what follows." (voice), "Eighty-five days…" (only place the full span appears).

## Gate 2 application log

**2026-12-01.** Bex chose "Approve all 6" on the first question and C4 and C6 only on the second. Read as C5 deliberately left out (the more specific answer wins); applied C1, C2, C3, C4, C6.

- `build.mjs` edited and rebuilt: 1,845 prose words, 70 blocks (from 1,954). About 45 over the 1,800 band; C5 (70 words) is the remaining lever.
- Sanity: revision-guarded `sanity exec` patch from `0tGQfK8nEPHW5iDCHPjRym`. The six cut blocks were matched by exact text and removed; the rest paired by position with live keys kept and non-text blocks carried over. Dry run listed 6 deletions and 3 changed blocks (`didnotlabel01`, `pmhuman00001`, `shouldp00001`). New rev `dLiKZer0A9dzpFnrs9X4nD`.
- `pnpm export:draft check`: all 5 sections match, stamp synced. `validate:content --doc` check M: all 4 images pass. Not checked in the browser: text-only cuts, and the sync check compares the rendered text.
- Not published.

**Unreviewed changes:** none.
