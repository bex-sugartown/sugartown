# Guardrails audit: what I thought the design system's rules did, and what they did

**Date:** 2026-12-21. **Tracked by:** [#148](https://github.com/bex-sugartown/sugartown/issues/148). **Feeds:** the #148 PRD, the node in [#439](https://github.com/bex-sugartown/sugartown/issues/439), the article in [#447](https://github.com/bex-sugartown/sugartown/issues/447).
**Companion note:** `leaders-on-governance-and-contracts.md` (what design-system leaders say, who does it well).

Every figure below names the command or file that produced it. Run on `main`, 2026-12-21.

---

## 1. The short version

I set up the rules early and assumed three things carried component meaning to every agent session: the component registry, the FigJam architecture board's "Contract + Test Layer", and the Storybook Guidelines I wrote by hand. None of them did. The registry records whether a component **exists**, not what it is **for**. The "contract" layer on the board holds token, URL and content validators, not component contracts. The Guidelines stories existed for five components and nothing told a session to read them. The rules that did reach every session governed content writes, publishing and process, which is why those parts held and the design system did not.

The 2026-12-21 contracts (`*.contract.md`, #432) are the first time component meaning lives in a file an agent is handed and a check reads.

---

## 2. What I assumed, against what each piece did

| What I assumed | What it actually is | Who reads it | Evidence |
|---|---|---|---|
| **The component registry points to the guardrails** | A coverage table: does a primitive, adapter, story, dark mode and schema object exist (✅ ⚠️ —). No column for meaning, use-for, not-for or a link to rules. Its header still says "Last updated: 2026-06-16 · v0.26.22" though it was edited 2026-12-20 | `validate:registry-stories` checks its story column (since 2026-12-19); nothing reads the rest | `sed -n 1,40p docs/conventions/component-registry.md`; `git log -- docs/conventions/component-registry.md` |
| **The registry on the DS platform page is the registry** | A hand-typed three-row preview and a hard-coded total of 42 in `DesignSystemPage.jsx`, not read from the registry file | the public page | `apps/web/src/pages/platform/DesignSystemPage.jsx` lines 13 to 18 |
| **`component-registry.json` makes the registry machine-readable for agents** (SUG-49 Track 2, April) | Generated once on 2026-04-27, never regenerated. #105 has said so since 2026-08-21 | nothing: no hook, CI job, skill or MCP tool reads it | `head -c 300 component-registry.json`; `git grep -n "component-registry.json" -- ':!*.md'` finds only the generator |
| **The FigJam board's "⑤ Contract + Test Layer" is where contracts live** | Its boxes are `validate:content`, `validate:tokens`, `validate:urls`, raw-value lint, pre-commit hooks, Chromatic, and a planned token sync check. Every one checks data, tokens or pixels. None checks what a component means | the platform page embeds the board | FigJam board `W8TpyE6jZbDgLW8B3jDPBA`, section ⑤, read 2026-12-21 |
| **The board's "③ AI Agent Layer" feeds agents the registry** | It shows "MEMORY.md: Component registry + patterns". That is per-machine agent memory, not the repo. `llms.txt` is token vocabulary, last changed 2026-11-08. Two of its skills (`eod`, `mini-release`) are retired | sessions on one machine | board section ③; `ls -la apps/web/public/llms.txt` |
| **The DS ruleset defines component contracts** | It does: "3. Component Contracts" (structure, variants, states) has existed since the December 2025 ruleset. It defines **shape** (HTML, BEM classes, states), not **meaning** (use-for, not-for, forbidden combinations). No rule file, skill or MCP tool links to it | nobody | `sed -n 254,300p docs/briefs/design-system/PROJ-003-design-system-ruleset.md`; `git grep -l design-system-ruleset` finds only two archived epics and the briefs README |
| **My Storybook Guidelines are the usage contract** | Hand-built for SectionSpacing and EntityDetailPage (2026-06-08), PageHeader (2026-07-24) and Chip (`ChipDocs.tsx`, 2026-07-28). Each one is shaped differently, because the format was being invented each time. No rule required one, and no session was told to read one before changing a component | people browsing Storybook | `git grep -l Guidelines -- '*.stories.*'`; `git log -S Guidelines` per file |
| **The rule files keep every session on the same story structure** | Three files described it: `docs/conventions/storybook-section-rules.md` (2026-06-07), the registry's "Storybook story rule", and `.claude/rules/storybook.md`. The first two conflicted with the third until #433 (2026-12-21) | sessions that happened to open one | post-mortem gap B4 |

**The pattern:** each piece was real and built on purpose. Each one described the system (what exists, what tokens resolve, which pixels changed). None stated intent (what a component is for, and what must not change). Every check passed, while a component was redesigned six times in five days.

---

## 3. The system over the past year

| When | What changed | Layer |
|---|---|---|
| 2025-12-29 (version date in the file; committed 2026-03-12) | DS Ruleset written: naming, tokens, **component contracts (shape only)**, AI agent guidelines | design source |
| 2026-02-01 | `packages/design-system` and Storybook created | implementation |
| 2026-03-05 | `CLAUDE.md` committed; the AI agent guidelines move into it (SUG-21) | agent |
| 2026-03-12 | PRD v3.0 and the ruleset curated into `docs/briefs/` | design source |
| 2026-04 | **SUG-49, "Design System Contract Enforcement"**, adopts a five-layer agent-ready model credited to Cameron Miller (no public source found 2026-12-21; SUG-49 cites only session notes): design source, token pipeline, agent layer, implementation, contract and test. Builds pre-commit validators and `component-registry.json`. 29 DS commits, the busiest month of the year | all five |
| 2026-05-04 | Component registry (markdown) created; SUG-98 gap analysis | registry |
| 2026-05-07 | Token source of truth `tokens/source/tokens.json` and `pnpm tokens:build` | token pipeline |
| 2026-06-04 to 06-08 | Usage-doc style guide, Storybook section rules, first Guidelines stories | docs |
| 2026-06-30 | `design-reviewer` agent: vspec-to-build checks | test |
| 2026-07-24 to 07-28 | PageHeader Guidelines, `ChipDocs.tsx` | docs |
| 2026-07-27 | Sugartown MCP server: schema, tokens, component lookup for agents | agent |
| 2026-08-21 | #105 filed: `component-registry.json` stale by 30 components | registry |
| 2026-09-04 | Rules split out of `CLAUDE.md` into path-scoped `.claude/rules/` (react, css-layout, storybook, tokens) | agent |
| 2026-11-07 | vspec template | design source |
| 2026-12-16 to 12-20 | v0.43.0 and v0.44.0: 28 DS issues, Chip API changed six times, Storybook rulebook written after the work (post-mortem `docs/reviews/post-mortem/2026-12-21-ds-backbone-rulebook.md`) | the failure |
| 2026-12-19 to 12-20 | `validate:story-titles`, `validate:registry-stories`, `validate:variant-css` | test |
| 2026-12-21 | **Contracts**: `*.contract.md` for Chip, Button, IconButton, Card, SegmentedControl; contract validator; MCP `sugartown_get_component` returns the contract; DS change protocol in `.claude/rules/react.md` (#432, #435); `pnpm ds:usage` (#436) | contract |

Commit volume by month: `git log -i --grep="design system\|pink moon" --since=2025-12-01 --format=%ad --date=short`.

---

## 4. How it is growing

Draft diagram. If it goes into the article or onto the platform page, its source moves to `docs/diagrams/` and it passes the technical diagram red-pen gate first (`CLAUDE.md` §Technical diagram red-pen gate).

```mermaid
flowchart LR
  subgraph Y1["Dec 2025 to Mar 2026 — rules on paper"]
    R1[Ruleset: shape contracts] --> C1[CLAUDE.md]
  end
  subgraph Y2["Apr to Nov 2026 — the five-layer model"]
    T[Token pipeline] --> I[Primitives + adapters]
    A[Agent layer: CLAUDE.md, memory, MCP] --> I
    I --> V[Contract + test layer:<br/>tokens, URLs, content, pixels]
    REG[Registry: what exists] -.-> A
  end
  subgraph Y3["Dec 2026 — meaning becomes a contract"]
    K[Component contract:<br/>meaning, use-for, not-for,<br/>forbidden combinations] --> A2[Agent gets it via MCP]
    P[Change protocol + ds:usage] --> A2
    A2 --> I2[One target API, all call sites, one PR]
    I2 --> V2[Types + validate:contracts<br/>+ story structure]
  end
  Y1 --> Y2 --> Y3
```

What the diagram should say in one line: **year one built guardrails for data, tokens and pixels; the missing layer was intent, and that is what is being added now.**

Draft board built 2026-12-21, live board untouched: https://www.figma.com/board/NORHwmgQwR8akb0Vzhq6Zw. The FigJam board needs the same update: section ⑤ should split into "data and pixel checks" (what it shows today) and "component contracts" (new), and section ③ should show the MCP server handing a contract to the agent instead of `MEMORY.md`. That is a separate change; it touches a published diagram, so the red-pen gate applies.

### 4b. FigJam update: red-pen claim table (proposed, not yet on the board)

Additive only: existing sections ① to ⑤ stay as they are. New material is a section ⑥ and annotation stickies beside ③ and ⑤. Classes per `CLAUDE.md` §Technical diagram red-pen gate.

| Diagram element | Evidence (file / mechanism) | Class |
|---|---|---|
| ⑥ "Component contract: meaning, use-for, not-for, forbidden combinations" | `git ls-files '*.contract.md'`: Button, Card, Chip, IconButton, SegmentedControl | measured (5 files) |
| ⑥ "validate:contracts" | `package.json` line 65; `.husky/pre-commit` line 42; `ci.yml` line 120. Report-only until 2027-01-20 | enforced-by-code (report-only; label it so) |
| ⑥ "MCP get_component hands the agent the contract" | `packages/mcp-server/src/index.ts` line 65 | enforced-by-code |
| ⑥ "DS change protocol: one target API, all call sites, one PR" | `.claude/rules/react.md` §DS change protocol (line 64) | convention |
| ⑥ "pnpm ds:usage: every render site and its props" | `package.json` line 62; parser tested in `ci.yml` line 115 | enforced-by-code (the command); its use is convention |
| ⑥ "Types make illegal combinations errors" | #361: linked status badge is a TypeScript error | enforced-by-code, **Chip only**: label it |
| ⑥ "validate:story-structure" | #434, Open | roadmap: dashed |
| ⑥ Remaining contracts (Guidelines for every component) | #438, Backlog | roadmap: dashed |
| Sticky on ⑤: "These check data, tokens and pixels. None checks what a component means." | the five boxes in section ⑤ | measured (read of the board) |
| Sticky on ③: "MEMORY.md is per-machine. component-registry.json last generated 2026-04-27 (#105)" | `component-registry.json` `generated` field; #105 | measured |
| Sticky on ③: "eod and mini-release retired" | `ls .claude/skills` has neither; `CLAUDE.md` close-out step 4 notes `/mini-release` retired 2026-08-19 | measured |
| Timeline strip: "Dec 2025 rules on paper → Apr 2026 five-layer model (SUG-49) → Dec 2026 contracts (#432)" | §3 above | measured |

---

## 5. Gaps this audit found that the post-mortem did not

| # | Gap | Evidence | Where it goes |
|---|---|---|---|
| A1 | A contract format existed (ruleset §3) and nothing pointed to it, so it was reinvented in December | `git grep -l design-system-ruleset` | #148 PRD: retire ruleset §3 or link it from the contract template |
| A2 | The public DS page shows a hand-typed registry and total, against `CLAUDE.md` §Building a mechanism rule 3 ("a register is generated or it does not exist") | `DesignSystemPage.jsx` lines 13 to 18 | new issue, or #148 PRD |
| A3 | `component-registry.json` has had no reader for eight months | #105, open since 2026-08-21 | #105: retire it or make the MCP tool read it |
| A4 | The FigJam board and the public page describe a contract layer that does not contain contracts | board section ⑤ | board update, through the red-pen gate |
| A5 | The registry header date is stale by six months while the file is edited weekly | `head -3 docs/conventions/component-registry.md` | derive it, or drop the line |
| A6 | Guidelines were built one-off because no template or rule said what a Guidelines story contains until `storybook-section-rules.md`, and nothing required one | post-mortem B6; `git grep -l Guidelines -- "*.stories.*"` finds four files, plus `ChipDocs.tsx` | #438 |

---

## 5b. What design-system leaders say, and what this plan still misses

Full table with sources: `leaders-on-governance-and-contracts.md` (23 claims, 22 fetched from the primary source 2026-12-21).

**Closest match:** Nathan Curtis's 2026 Substack series ("Component Contracts and Schemas", 2026-07-28; "Spec-Driven UI Component Development", 2026-08-14; "A Spec-first Component Authoring Harness") describes almost exactly what #432 is building, one step further: the contract is a typed, versioned schema that generates types, stories and docs, and agents look up a catalog of existing props and tokens instead of guessing.

**Who does each layer well:**

| Layer | System | Practice |
|---|---|---|
| Contract (use-for, not-for) | Atlassian | do/don't usage pages per topic |
| Story and doc structure | GOV.UK | every component page has the same sections, research on the page |
| Change protocol | GitHub Primer, USWDS | lifecycle status per component; deprecation names the replacement |
| Definition of done | IBM Carbon | component checklist: tokens, states, WCAG AA, types, stories, migration scripts |
| Brief and contribution | GOV.UK | admission criteria (Useful, Unique) before any design or code |

**What the plan misses, in priority order:**

1. **A schema behind the contract.** Markdown contracts are a fourth copy of meaning beside code, story and registry. A typed schema can be wrong in a way a check catches (Curtis).
2. **Lifecycle status and a deprecation path** per component (Primer, USWDS). Today a retired variant can only be deleted; #418 found 7 of 9 `@deprecated` lines name no issue.
3. **Change classification**: breaking, minor or patch, recorded per component (Curtis, Carbon). The change protocol says "one PR" but not which changes break callers.
4. **A slow lane for new variants.** A new variant stays a local recipe until a second caller needs it (GOV.UK Useful and Unique; Clark). This is the direct fix for six Chip redesigns in five days.
5. **A catalog and a validator that catches invention**: agents look up props and tokens; a check rejects invented ones (Curtis's harness, Pitre). This is the mechanical answer to agents making things up.
6. **Accessibility criteria inside the contract**, not only states (Carbon, GOV.UK).
7. **An audit loop on what agents produced** after a contract exists (Figma's LLM-context guidance).

Items 1 to 5 are input to the #432 PRD's open decisions and to #148.

## 6. The human side: a whole new world

For the article (#447), in Bex's voice. Not yet copy; the argument.

- I did what an experienced design-system lead does: philosophy, tokens, naming, a registry, an architecture diagram, validators. With a human team that is most of the job, because people carry intent between meetings, reviews and hallway conversations.
- An agent carries nothing between sessions. Every session starts from what it is handed. If the meaning of a component is not in a file it reads, it does not exist for that session, however long ago I wrote it down somewhere else.
- So the agent did what each brief asked, correctly, 28 times, and the component drifted. Each fix was locally right. Nobody was holding the whole.
- **Agentic building is not a shortcut.** The caucus brings a lot to the table and also makes things up, confidently, in the same voice as the parts it gets right. The guardrails moved the cost of checking; they did not remove it.
- The answer is the same one design systems have always needed, made explicit: write down intent, put it where the worker reads it, and add a check that fails when the code disagrees. Agents need training and rules like any new team member, only more literally.

---

## 7. Open questions

- Retire `component-registry.json` (#105) or have `sugartown_get_component` read it? The contracts may make it redundant.
- Does the registry gain a "contract" column linking each `*.contract.md`, so one table answers both "does it exist" and "what is it for"?
- Does the platform page read the registry instead of the hand-typed preview?
