# Sanity's built-in AI tools: what we found and what we decided

| Field | Value |
|---|---|
| Date | 2027-01-02 |
| Issue | [#219](https://github.com/bex-sugartown/sugartown/issues/219) |
| Requirements | [sanity-ai-content-pipeline-ai-prd.md](../briefs/sanity-ai-content-pipeline-ai-prd.md) |
| Method | Sanity's docs read on 2027-01-02, plus a read of this project's plan and dataset. No AI action was run |

## Decision

**Adopt none of Sanity's built-in AI tools for now, and run no test. Claude Code with the Sanity MCP server stays the way AI drafts are written.** Bex decided on 2027-01-02 to stop at the research.

- No tool passes every governance gate on the documents alone, and there is almost nothing to fill in: 2 of 53 nodes lacked an excerpt, (measured 2027-01-02), and no alt text was empty (measured 2026-11-10).
- `excerpt` stays Tier 3, written by people only. Nothing was tested that would support changing it.
- No spending cap is needed today. The Free plan stops at 1,000 AI credits a month and cannot go over.

| # | Option | Verdict | Why |
|---|---|---|---|
| A | AI Assist plugin | Reject | Fails G8: 3 documents from the day it was installed, 2026-05-02, were still in the dataset 8 months later. Also needs the Growth plan |
| B | Custom field actions through the plugin | Hold | Best fit for an editor (U1, U4, U6), but it needs Growth and G1, G2, G3 and G5 are untested |
| B2 | The same actions with no plugin | Hold | Free, but it relies on a Studio feature that Sanity marks internal and can change without notice |
| C | Content Agent | Hold | Free, and nothing is written until Confirm. Works outside the document (U1 and U4 score 0), and G2 and G5 are untested |
| D | Functions calling Agent Actions | Reject | Fails G2: a function can publish. Nobody sees the value first |
| E | Workflows | Reject | Fails G1 and G2 as its cookbook is written: work that raises no flag is published with no person involved. Still early access |
| F | Claude Code and MCP | Keep | In use today. It can publish, so it also fails G2 as worded; the Human-Publishes Rule is what stops it |

**Look again when** there is a real backlog of fields to fill, or on the PRD's review date, 2027-02-10. B2 and C can be tried on Free at no cost.

**Follow-ups declined:** the two pilot epics in the PRD (`sanity-ai-poc-alt-text`, `sanity-ai-poc-excerpt-and-decision`), because the gap is 2 documents.

## Leftovers removed

The dataset held 11 `sanity.assist.*` documents: 1 instruction document and 10 records of finished tasks. Three date from 2026-05-02, when the plugin was installed. The other 8 are older, so another Sanity AI tool made them. Nothing referred to any of them. On 2027-01-02 they were copied to a local file and deleted, and a count with a token returned 0 afterwards. Whether the plugin's "Sanity AI" token still exists was not checked.

The PRD's own check (SAI-12) counted only one document type and would have missed all 11.

"Pass (docs)" below means a Sanity page states it. Nothing was tested here.

## Options and plan

| # | Option | Plan needed | Source |
|---|---|---|---|
| A | AI Assist plugin | Growth | https://www.sanity.io/docs/studio/install-and-configure-sanity-ai-assist |
| B | Custom field actions, through the AI Assist plugin | Growth | https://www.sanity.io/docs/studio/ai-assist-field-actions |
| B2 | Same Agent Actions calls, from Studio's own field action hook, no plugin | Free includes Agent Actions | https://www.sanity.io/pricing |
| C | Content Agent | Free includes it | https://www.sanity.io/pricing |
| D | Function calling Agent Actions | Free includes both | https://www.sanity.io/pricing |
| E | Workflows | Early access | https://www.sanity.io/docs/workflows/prerelease |
| F | Claude Code and MCP | Free, in use today | https://www.sanity.io/docs/ai/mcp-server |

B2 is new; the PRD does not list it. It scores as B, with three differences:

- No plugin, so no plugin documents or token are expected (T-5).
- It uses `document.unstable_fieldActions`, which Studio 5.31.2 marks `@internal` in its type files. Sanity can change it without notice.
- Nobody has shown it working in this Studio (T-1, T-8).

## Scores by option

### Option A

| Criterion | Result |
|---|---|
| G1 Human gate | Untested, T-1. Image description runs by itself when the image changes unless `updateOnImageChange: false` (https://github.com/sanity-io/plugins/blob/main/plugins/@sanity/assist/README.md) |
| G2 Never publishes | Untested, T-1. Versions before 6.2.1 could overwrite published content (https://github.com/sanity-io/plugins/blob/main/plugins/@sanity/assist/CHANGELOG.md) |
| G3 Provenance | Untested, T-2. History records an author and sometimes an `actor` (https://www.sanity.io/docs/http-reference/history) |
| G4 Spend control | Untested, T-6. The credits page does not list AI Assist as a credit user (https://www.sanity.io/docs/platform-management/how-ai-credits-work) |
| G5 Scope control | Untested, T-3. `aiAssist.exclude` is documented (https://www.sanity.io/docs/studio/install-and-configure-sanity-ai-assist) |
| G6 Reversible | Untested, T-4. History lasts 3 days on Free, 90 on Growth (https://www.sanity.io/docs/user-guides/history-experience) |
| G7 Data terms | Open, T-7. Providers are listed (https://www.sanity.io/legal/third-party-sub-processors); provider retention is "a few days" (https://www.sanity.io/legal/tos-ai) |
| G8 Removable | **Fail.** The plugin stores its own documents and a token (https://www.sanity.io/docs/studio/install-and-configure-sanity-ai-assist). Measured 2027-01-02: 3 of the 11 `sanity.assist.*` documents then in the dataset date from 2026-05-02, the day it was installed |
| U1 In context | 2. Sparkle on the field (https://www.sanity.io/docs/user-guides/ai-assist-working-with-instructions) |
| U2 Clicks | 1. Open the sparkle menu, then pick the instruction (https://www.sanity.io/docs/user-guides/ai-assist-working-with-instructions) |
| U3 Visible instruction | 1. Written instructions are visible (https://www.sanity.io/docs/user-guides/ai-assist-working-with-instructions); the built-in image description offers no prompt to edit (https://www.sanity.io/docs/studio/install-and-configure-sanity-ai-assist) |
| U4 Edit in place | 2. Writes to the configured field (https://www.sanity.io/docs/studio/install-and-configure-sanity-ai-assist) |
| U5 Legible failure | Untested, T-8 |
| U6 No terminal | 2. Set-up aside, Studio only (https://www.sanity.io/docs/user-guides/ai-assist-working-with-instructions) |

### Option B

| Criterion | Result |
|---|---|
| G1 Human gate | Untested, T-1. Writes go to a draft by default (https://www.sanity.io/docs/agent-actions/operations); `noWrite` can return the value without saving (https://www.sanity.io/docs/agent-actions/agent-action-cheatsheet) |
| G2 Never publishes | Untested, T-1. Never changes a published document unless `forcePublishedWrite` or `liveEdit` is set (https://www.sanity.io/docs/agent-actions/operations) |
| G3 Provenance | Untested, T-2. (https://www.sanity.io/docs/http-reference/history) |
| G4 Spend control | **Pass (docs).** Returns 429 when the plan or budget is used up (https://www.sanity.io/docs/agent-actions/troubleshooting). Free quota read from the account: 1,000 credits, no overage |
| G5 Scope control | Untested, T-3. `aiAssist.exclude` has **no effect** on Agent Actions; use `readOnly`, `hidden` or `target` (https://www.sanity.io/docs/agent-actions/agent-action-cheatsheet) |
| G6 Reversible | Untested, T-4. (https://www.sanity.io/docs/user-guides/history-experience) |
| G7 Data terms | Open, T-7. Providers are listed (https://www.sanity.io/legal/third-party-sub-processors); provider retention is "a few days" (https://www.sanity.io/legal/tos-ai) |
| G8 Removable | Untested, T-5. The plugin route adds the same documents and token as A (https://www.sanity.io/docs/studio/install-and-configure-sanity-ai-assist) |
| U1 In context | 2. Action sits in the field menu (https://www.sanity.io/docs/studio/ai-assist-field-actions) |
| U2 Clicks | 1. Open the menu, then pick the action (https://www.sanity.io/docs/studio/ai-assist-field-actions) |
| U3 Visible instruction | Untested, T-8. The instruction is in code (https://www.sanity.io/docs/studio/ai-assist-field-actions) |
| U4 Edit in place | 2. Output goes to the field the action started from (https://www.sanity.io/docs/studio/ai-assist-field-actions) |
| U5 Legible failure | Untested, T-8 |
| U6 No terminal | 2. Studio only once deployed (https://www.sanity.io/docs/studio/ai-assist-field-actions) |

### Option C

| Criterion | Result |
|---|---|
| G1 Human gate | **Pass (docs).** Nothing is written until Confirm (https://www.sanity.io/docs/content-agent/introduction) |
| G2 Never publishes | Untested, T-1. Docs say it will not publish or delete (https://www.sanity.io/docs/content-agent/introduction); G2 requires a test |
| G3 Provenance | Untested, T-2. (https://www.sanity.io/docs/http-reference/history) |
| G4 Spend control | **Pass (docs).** AI pauses at the limit; a run already started finishes (https://www.sanity.io/docs/platform-management/how-ai-credits-work) |
| G5 Scope control | Untested, T-3. The pages read describe no field exclusion; it can edit wherever the user can (https://www.sanity.io/docs/content-agent/introduction) |
| G6 Reversible | Untested, T-4. No rollback in the agent; use document history (https://www.sanity.io/docs/content-agent/introduction) |
| G7 Data terms | Open, T-7. Providers are listed (https://www.sanity.io/legal/third-party-sub-processors); provider retention is "a few days" (https://www.sanity.io/legal/tos-ai). Conversations may be kept up to 30 days (https://www.sanity.io/docs/content-agent/introduction) |
| G8 Removable | Untested, T-5. Nothing to install; instructions live in org and account settings (https://www.sanity.io/docs/content-agent/custom-instructions) |
| U1 In context | 0. Dashboard panel, outside the document (https://www.sanity.io/docs/content-agent/introduction) |
| U2 Clicks | 0. Prompt, review, confirm (https://www.sanity.io/docs/content-agent/introduction) |
| U3 Visible instruction | 1. You see your own prompt; org instructions are visible to admins only (https://www.sanity.io/docs/content-agent/custom-instructions) |
| U4 Edit in place | 0. Proposals sit in a Changes tab (https://www.sanity.io/docs/content-agent/introduction) |
| U5 Legible failure | Untested, T-8. A too-large request can end with no proposals (https://www.sanity.io/docs/content-agent/introduction) |
| U6 No terminal | 2. Browser only (https://www.sanity.io/docs/content-agent/introduction) |

### Option D

| Criterion | Result |
|---|---|
| G1 Human gate | Untested, T-1. Runs on a content event, so nobody is shown the value (https://www.sanity.io/docs/functions/functions-introduction); a draft is written by default (https://www.sanity.io/docs/agent-actions/operations) |
| G2 Never publishes | **Fail (docs).** Functions can use the full range of Sanity APIs, publishing included (https://www.sanity.io/docs/functions/functions-introduction) |
| G3 Provenance | Untested, T-2. (https://www.sanity.io/docs/http-reference/history) |
| G4 Spend control | **Pass (docs).** Agent Actions return 429 at the limit (https://www.sanity.io/docs/agent-actions/troubleshooting) |
| G5 Scope control | Untested, T-3. `aiAssist.exclude` has no effect (https://www.sanity.io/docs/agent-actions/agent-action-cheatsheet) |
| G6 Reversible | Untested, T-4. (https://www.sanity.io/docs/user-guides/history-experience) |
| G7 Data terms | Open, T-7. Providers are listed (https://www.sanity.io/legal/third-party-sub-processors); provider retention is "a few days" (https://www.sanity.io/legal/tos-ai). Functions also use AWS (https://www.sanity.io/legal/third-party-sub-processors) |
| G8 Removable | Untested, T-5. (https://www.sanity.io/docs/functions/functions-introduction) |
| U1 In context | 0. Event-driven, no editor surface (https://www.sanity.io/docs/functions/functions-introduction) |
| U2 Clicks | Untested, T-8 |
| U3 Visible instruction | Untested, T-8 |
| U4 Edit in place | Untested, T-8 |
| U5 Legible failure | Untested, T-8 |
| U6 No terminal | Untested, T-8 |

### Option E

| Criterion | Result |
|---|---|
| G1 Human gate | **Fail (docs, as the cookbook is written).** A person sees only flagged work; clean work goes straight to publishing (https://www.sanity.io/docs/workflows/cookbook-ai-content-pipeline) |
| G2 Never publishes | **Fail (docs, as written).** The Publishing stage publishes the document (https://www.sanity.io/docs/workflows/cookbook-ai-content-pipeline) |
| G3 Provenance | Untested, T-2. The cookbook records `verifiedBy` on approval (https://www.sanity.io/docs/workflows/cookbook-ai-content-pipeline) |
| G4 Spend control | **Pass (docs).** Its Agent Actions return 429 at the limit (https://www.sanity.io/docs/agent-actions/troubleshooting) |
| G5 Scope control | Untested, T-3. Engine checks are advisory only (https://www.sanity.io/docs/workflows/prerelease) |
| G6 Reversible | Untested, T-4. (https://www.sanity.io/docs/user-guides/history-experience) |
| G7 Data terms | Open, T-7. Providers are listed (https://www.sanity.io/legal/third-party-sub-processors); provider retention is "a few days" (https://www.sanity.io/legal/tos-ai) |
| G8 Removable | Untested, T-5. The engine stores its own definition and instance documents (https://www.sanity.io/docs/workflows/prerelease) |
| U1 In context | Untested, T-8 |
| U2 Clicks | Untested, T-8 |
| U3 Visible instruction | Untested, T-8 |
| U4 Edit in place | Untested, T-8 |
| U5 Legible failure | Untested, T-8 |
| U6 No terminal | Untested, T-8 |

### Option F

| Criterion | Result |
|---|---|
| G1 Human gate | Untested, T-1. Patches normally go to drafts (https://www.sanity.io/docs/ai/mcp-server); the gate itself is a CLAUDE.md rule |
| G2 Never publishes | **Fail (docs).** The server has a `publish_documents` tool (https://www.sanity.io/docs/ai/mcp-server); only our rule stops it |
| G3 Provenance | Untested, T-2. (https://www.sanity.io/docs/http-reference/history) |
| G4 Spend control | Untested, T-6. Patching uses no Sanity credits (https://www.sanity.io/docs/ai/mcp-server); Claude usage has a separate limit |
| G5 Scope control | Untested, T-3. (https://www.sanity.io/docs/ai/mcp-server) |
| G6 Reversible | Untested, T-4. (https://www.sanity.io/docs/user-guides/history-experience) |
| G7 Data terms | Open, T-7. Needs Claude terms, which are outside this research |
| G8 Removable | Untested, T-5. (https://www.sanity.io/docs/ai/mcp-server) |
| U1 In context | 0. Runs in an AI client, not Studio (https://www.sanity.io/docs/ai/mcp-server) |
| U2 Clicks | Untested, T-8 |
| U3 Visible instruction | Untested, T-8 |
| U4 Edit in place | Untested, T-8 |
| U5 Legible failure | Untested, T-8 |
| U6 No terminal | Untested, T-8 |

## Tests, none run

Each `T-` reference above points here. They are the checks a future pilot would run.

| ID | Test | Covers |
|---|---|---|
| T-1 | Run on a published test document. Published `_rev` unchanged, draft holds the value | G1, G2, SAI-2 |
| T-2 | Read the draft's history with a token. Is the AI run distinguishable from a person's edit? | G3, R4 |
| T-3 | Try `slug`, `publishedAt` and `client`. Action absent or refused | G5, SAI-6 |
| T-4 | Discard the draft, then restore an earlier revision | G6 |
| T-5 | Remove the option. Count `sanity.assist.*` documents, tokens and dependencies | G8, SAI-12 |
| T-6 | Compare the AI usage figure before and after one run | G4 |
| T-7 | Bex reads and accepts the terms. A decision, not a test | G7 |
| T-8 | Bex uses it in Studio and scores U1 to U6. Force one failure | U1 to U6 |

## What the sources say

"Read" is what a source states. "Inferred" is a conclusion drawn from it.

### R1: is the SUG-95 context bug fixed?

**Verdict: probably never a plugin bug. Not proven; needs one test run.**

- Read: AI Assist sends the schema, "but not any content unless you explicitly include references to fields" in the instruction. https://www.sanity.io/docs/user-guides/ai-assist-working-with-instructions
- Read: the SUG-95 instruction is still in the dataset (`sanity.assist.schemaType.caseStudy`, created 2026-05-02). It holds plain text only. It names "the client field, role field" in words, with no field reference inserted.
- Read: the voice and accuracy rules were saved as four separate document instructions, not as AI Context inserted into the excerpt instruction.
- Read: no changelog entry from 6.0.6 to 7.0.4 describes a fix for missing document content. https://github.com/sanity-io/plugins/blob/main/plugins/@sanity/assist/CHANGELOG.md
- Inferred: the model received no document values because none were referenced. This fits identical output on different documents.
- Read: 6.2.1 (2026-09-21) fixed image description failing or overwriting published content on a document that was just published. Same changelog.

**Open:** unproven, because a rerun needs Growth. `docs/conventions/ai-assist-conventions.md` still describes it as a plugin bug.

### R2: does the plan include AI features?

**Verdict: Free plan. Content Agent and Agent Actions are included. AI Assist is not.**

- Read: project plan "Free", organization plan "Free", both active (`subscriptions_get`).
- Read: AI usage quota 1,000 credits a month, no overage, 0 used in January (`subscriptions_get`, organization).
- Read: the Free column lists Content Agent, Agent Actions and 1,000 credits. AI Assist is listed under Growth, $15 per seat a month. https://www.sanity.io/pricing
- Read: 1 billable seat (`non_viewer_users`: 1).
- `SUG-95`'s table says Content Agent and Agent Actions are not on Free. That is out of date.

**Open:** no AI action has been run on this project under Free. Bex can confirm the plan in Manage.

### R4: can a run be traced to a person?

**Verdict: partly documented. Needs test T-2.**

- Read: Manage shows AI usage by user. https://www.sanity.io/docs/platform-management/how-ai-credits-work
- Read: history records an `author`, and since 2026-12-16 an `actor` when an agent or app acts for a user. https://www.sanity.io/docs/http-reference/history
- Read: the Activity Feed is not a complete record of content changes. https://www.sanity.io/docs/platform-management/activity-feed
- Read: history is kept 3 days on Free, 90 on Growth. https://www.sanity.io/docs/user-guides/history-experience
- Inferred: "document history only" cannot be the SAI-3 marker on Free, because the record is gone after 3 days.

**Open:** whether Agent Actions or AI Assist set `actor`. No page read says which instruction produced a value is stored.

### R5: sub-processors and retention

**Verdict: known. Acceptance is Bex's.**

- Read: generative AI sub-processors are OpenAI, Anthropic and Braintrust (log analysis, anonymized), all in the US. Google supplies Gemini. https://www.sanity.io/legal/third-party-sub-processors
- Read: the AI terms (2025-02-06) say inputs are not used to train models, and may be kept "for a few days" by providers. Sanity may change AI partners without notice. Using a feature accepts the terms. https://www.sanity.io/legal/tos-ai
- Read: Content Agent conversations may be stored up to 30 days. Unconfirmed proposals can be read through the API by anyone with project access. https://www.sanity.io/docs/content-agent/introduction
- The two lists differ: the AI terms name Pinecone and not Braintrust.

**Open:** no retention period specific to Agent Actions or AI Assist was found.

### R7: is the `vX` API stable enough?

**Verdict: acceptable for a pilot, not for a rollout.**

- Read: Agent Actions are still experimental and may change at any time. Only `vX` is accepted. https://www.sanity.io/docs/agent-actions/introduction and https://www.sanity.io/docs/agent-actions/troubleshooting
- Read: no changelog title from 2026-10-04 to 2027-01-01 mentions Agent Actions. https://www.sanity.io/docs/changelog
- That is weak evidence. I checked titles, not every entry, and the changelog has no Agent Actions category.

**Open:** re-check on 2027-02-10, as the PRD plans.

### R8: are Workflows a candidate this quarter?

**Verdict: no. Confirmed again.**

- Read: still early access at 0.42 (2026-12-16), with breaking changes allowed in minor releases. Engine checks are advisory. You run the runtime. https://www.sanity.io/docs/workflows/prerelease
- Read: the AI pipeline cookbook publishes unflagged work with no person involved. https://www.sanity.io/docs/workflows/cookbook-ai-content-pipeline

**Open:** nothing for this epic.

### R9: can a second dataset host the POC?

**Verdict: yes, there is room. It is not needed.**

- Read: one dataset, `production`, public (`list_datasets`). Quota is 2 on Free (`subscriptions_get`).
- The 2026-11-10 decision is named test documents on production, so this is the fallback. A second dataset on Free is also public.

**Open:** nothing.

### Not settled here

R3 and R6 need a prototype. Docs say Agent Actions write to drafts by default (https://www.sanity.io/docs/agent-actions/operations) and that `image-description` takes an instruction (https://www.sanity.io/docs/agent-actions/targets-paths).
