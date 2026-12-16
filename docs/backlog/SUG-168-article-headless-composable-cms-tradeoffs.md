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

**Design as data (added 2026-12-15).** The same thesis applies to the design system: value moves from the Figma file and the handoff to tokens, component contracts and rules held as data that people and agents can both read. Section 3 carries this as a design-system case beside the content-model case. Sugartown's evidence: `tokens/source/tokens.json` is the single source and `pnpm tokens:build` generates the CSS; `validate:tokens` and `validate:style-mirror` fail on drift; the local MCP server exposes `sugartown_get_tokens` and `sugartown_get_component`. The contrast case is Bex's experience with legacy developers and designers who could not meet in the middle, where the rules lived in people's heads and in a Figma file. **That account is Bex's to supply**; it stays about the handoff, with no named people or employers. The published case study `/case-studies/prestige-beauty-pilot-headless-cms-enterprise-design-system` is the "where I've been" evidence for this section and the link target for diagram A; the article names the case study, not the client, and its claims are checked against the case study and Bex's story bank before they are written as fact. SUG-109 (Figma variables and Code Connect) is marked shipped but its own doc says the body records intent, not outcome, so no code-to-Figma pipeline is claimed until the Figma file is checked.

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

- [ ] Phase 0: Bex confirms the title, reads the published parts 1 to 4 for overlap once part 3 and report #1 (2026-12-14) are out, and supplies her account of the legacy developer and designer handoff for section 3 — layer: content
- [ ] Verify the claims taken from the LinkedIn post against primary sources via `/st-fact-check` — layer: content
- [ ] Plan the diagrams (below), source each in `docs/diagrams/`, and complete the claim table for each before upload — layer: content
- [ ] Write the Becky B00p hero prompt via `/st-becky-boop`, contextualised to the thesis — layer: content
- [ ] Draft the article as an HTML working draft in `docs/drafts/` via `/st-write-blog`, all four sections, with the diagrams and hero in place — layer: content
- [ ] Taxonomy pre-flight, then create the Sanity draft for final review — layer: content
- [ ] Red-pen pass via `/st-red-pen` before Bex publishes — layer: content

## Phases

| Phase | What ships at the end | Gate | Done |
|---|---|---|---|
| 0 | Title confirmed; series overlap checked against published parts | Bex sign-off | [ ] |
| 1 | Claims verified, diagrams sourced and red-penned, hero prompt written, article drafted, Sanity draft created, red-pen done | none | [ ] |

Scope-to-phase mapping: Phase 0 covers item 1. Phase 1 covers items 2 to 7.

## Inputs owed by Bex

Placeholders the draft carries until Bex fills them. Each is written in the draft as `[BEX: ...]` so it can be found with a search. Nothing here is filled by the session.

| # | Section | Placeholder | What it needs |
|---|---|---|---|
| 1 | 1. The search | `[BEX: one-paragraph account of the search, in my voice]` | Two or three sentences, linking to Career Engineering parts 1 to 4. No retelling of their data. |
| 2 | 3. Business rules in the UI | `[BEX: legacy developer and designer handoff story]` | What went wrong when the rules lived in people's heads and a Figma file. About the handoff only, no named people or employers. **Seed from Bex, 2026-12-15:** implementing Contentful without a design system was the wake-up call. |
| 3 | 3. Business rules in the UI | `[BEX: where the handoff story ends and the design-as-data case begins]` | The turn from the old way to tokens and contracts as data. **Seed from Bex, 2026-12-15:** the enterprise design system is what got developers and designers into the same room to learn to work together, and it is why she fell in love with design systems. |
| 4 | 3. Business rules in the UI | `[BEX: one or two named examples of design tooling turning design into data]` | A tool feature or published token spec Bex can point to, so the claim can be fact-checked. |
| 5 | 4. The plan | `[BEX: the theories I am trying to prove, one sentence each]` | Each theory with the test that would confirm or kill it. No results. |
| 6 | 4. The plan | `[BEX: what I will do if report #1 and the later numbers are weak]` | The honest fallback. |
| 7 | Title | `[BEX: title]` | Confirmed at Phase 0. |
| 8 | Close | `[BEX: closing line and link to part 4]` | Part 4's close links here as "where this goes next"; the two closes should agree. |

## Show, don't tell: diagrams and hero

The article illustrates where Bex has been and where she is going. Aspirational content is allowed. Each diagram labels what is current and what is roadmap; a roadmap element is never drawn as current state (`CLAUDE.md` §Technical diagram red-pen gate).

| Diagram | Shows | Current or roadmap | Evidence to name in the claim table |
|---|---|---|---|
| A. Where I've been | The UI-first path: the person clicks through the portal and the application goes in | Current | Career Engineering parts 1 and 2 figures, by their own source |
| B. Where I'm going | Agents calling a governed content layer instead of a UI: Sanity content model, validation, Content Write Gate, Human-Publishes Rule, read-only cited answers; and the design system as data: `tokens.json` to `tokens.css`, the MCP token and component tools, drift validators | Mixed. Existing gates and token pipeline are `convention` or `enforced-by-code`; cited answers are `roadmap`, drawn dashed and tagged; any Figma-to-code link is `roadmap` until checked | Schema files, the gate sections of `CLAUDE.md`, `tokens/source/tokens.json`, `pnpm tokens:build`, `packages/mcp-server/src/tools/`, `validate:tokens`, `validate:style-mirror`; ST-194, ST-196 and SUG-109 as roadmap |
| C. The business-rules gap (optional) | Rules that live in the UI and are skipped by an agent calling the API, against the same rules held in the schema | Current | The schema validation that exists, by file |

Each diagram's source is committed to `docs/diagrams/` before upload, and `pnpm validate:diagram-assets` runs after. A diagram with a blank Evidence cell is cut. Every diagram needs alt text and a caption that restate its claims, and those count as claim-table rows (`pnpm validate:content` check M covers alt and captions).

**Hero:** one Becky B00p image. `/st-becky-boop` writes the prompt; Bex generates the image. It follows `docs/conventions/image-naming-convention.md` (`article-` prefix, `.webp`) and the repo's AI-image stamping and labelling rules, so confirm those before upload.

**Dependency:** publishes after ST-242 (part 4, proposed 2027-01-05). If part 4's report #1 numbers are weak, section 4's plan says so rather than skipping them.

**Claims to verify before anything is quoted:**

| Claim | Source | Status |
|---|---|---|
| Salesforce launched "Headless 360" in April | Ed Biden's post | Unverified |
| Anthropic teams tag Claude in Slack for data analysis and support tickets | Ed Biden's post | Unverified, one person's account |
| Under 0.5% of European ecommerce is optimised for agent experience | Comment on the post | Unverified, do not use |
| Design-system tooling is rapidly turning design into data | Bex, industry observation | Needs one or two named, checkable examples (a tool feature or published token spec) before it is written |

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
- [ ] Diagrams A and B exist with committed sources and claim tables, and every roadmap element is labelled as roadmap
- [ ] A Becky B00p hero prompt exists, and the uploaded image follows the naming convention and carries alt text
- [ ] A Sanity draft exists with taxonomy chosen from existing documents, and `pnpm validate:content` passes
- [ ] SUG-169 carries a pointer saying it is folded into this epic

## Related

- **Linear:** [SUG-168](https://linear.app/sugartown/issue/sug-168)
- Folded in: `SUG-169-article-architecting-flexibility.md`
- Cited, not folded: `ST-194-prototype-grounded-cited-answers-private-corpus.md`, `ST-196-content-delivery-llm-read-only-cited-answers.md`
- Series context: ST-162, ST-241, ST-242 (Career Engineering)
- Backfilled by the Phase 2 parity audit — `docs/briefs/linear-to-github-migration-plan.md` §5.1
