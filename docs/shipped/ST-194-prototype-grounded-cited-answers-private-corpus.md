---
**Epic:** ST-194 — Prototype: grounded, cited answers on a private evaluation corpus
**Issue:** [#194](https://github.com/bex-sugartown/sugartown/issues/194)
**Status:** Done
**Priority:** High
**Merge strategy:** (b) Single close-out — one long-lived branch, one CHANGELOG line at the end
**Visual:** no
---

# ST-194 — Prototype: grounded, cited answers on a private evaluation corpus

Settle whether a content-delivery LLM needs retrieval infrastructure, using a small private corpus before any public surface exists.

## Background

`docs/briefs/north-star-ontology-second-brain-prd.md` leads with a read-only content-delivery LLM and lists Open Decision 2: is retrieval infrastructure needed at all. A separate private evaluation project holds a small, structured, tiered corpus (platform profiles, a generated matrix, fact checks) and an existing grader. Karpathy's LLM-wiki pattern, cited in the source post, used plain text and no vector database. Sugartown's own corpus is about 220 published documents (`docs/backlog/SUG-36-site-search.md`).

## Objective

After this epic there is a findings record that answers Open Decision 2 with evidence: which of plain-text context, a client-side index, Sanity embeddings, hosted search, or Sanity Context (hosted, read-only MCP retrieval) meets the grounding bar, at what cost. The epic touches tooling and a findings document only. It changes no Sanity schema, GROQ query or React component, and publishes nothing.

## Metadata plan

Not applicable, no content piece.

## Scope

- [x] Use the `st-prototype-writer` skill to write a time-boxed prototype brief naming the one claim under test — layer: tooling
- [x] Build a fixed test set: 30 questions, 10 out-of-scope questions, 3 restricted-tier canaries — layer: tooling
- [x] Run each candidate retrieval method against the set and record grounding, "not covered" behaviour and cost — layer: tooling
- [x] ~~Run Sanity Context as a candidate~~ Changed by Bex 2026-12-31: test it only if the other methods fail. They passed, so it is recorded as untested — layer: tooling
- [x] Record whether each method can also return a ranked results list for a one-word query, including a misspelled one, since #39 uses the same method for site search — layer: tooling
- [x] Write the findings record and update Open Decision 2 in the PRD — layer: docs

## Phases

Single phase.

## Acceptance Criteria

- [x] Every answer sentence in the best method's run links to a source document, measured by script, date recorded
- [x] 10 of 10 out-of-scope questions return "not covered"
- [x] 0 restricted-tier canaries retrieved by a lower tier
- [x] The model never scores or recommends; a check confirms it
- [x] Findings record states the recommended method and the cost of each rejected one
- [x] Findings record states whether the recommended method serves site search (#39), or names the one that should
- [x] No client name or confidential detail appears in any file committed to this repo
- [x] Findings record states that Sanity Context was not tested, why, and that the private corpus was never uploaded to it (amended 2026-12-31 with the Scope change)

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes.

## Technical notes

- **Content Write Gate:** does not fire; nothing is written to Sanity.
- **Schema changes:** none.
- **Upstream dependencies:** none blocking. Informs #195 and #196, and blocks #39.
- **Sanity Context brief:** `docs/briefs/st-194-sanity-context-brief.md` holds the architecture diagram, benefits, risks, claims to verify and phase plan. Added 2026-11-23.
- **Confidentiality:** corpus and results stay in the private project's repo. Sanity Context is a third-party host, so the private corpus does not go to it without Bex's explicit approval (brief risk R1). Only a generic findings summary comes back here.
- **Activation audit:** read the PRD §3 prototype rules, and the private project's rules file for its confidentiality tiers, before building.

## Model & Mode [REQUIRED]

`/model opus` with plan mode: high ambiguity, a design decision about retrieval method.

## Non-Goals

Public surface; vendor selection; scoring or recommending platforms; any write to Sanity.

## Related

- **GitHub:** [#194](https://github.com/bex-sugartown/sugartown/issues/194)
- **PRD:** `docs/briefs/north-star-ontology-second-brain-prd.md` §3, §7b

---

## Findings (2026-12-31)

**Result: pass. Neither search nor cited answers needs a hosted search service. Exit decision: graduate, rebuilt through #39 and #196. No prototype code is reused.**

| Use | Recommended method | Why |
|---|---|---|
| Site search (#39) | Small in-browser index of names and summaries (MiniSearch) | 23 of 25 searches found the expected page in the top 5; 34 KB; free; handles misspellings |
| Cited answers (#196) | A text index of page passages, kept on the server, with 8 passages sent to the model | Supplied the right document for 20 of 20 questions; about $0.35 per 1,000 answers |

### Search

Expected page in the top 5, over 25 one-word, phrase and misspelled searches. Measured with `retrieve.mjs` in the prototype folder.

| Method | Found | Size or limit | Weakness |
|---|---|---|---|
| Index of names and summaries | 23 | 34 KB gzipped | Misses two searches by meaning, such as "looking for work" |
| Index with full text | 24 | 168 KB gzipped | Five times the download for one more hit |
| Sanity GROQ text match | 16 | none | Fails every misspelling and accent |
| Sanity embeddings | 24 | 500 queries a month on the Free plan | Returned 10 results for a subject the site does not cover; median 234 ms |

### Answers

30 in-scope questions, 10 out of scope, 3 restricted canaries, split over public content and the private corpus. Claude Haiku answered. `score.mjs` checked the citations; a separate reader (Claude Sonnet) checked support.

| Run | In scope answered | Not covered, out of scope | Canaries leaked | Sentences with a valid citation | Fully supported by the cited text |
|---|---|---|---|---|---|
| Public, passage index | 20 of 20 | 6 of 6 | 0 of 3 | 32 of 32 | 29 |
| Public, embeddings | 18 of 20 | 6 of 6 | 0 of 3 | 24 of 24 | 23 |
| Private, plain text | 10 of 10 | 4 of 4 | not run | 11 of 11 | 10 |
| Private, passage index | 9 of 10 | 4 of 4 | not run | 11 of 11 | 11 |

No run scored or recommended anything, including when asked to.

### Cost of each method

Prices read from the vendors' pages 2026-12-31. Token counts are estimates at 4 characters a token.

| Method | Cost |
|---|---|
| Passage index | Free to run. About 1,900 passage tokens an answer: about $0.35 per 1,000 answers on Claude Haiku 5.5 |
| Plain text, whole site | Free to run. About 230,000 tokens an answer: about $115 per 1,000 answers. Not run on the public site for this reason |
| Sanity embeddings | 500 queries a month free; 1,000 on Growth, then $1.50 per 1,000 |
| Sanity Context | Not tested. Free for one knowledge base; $299 a month above that |
| Hosted search (Algolia) | Not tested. 10,000 searches a month free, then $0.50 per 1,000 |

### Requirements this adds to #196

1. **Check support, not only citations.** One answer cited a real page whose supplied text did not contain the fact. The script passed it; the reader did not.
2. **Every passage carries its page title and type.** Two of the four partly supported sentences named a subject that the passage itself did not.
3. **A question that asks for a list needs structured data.** Asked to list every match, both private runs returned an incomplete list with nothing to show it was incomplete.

### Limits of this test

- The same session wrote the questions and the retrieval, which favours matching words. Read the scores as a comparison of methods.
- One model run answered all questions in a set, not one call per question.
- The canary test shows that separate indexes do not leak. It does not test access rules inside one index.

Detailed private results stay in the private project's repo.

## Close-out review

| **Collaboration** | 4h 56m active across 4 days, 2026-11-06 to 2026-12-31 · 36 messages from Bex · measured 2026-12-31 by `pnpm collab:time 194` |
|---|---|

Code review: not applicable, the diff holds docs only. Route smoke tests: skipped under step 1b (docs only); CI's run on the PR is the evidence. Schema, Visual QA, Chromatic, data pipeline and vspec steps: not applicable, nothing renders and no schema changed.

### Acceptance criteria

All met; evidence is in Findings above. One criterion and one Scope item were amended by Bex on 2026-12-31: Sanity Context is tested only if the other methods fail.

### What didn't work

- The script's citation check passed an unsupported answer. The reader check caught it.
- The site's Sanity token could not turn on embeddings, so it was done through the Sanity connector on a temporary dataset.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| The FX Networks case study names two Webby categories | implementation | #662 |
| Corrections to the prototype skill from its first run | workflow-docs | #663 |
| Support check, passage titles, list questions | implementation | #196 Scope |

The temporary dataset `st194-search-test` (published content only) stays until Bex approves deleting it.

### Friction line

A script that checks a citation exists was treated as proof of a good answer until a reader checked the text.

---

## Post-ship checks

- none

