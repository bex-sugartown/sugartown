---
**Epic:** ST-196 — Content-delivery LLM: read-only, cited, published-only answers
**Issue:** [#196](https://github.com/bex-sugartown/sugartown/issues/196)
**Status:** Done
**Priority:** High
**Merge strategy:** (b) Single close-out — one long-lived branch, one CHANGELOG line at the end
**Visual:** no
---

# ST-196 — Content-delivery LLM: read-only, cited, published-only answers

The read-only delivery layer that answers questions from published Sanity content with a source link on every sentence.

## Background

This is the lead theme of `docs/briefs/north-star-ontology-second-brain-prd.md`. It cannot start until the prototype (#194) chooses a retrieval method, the ontology spec tool (#197) gives it a referee, and the answer-surface vspec (#195) defines how answers render. The web client reads the `published` perspective only (`apps/web/src/lib/sanity.js`, perspective delegated to `contentState.js`).

## Objective

After this epic a query returns an answer built only from published documents, each sentence linked to its source, or "not covered". The epic touches the retrieval and answer layer and its tests. Rendering belongs to #39 Phase 3, which builds the surface designed in #195. It adds no Sanity schema field, and nothing the layer produces is written to Sanity.

## Metadata plan

Not applicable, no content piece.

## Scope

- [x] Retrieval over published content with a server-side passage index, 8 passages a question, as #194 found — layer: tooling
- [x] Every passage carries its page title and type (#194 finding 2) — layer: tooling
- [x] A support check: a sentence whose cited passage does not contain the fact is dropped (#194 finding 1) — layer: tooling
- [x] A question that asks for a complete list is answered from structured data or returns "not covered" (#194 finding 3) — layer: tooling
- [x] Answer assembly with a source link per sentence and "not covered" as the default — layer: tooling
- [x] Glossary terms answered with the unaltered Sanity definition text (US-003) — layer: tooling
- [x] Test set: 30 questions, 10 out-of-scope, 3 draft-only canaries (US-001, US-002) — layer: tooling. The set and its script are built; the live run is #667
- [x] Fallback to existing archive and taxonomy navigation when the layer is unavailable — layer: tooling. The endpoint says it is off; `/search` keeps its results (#39 Phase 3 shows them)

## Phases

Single phase. If the test set cannot pass on one method, stop and return to #194.

## Acceptance Criteria

- [ ] 100% of answer sentences in the test set link to a published document, measured by script, date recorded
- [ ] Every test-set sentence is fully supported by its cited passage, judged by a separate reader
- [x] 0 citations of draft-only documents across the test set
- [ ] 10 of 10 out-of-scope questions return "not covered"
- [x] A glossary question returns the Sanity definition unaltered
- [x] With the layer disabled, the fallback renders and no partial answer appears

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes.

## Technical notes

- **Content Write Gate / Human-Publishes Rule:** the layer is read-only and creates no documents.
- **Schema changes:** none.
- **Upstream dependencies:** #194 is done and #197 is shipped; #195 is approved. Bex decided on 2026-12-31 to build this switched off and add the paid API key later, so the live 30-question run waits for that key. Reads edges marked displayed in the ontology map only.
- **Activation audits:** re-read `apps/web/src/lib/contentState.js` and confirm production forces `published`.
- **Carbon cost:** pick the cheapest method that meets the criteria.

## Model & Mode [REQUIRED]

`/model opus` with plan mode: architecture and high ambiguity.

## Non-Goals

Writing or publishing; answering from model memory; querying drafts; vendor lock-in decided here.

## Related

- **GitHub:** [#196](https://github.com/bex-sugartown/sugartown/issues/196)
- **PRD:** `docs/briefs/north-star-ontology-second-brain-prd.md` §3, §7b

---

## Close-out review

| **Collaboration** | 4h 57m active across 3 days, 2026-11-06 to 2026-12-31 · 43 messages from Bex · measured 2026-12-31 by `pnpm collab:time 196` |
|---|---|

**Closed switched off, by Bex's decision of 2026-12-31** ("Build it switched off, I'll add a key later"). No Claude call has been made, so nothing here says how good the written answers are. #667 holds the key, the full test and the privacy text.

`Reviewed: code-review medium 5e6078ee^..5e6078ee; found 4, fixed 4, declined 0`

Route smoke tests: 123 of 123 pass locally, 2026-12-31 (`pnpm test:smoke`). Schema, Visual QA, Chromatic and vspec steps: not applicable, nothing renders and no schema changed. Data pipeline: not applicable.

### Acceptance criteria

| Criterion | Result | Evidence, 2026-12-31 |
|---|---|---|
| Every sentence links to a published document | Not run on live answers, #667 | The code drops a sentence with no matching quote (`answer.test.mjs`) |
| Every sentence supported, judged by a separate reader | Not run, #667 | Needs written answers |
| 0 citations of draft-only documents | Met | 3 of 3 drafts are absent from the index an answer can cite (`pnpm --filter web eval:answers --canaries`); the request sends no token and asks for `published` |
| 10 of 10 out-of-scope return "not covered" | Not run, #667 | Needs the model |
| Glossary definition unaltered | Met | `answer.test.mjs`; no model call is made |
| Layer disabled: fallback, no partial answer | Met for the endpoint | With no key it returns 503 and no answer text (`answer.test.mjs`); the page side is a #39 criterion |

Also measured: the right page is supplied for 30 of 30 in-scope questions, from 297 pages and 1,059 passages (`pnpm --filter web eval:answers`).

### What didn't work

- The code review found that a list question with a condition ("which case studies are long") was answered with the full list.
- The test script's own source check accepted any address that looked like a page.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Key, full live test and privacy text | implementation | #667 |
| Answer region on `/search` | implementation | #39 Phase 3 |

### Friction line

The script written to check sources could not fail on a made-up address; the code review caught it.

---

## Post-ship checks

- [ ] The endpoint is off on the live site: `curl -s -o /dev/null -w '%{http_code}' -X POST -H 'content-type: application/json' -d '{"question":"hello"}' https://sugartown.io/api/answer` prints 503
