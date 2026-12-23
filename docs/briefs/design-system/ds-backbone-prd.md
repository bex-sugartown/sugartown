# DS Backbone: a strict rulebook for use, implementation and documentation, Product Requirements Document

**PRD Version:** v1.0
**Status:** Draft
**Author:** Bex Head
**Domain:** Design System
**Last updated:** 2026-12-22
**Related epics:** #432 (this PRD), #433, #434, #435, #436 and #437 (shipped; merged to `main` 2026-12-21 in PRs #441, #442, #444, #446 and #451), #438 (Todo, carries Phase 3's Guidelines entries)
**Source:** `docs/reviews/post-mortem/2026-12-21-ds-backbone-rulebook.md`

Assumptions (default stack, stated per the PRD standard): React 19 and Sanity monorepo (pnpm and Turborepo), Storybook 11, Netlify, Sugartown Pink Moon design system (`st-*` namespace, CSS Modules, tokens only). Contrast with `PROJ-003-design-system-prd.md`, which defines the visual identity: this PRD defines how a component is specified, changed and documented.

---

## 1. Problem Statement

A component's meaning lives in prose and in one Storybook story, not in a contract a session or a check can read. Between 2026-12-16 and 2026-12-20 the Chip API changed six times (#398, #399, #415, #361, #425, #424) and the Storybook rulebook was written after the work it governs (#413, #424, #416, #428). Glossary categories rendered as a badge with a dot after the team had decided badges are static, and the only place that said so was a Chip story. The Default rule (#428) has no check: 45 of 96 component story files have no `Default`.

## 2. Goals and Non-Goals

| Goal | Description |
|------|-------------|
| One contract per primitive | Each DS primitive has a contract that states meaning, use-for, not-for, variants, states and forbidden combinations. |
| The contract is readable by a session | `sugartown_get_component` returns the contract with the file-tree facts it returns today. |
| Illegal use is a type error where types can say it | A forbidden combination is a `tsc` failure or is listed as unenforced with the reason (#361 is the worked case). |
| One source for story structure | `.claude/rules/storybook.md` decides entries, names and order; the section-rules file holds only Guidelines content (done, #433). |
| Story structure is checked | `validate:story-structure` fails a new component story file without `Default` first, a Snapshot, or a Components Guidelines entry, with a shrinking allowlist (#434). |
| A primitive change names the whole API once | The DS change protocol is a rule and `pnpm ds:usage` is its first step (done, #435, #436). |
| Bex's brief to a session carries the contract | A 10-line template quotes the contract and the usage command output (#437). |
| Usage docs reach every Components entry | Guidelines with use-for and not-for per component, after the contract shape is fixed (#438). |

| Non-Goal | Why excluded |
|----------|-------------|
| New visual design or token changes | `PROJ-003` owns identity; this PRD changes specification and enforcement only. |
| Rebuilding the registry | `docs/conventions/component-registry.md` stays; its story column is checked by `validate:registry-stories`. Replacing it is Open Decision D1. |
| Retiring Chromatic or the one-Snapshot-per-file rule | `#353` and `chromatic-conventions.md` own them. |
| Contracts for app-level composites and Pages | Deferred until the primitive rollout proves the format (Section 11). |

## 3. User Stories

| ID | Title | User Story | Acceptance Criteria | Priority |
|----|-------|-----------|---------------------|----------|
| US-001 | Contract exists | As a session, I want a contract file per primitive so that I know what it is and is not before editing | `Chip.contract.md` exists with all fields in Section 5; `pnpm validate:contracts` lists 0 primitives in the rollout set without one | P0 |
| US-002 | Contract is served | As a session, I want `sugartown_get_component Chip` to return the contract so that I do not read prose in a story | The tool result includes `contract` text for Chip; a unit test in `packages/mcp-server/src/__tests__` fails when the field is absent | P0 |
| US-003 | Usage count is generated | As Bex, I want the call-site count in each contract to come from `pnpm ds:usage` so that it is never typed by hand | The count in `Chip.contract.md` equals `pnpm ds:usage Chip` output (94 on 2026-12-21); the validator compares them | P1 |
| US-004 | Illegal combination fails | As a session, I want a forbidden combination to fail `tsc` so that a doc sentence is not the only guard | Every forbidden-combination row names a type test or says `unenforced: reason`; Chip's static-badge-with-`href` row names its type test | P0 |
| US-005 | Story structure is checked | As Bex, I want a commit to fail when a component story file breaks the Default, Snapshot or Guidelines rule | `validate:story-structure` exits 1 on a planted file with no `Default`; the allowlist count equals today's 45 and only falls | P1 |
| US-006 | Primitive change is one list | As Bex, I want one target API list per primitive change so that I stop fixing the same component six times | The next primitive change issue carries the list and the `ds:usage` output; zero follow-up API commits in its PR | P0 |
| US-007 | Brief template | As Bex, I want a paste-in brief so that "fix this" carries the contract | Template exists, names `ds:usage` and the contract path, and is linked from `/st-new-epic` | P2 |
| US-008 | Guidelines coverage | As a reader of Storybook, I want use-for and not-for on every Components entry | Each Components story file has a Guidelines entry or is on the allowlist with an owner | P2 |

## 4. Technical Architecture

### The four layers

| Layer | Question it answers | Single source | Enforced by | State 2026-12-21 |
|-------|---------------------|---------------|-------------|------------------|
| Contract | What is this component, and what is it not? | `packages/design-system/src/components/<Name>/<Name>.contract.md` (Open Decision D1) | types, `validate:contracts` | not built |
| Change protocol | What may a session change, in what order? | `.claude/rules/react.md` §DS change protocol | `pnpm ds:usage` | done (#435, #436) |
| Story set | Which Storybook entries does a component have? | `.claude/rules/storybook.md` | `validate:story-structure` | rule done (#433), validator not built (#434) |
| Brief | What does Bex hand a session? | `docs/conventions/ds-change-brief.md` or an `epic-template.md` section (Open Decision D4) | the template itself | built (#437) |

### Phase 0 findings (checked 2026-12-21)

| Claim | Check | Result |
|-------|-------|--------|
| `sugartown_get_component` can serve a contract | read `packages/mcp-server/src/tools/component.ts` | It returns layer, path, story count, `hasStories` and `hasCssModule`, found by walking three folders. It reads no meaning, props or variants. Serving a contract needs a new field and a file to read. |
| The registry is hand-kept | `grep -c '^| ' docs/conventions/component-registry.md` and its header | 121 table lines; header reads "Last updated: 2026-06-16 · v0.26.22"; its story column alone is checked by `validate:registry-stories`. |
| Call-site counts | `pnpm ds:usage <Name>` | Chip 94 sites in 29 files, Button 50 in 16, IconButton 29 in 5, Card 24 in 10, Callout 24 in 9, Table 21 in 8, SegmentedControl 5 in 4. |
| Types can encode a forbidden combination | #361 changelog line, `pnpm tsc` | proven for Chip's static badge. Unproven for the other 42 primitive folders; the rollout tests it on Button and IconButton. |
| `storybook-section-rules.md` can be retired | read end to end | Disproved: it is the Guidelines content spec and is not duplicated; kept and cut back (#433). |

### Contract fields

| Field | Written by | Rule |
|-------|-----------|------|
| Meaning | hand | One sentence: "[Name] is the [noun] that [verb] on [place]". No adjectives. |
| Use for | hand | Each item names a job. |
| Not for | hand | Each item names the component to use instead. |
| Variants | generated from the props type if the union is readable (Open Decision D2), else hand | Each variant states what it changes about the component. |
| States | hand | Per variant: rest, hover, focus, selected, disabled, as applicable. |
| Forbidden combinations | hand | Each row names the enforcing type test or says `unenforced: reason`. |
| Props | generated from the TypeScript interface | Never typed into the contract. |
| Call-site count | generated by `pnpm ds:usage` | Date and command recorded in the file. |
| Last verified | generated | ISO date the generator last ran. |

A contract is reviewed with `docs/conventions/contract-review.md` before it feeds a Guidelines entry (#438) and whenever its component's API changes. The checklist came from the #471 audit, `docs/reviews/2026-12-23-contract-audit.md`.

### Rollout order

| Order | Component | Reason |
|-------|-----------|--------|
| 1 | Chip | 94 sites; six API changes in five days; the contract's worked example |
| 2 | Button | 50 sites; second most used; tests whether types can encode forbidden combinations |
| 3 | IconButton | 29 sites; shares states with Chip's selectable tag (#425) |
| 4 | Card | 24 sites; hosts chips and badges |
| 5 | SegmentedControl | 5 sites; rebuilt on Chip (#425), so its contract references Chip's |

### Web adapter

In scope only where a web wrapper has logic the primitive cannot show (gating, data shaping, a fetch), per the variant test in `.claude/rules/storybook.md`. Wrappers with no logic get no contract.

## 5. Content Model

Not applicable: no Sanity schema changes.

## 6. Design Constraints

- **Namespace and tokens:** no CSS changes in this PRD. A contract that cites a token cites it by its `--st-*` name from `tokens.css`.
- **Storybook-first:** the contract and the Guidelines entry are written after the API is frozen (Gate 1 in `.claude/rules/storybook.md`). A component with an open API change gets its Overview only.
- **Themes:** not applicable to the contract files; the Guidelines entries show both `default` and `dark-pink-moon`, as the dark mode rule requires.
- **Framework-agnostic wording:** contracts name prop names, never Sanity fields (Gate 3 in `storybook.md`).
- **Voice:** instruction first, said once, per `docs/conventions/instruction-writing-style.md`.

## 7. Open Decisions

| ID | Decision | Options | Owner | Target resolution |
|----|----------|---------|-------|-------------------|
| D1 | Where the contract lives | A: `<Name>.contract.md` beside the component. B: extend the registry row in `component-registry.md`. C: a section in the `Guidelines` story | Bex | decided 2026-12-21: A, a contract file beside each component, because the MCP tool already walks the component folder |
| D2 | Can Variants be generated from the props type | A: parse the TypeScript union. B: hand-written, checked by a test against the type | session, then Bex | decided in Phase 1 on Chip: both, split. `scripts/ds-contract.js` parses the props type, union included, and generates the Props table, marking each prop that is a type error on a variant. The Variants section stays hand-written prose, and no test checks it against the type |
| D3 | Does `validate:contracts` block commits or only report | A: block for the rollout set. B: report-only for 30 days | Bex | decided 2026-12-21: A for 30 days report-only, then block for the rollout set |
| D4 | Where the brief template lives | A: section in `docs/epic-template.md`. B: new `docs/conventions/ds-change-brief.md` | Bex | decided 2026-12-21: B. The brief is `docs/conventions/ds-change-brief.md`, linked from `/st-new-epic` Technical notes (#437) |
| D5 | Does the registry stay once contracts exist | A: keep, generate its columns. B: retire it into the contracts | Bex | decided 2026-12-21: A. The registry stays and its columns are generated from contracts; rows with no contract stay hand-kept until they get one |

## 8. Dependencies and Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| The contract becomes a second copy of the Chip Guidelines page (`ChipDocs.tsx`) | High | Phase 1 makes `ChipDocs.tsx` read the contract, so the contract is the one source; if that is not possible, the epic stops and D1 is reopened |
| A contract goes stale after an API change | High | Generated fields carry a date and `validate:contracts` compares count and props against the code; the change protocol step 4 names the contract |
| The 45-file allowlist is never cleared | Medium | #434 files the clearing issue with an owner when it ships; the allowlist may only shrink |
| Rule-file edits conflict with the Chip work still open (#371, #392) | Low | Both are bugs, not API changes; neither touches a contract field |
| A validator stays green on known-bad input | Medium | Every new gate gets a liveness probe in `scripts/validate-liveness-probes.js` |

## 9. Success Criteria

| Area | Metric |
|------|--------|
| Contracts | 5 of 5 rollout components have a contract; `pnpm validate:contracts` exits 0 (measured by the command, date recorded) |
| Story structure | Components story files without `Default`: 45 on 2026-12-21 (`git ls-files '*.stories.*'` loop in the post-mortem, section 7), falling by the allowlist only |
| API churn | The next three primitive changes each produce one target-API list and no follow-up API commit in their PR (`git log --oneline -- <component dir>` per PR) |
| Session use | `sugartown_get_component Chip` returns the contract (unit test) |
| Rule sources | `grep -rn "Archive — Articles" docs/conventions .claude` finds 0 teaching examples (#440 owns the remaining files) |
| Accessibility | Guidelines entries pass `pnpm --filter storybook test:a11y` |

## 10. Phases

| Phase | Ships | Gate |
|-------|-------|------|
| 0 | This PRD; Open Decisions D1 to D3 answered | Bex signs off D1 to D3 |
| 1 | Chip contract, `validate:contracts` (report-only), MCP `contract` field, `ChipDocs.tsx` reads the contract | Bex reviews Chip's contract as the format |
| 2 | Contracts for Button, IconButton, Card, SegmentedControl; `validate:story-structure` (#434) | none |
| 3 | Brief template (#437), Guidelines for Components entries (#438); D5 decided | none |

## 11. Out of Scope (Deferred)

| Item | Owner |
|------|-------|
| Contracts for the other 38 primitives, app composites and Pages | a follow-up epic after Phase 3 |
| `@deprecated` names a removal issue | #418 |
| Stories and template still naming usage contexts | #440 |
| Blog post about this work | #439 |

## 12. Authoring Checklist

- [x] Every claim references a real system, checked with a command in Section 4
- [x] No Sanity field types (not a CMS PRD)
- [x] Non-goals name the reason for exclusion
- [x] Open decisions have owners
- [x] Success criteria are independently verifiable, with commands
- [x] Published counts carry a date (2026-12-21) and a command
- [x] `featuredImage` does not appear
- [x] No em dashes in body copy
- [x] Bex has answered D1 and D3 (2026-12-21); D2 is decided in Phase 1 on Chip
