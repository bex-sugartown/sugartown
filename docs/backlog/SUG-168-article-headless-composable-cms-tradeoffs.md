---
**Epic:** SUG-168 — Article: Headless, agents and the layer behind the UI (merges SUG-168 and SUG-169; cites ST-194 and ST-196)
**Issue:** [#52](https://github.com/bex-sugartown/sugartown/issues/52) (ST-52; GitHub is the tracker, the Linear link below is historical)
**Linear Issue:** [SUG-168](https://linear.app/sugartown/issue/sug-168)
**Aligned:** 2026-12-15
**Visual:** no
**Status:** Backlog
**Priority:** 🔵 Low
**Labels:** Content
**Merge strategy:** (a) Merge-as-you-go
---

# SUG-168 — Article: Headless, agents and the layer behind the UI

> **Rescoped 2026-12-15.** Originally "Headless/composable CMS trade-offs — front-end load vs
> built-in editorial experience". Rescoped to one article that also carries SUG-169's argument
> and cites the ST-194 and ST-196 prototype work, with Bex's job search as the spine.
> Reasoning and series fit: `docs/drafts/SUG-168-rescope/SUG-168-rescope-proposal.md` (local,
> gitignored). The filename keeps its original slug so inbound links still resolve. Priority
> and Status are unchanged; this rescope does not promote the epic.

## Model & Mode

Plain `/model sonnet`. Content epic, drafted through `/st-write-blog`; no architectural ambiguity.

## Background

Article thesis surfaced during [SUG-166](https://linear.app/sugartown/issue/SUG-166/glossary-completion-gap-fill-eds-vocabulary-import) glossary work (Headless CMS extended definition).

**Original core argument (SUG-168):** The real trade-off in headless/composable (MACH) is maximum front-end flexibility vs the perceived WYSIWYG editorial access of traditional platforms. Historically this kept headless in larger orgs with engineering resources. That perception is changing as the composable space matures: yes, there's more up-front front-end load to design a MACH system, but the editorial experience and flexibility can be deliberately built in for the long haul, rather than inherited from a template.

**Merged in from SUG-169:** Flexibility is often where stakeholder happiness is won or lost. Between the design system and the content model, you can deliberately architect enough give that business users *feel* they have the flexibility they need, without surrendering consistency.

**New trigger (2026-12-15):** a LinkedIn post by Ed Biden argues headless becomes the norm in 2027 because agents, not interfaces, become the front end, and that product value moves to data, business logic and APIs. A comment in that thread (Tommy Yau) adds the counterpoint: business rules often live in the UI, such as validation and required fields, and an agent calling an API skips them. Sugartown's schema validation, Content Write Gate and Human-Publishes Rule are a worked answer to that.

**Working thesis:** The layer agents will call is the layer I have spent my career building, and I am unemployed at the moment it becomes the valuable part.

**Spine (decided 2026-12-15): in.** Bex's own job search, in her voice.

**Series fit (decided 2026-12-15).** The Career Engineering series (part 1 `/articles/job-search-funnel-data-postmortem`, part 2 `/articles/i-automated-the-pipeline` ST-162, part 3 ST-241, part 4 ST-242) already tells the job-search story with data. This article is a standalone capstone published after part 4, not a numbered part 5: part 4 ends on being found, including by AI assistants, and this article is the same idea one level up (being callable by agents). Section 1 is two or three sentences plus links to the series, not a retelling. Part 4's close links here as "where this goes next".

**Section 4 (decided 2026-12-15): written as a plan.** It states the theories Bex is trying to prove and how each will be tested. Results are pending, so the article does not depend on ST-194 or ST-196.

Good fit for Bex voice + the platform/CMS positioning. Pairs with the /platform/cms and /platform/design-system surfaces and the glossary terms Headless CMS, Composable architecture, Content-as-code, Structured content, Flexibility, Reusability, Contribution Model, Content model.

Drafting tool: `/st-write-blog` when scheduled.

## Objective

After this epic there is one published article that argues the thesis above, in four parts: the search (short, linking to the series), what headless means once agents are the front end, business rules that live in the UI, and a stated plan to test whether a read-only agent can answer from published Sugartown content with sources. It touches one Sanity `article` document (draft until Bex publishes) and a local HTML working draft. It adds no schema field, GROQ query or React component.

## Metadata Plan

Chosen at Phase 0 by the taxonomy pre-flight query (`CLAUDE.md` §Taxonomy pre-flight), using existing documents first. Tool and platform names go in `tools[]`, not as tags.

| Type | Existing (use) | New (recommend) |
|---|---|---|
| Categories | Chosen at Phase 0 | None expected |
| Tags | Chosen at Phase 0 | None expected |
| Tools | Sanity, Claude, MCP where they exist | None expected |
| Glossary terms | Headless CMS, Composable architecture, Content-as-code, Structured content, Flexibility, Content model | None expected |

## Scope

- [ ] Phase 0: Bex confirms the title and reads the published parts 1 to 4 for overlap, once part 3 and report #1 (2026-12-14) are out — layer: content
- [ ] Verify the claims taken from the LinkedIn post against primary sources via `/st-fact-check` — layer: content
- [ ] Draft the article as an HTML working draft in `docs/drafts/` via `/st-write-blog`, all four sections — layer: content
- [ ] Taxonomy pre-flight, then create the Sanity draft for final review — layer: content
- [ ] Red-pen pass via `/st-red-pen` before Bex publishes — layer: content

## Phases

| Phase | What ships at the end | Gate | Done |
|---|---|---|---|
| 0 | Title confirmed; series overlap checked against published parts | Bex sign-off | [ ] |
| 1 | Claims verified, article drafted, Sanity draft created, red-pen done | none | [ ] |

Every Scope item above is covered by Phase 0 (item 1) or Phase 1 (items 2 to 5).

**Dependency:** publishes after ST-242 (part 4, proposed 2027-01-05). If part 4's report #1 numbers are weak, section 4's plan says so rather than skipping them.

**Claims to verify before anything is quoted:**

| Claim | Source | Status |
|---|---|---|
| Salesforce launched "Headless 360" in April | Ed Biden's post | Unverified |
| Anthropic teams tag Claude in Slack for data analysis and support tickets | Ed Biden's post | Unverified, one person's account |
| Under 0.5% of European ecommerce is optimised for agent experience | Comment on the post | Unverified, do not use |

## Non-Goals

- No Sanity schema, GROQ or React changes. This epic owns none.
- Not a numbered part of the Career Engineering series, and does not retell parts 1 to 4.
- Does not build ST-194 or ST-196. Those stay open as separate prototype and tooling epics; this article cites them.
- Does not change SUG-169's, ST-194's or ST-196's priority or status.
- Does not publish. Publishing is a separate, explicit instruction per the Human-Publishes Rule.
- Does not change Bex's LinkedIn headline or About summary. Bex is checking those against resume-factory separately.

## Acceptance Criteria

- [ ] Every figure or status claim in the article names the check or source behind it, and none of the three claims above appears without a primary source
- [ ] The article passes `/st-red-pen` and the anti-slop checks in `docs/brand/brand-voice-guide.md` (no em dashes, no filler transitions, no banned vocabulary)
- [ ] Section 4 states each theory and its test, and claims no results
- [ ] A Sanity draft exists with taxonomy chosen from existing documents, and `pnpm validate:content` passes
- [ ] SUG-169 carries a pointer saying it is folded into this epic

## Related

- **Linear:** [SUG-168](https://linear.app/sugartown/issue/sug-168)
- Folded in: `SUG-169-article-architecting-flexibility.md`
- Cited, not folded: `ST-194-prototype-grounded-cited-answers-private-corpus.md`, `ST-196-content-delivery-llm-read-only-cited-answers.md`
- Series context: ST-162, ST-241, ST-242 (Career Engineering)
- Backfilled by the Phase 2 parity audit — `docs/briefs/linear-to-github-migration-plan.md` §5.1
