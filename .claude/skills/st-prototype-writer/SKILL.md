---
name: st-prototype-writer
description: >
  Plan and record a prototype for Sugartown work: a time-boxed experiment that settles one
  risky claim from an AI PRD before the FSD is written. Use when Bex says "prototype",
  "spike", "proof of concept", "test this idea first", or when an AI PRD research plan has a
  claim that only code or a mockup can settle. Produces a prototype brief and, at the end, a
  findings record. Always produces a file, never inline prose.
---

# Sugartown Prototype Writer

A prototype answers one question. It is not a first draft of the build.

## Where it sits

Optional step between the AI PRD (`st-prd-ai-writer`) and the FSD
(`st-fsd-writer`). It runs when the AI PRD's research plan holds a claim that needs code
or a mockup to settle. Its findings update the AI PRD before the FSD is written.

## Visual prototypes use the vspec gate

**A prototype of a rendered surface is a vspec.** Follow CLAUDE.md §Phase 0 visual spec gate:
`docs/drafts/ST-{n}/ST-{n}-{slug}.vspec.html` (`docs/conventions/vspec-rules.md` §Where a vspec
lives), its annotation rules, and its interactive-prototype
triggers. This skill covers the rest: data flows, agent workflows, integrations and queries.

## Guardrails

| Guardrail | Rule |
|---|---|
| One question | The brief names the single question and which result would change a requirement |
| Throwaway | Lives in `docs/drafts/{slug}-prototype/` (local only, gitignored). Never in `apps/`, `packages/` or `apps/studio/schemas/` |
| Labelled | Every file carries a header: `PROTOTYPE, NOT FOR PRODUCTION` |
| Time-boxed | The brief states a limit in hours or sessions, and the prototype stops there |
| `production` is read-only | Nothing is written to or published in the `production` dataset |
| Temporary dataset | Only when the question cannot be settled by reading. Ask Bex first, naming the dataset, what goes in it and the cost. Deleting it is a step in the brief, and the findings record the date it was deleted |
| Private results | Results that hold unpublished or confidential text go in the private repo Bex names, never in this one, which is public. The findings here give the counts and say which repo holds the rest |
| Exit decision | Ends as graduate, revise or discard, and the findings record says which |
| Feeds back | Findings update the AI PRD requirement IDs and research plan, and are committed there |

**Do not copy prototype code into the build.** A graduated prototype is rebuilt through an epic.
(The prototype folder is not committed, so the committed record is the findings, in the AI PRD.)

## Intake

Ask only what is missing, one question at a time, three at most.

- AI PRD path and the research-plan row this settles
- What a pass and a fail look like
- The time limit

## Output

Brief: `docs/drafts/{slug}-prototype/BRIEF.md`. Draft it in the scratchpad first. Before writing it,
summarise in one paragraph, then ask with `AskUserQuestion`: "Write it" or "Needs edits".

### Brief sections

1. **Question.** One sentence.
2. **Source.** AI PRD path and every requirement or research-plan row it settles. One
   prototype may settle several rows.
   **Target environment.** Local build, preview or production, and why. It decides the method
   and what the results describe.
3. **Pass and fail.** The observable result for each, with the command or observation.
4. **Method.** What is built, and what is deliberately left out.
5. **Support check.** Only when the prototype produces text with citations. A separate reader, a
   person or a subagent that did not write the answers, compares every sentence with its cited
   passage. A script can only confirm that the citation exists. (#194: the script passed 78 of 78
   sentences, the reader 73.)
6. **Time limit.** In hours or sessions.
7. **Risks.** Data touched, why `production` stays read-only, any temporary dataset and its deletion
   step, and where private results go.

### Findings record

Written at the end, in the same folder, then summarised into the AI PRD.

| Field | Content |
|---|---|
| Result | Pass, fail or inconclusive, with the evidence |
| Exit decision | Graduate, revise or discard |
| Requirement changes | IDs added, changed or cut |
| Support check | Sentences checked, sentences supported, and who read them. N/A if nothing was cited |
| Temporary dataset | Its name and the date it was deleted. N/A if none |
| What the skill got wrong | Gaps in this skill, filed as an issue |

## Checklist before starting

- [ ] The brief names one question and a pass and fail result
- [ ] Every file will carry the prototype header
- [ ] No path is inside `apps/`, `packages/` or `apps/studio/schemas/`
- [ ] The time limit is written down
- [ ] Nothing in the method writes to or publishes in `production`
- [ ] A temporary dataset, if any, is approved and has a deletion step
- [ ] Private results, if any, have a named private repo
- [ ] Cited text, if any, has a separate reader
