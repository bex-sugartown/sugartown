# Contract review checklist

**Run this on a component's contract (`packages/design-system/src/components/<Name>/<Name>.contract.md`, or `apps/web/src/components/<Name>.contract.md` for an app component) before writing its Guidelines entry (#438), and whenever a contract is written or its component's API changes.** Each row is a question, how to answer it with a command or a file, and what to do when the answer is wrong. Built from the Card, CardListing and CardBuilder audit in #471 (record: `docs/reviews/2026-12-23-contract-audit.md`).

A finding is never fixed in the contract alone. Correct the contract when it misstates the code. When the code itself is wrong, file an issue that goes through the DS change protocol (`.claude/rules/react.md`), and leave the contract describing the code as it is.

## Readers

| Reader | Uses it to |
|---|---|
| #438, Guidelines for every Components entry | check a contract before turning it into use-for and not-for guidance |
| A session writing a new contract (PRD `docs/briefs/design-system/ds-backbone-prd.md` §11) | check the draft before `pnpm validate:contracts` |

## Checklist

| # | Question | How to check | If it fails |
|---|---|---|---|
| 1 | Does every claim in Variants, States and Forbidden combinations match the code, not the JSDoc? | For each claim, find the line in `<Name>.tsx` that makes it true and read it. A prop comment is not evidence. | Correct the contract. If the JSDoc is also wrong, the fix issue corrects it. |
| 2 | Does a `tsc:` row protect the callers that matter? | `pnpm ds:usage <Name>`, then `pnpm validate:ds-props`: it applies the design-system prop types to every render site in `apps/web`, `.js` and `.jsx` included. A caller it cannot see is one whose props come from a spread or an untyped (`any`) value, such as a Sanity field. | Add a note under the Forbidden combinations table naming the callers the check does not reach. |
| 3 | Is every variant and prop used outside stories? | `pnpm ds:usage <Name>` minus `*.stories.*`, `*.typetest.*` and `apps/contentful-poc`. `ds:usage` lists attributes only, so check `children` separately: read each production call site for content between the opening and closing tag. For a variant, also `grep -rn "variant=\"<value>\"" apps/web/src`, and check whether the value comes from a Sanity field. | List the unused ones in the fix issue, each with keep or remove and a reason. |
| 4 | Is every `@deprecated` prop named in the contract? | `grep -n "@deprecated" <Name>.tsx` | Add it to Forbidden combinations as `unenforced: deprecated`. The fix issue removes it (#418 rule: a deprecation names its removal issue). |
| 5 | Do two names for one thing behave the same? | Find every place in `<Name>.tsx` that tests the variant or prop value (`grep -n "variant ===" <Name>.tsx`). An alias that appears in one test and not the other behaves differently. | Correct the contract to describe the difference. The fix issue either makes them identical or removes one. |
| 6 | Is a prop ignored on some variants? | The same `grep` as row 5, read for props drawn only under a variant check. | It is a Forbidden combinations row. If it can be a type error (`?: never` on that variant), the fix issue makes it one. |
| 7 | Is any prop named after one kind of content? | Read the Props table for nouns from the content model (a document type, a field name, a tool name). | The fix issue moves it to the app adapter that owns that content (for Card: `apps/web/src/components/ContentCard.jsx`), or into a generic slot. |
| 8 | Are the ways around the API listed, and does any caller rebuild through them what the component already does? | `grep -n "className?\|style?\|children?\|\.\.\.rest\|\.\.\.props" <Name>.tsx`. A `...rest` spread forwards props the Props table does not show; find them in the `pnpm ds:usage` output. Then read what each production caller passes through `children`, `footer` or similar slots. | List each in the contract with what it is for. An undeclared prop a caller relies on goes in the fix issue, to be declared. A slot used to rebuild a built-in feature goes in the fix issue. |
| 9 | Does a Studio field feed a prop, and does it reach the component? | `grep -rn "<prop>" apps/studio/schemas apps/web/src/lib/queries.js`, then confirm the call site passes it. Query published content for the values actually set. | A field that reaches nothing, or that no content sets, goes in the fix issue. A schema change follows `.claude/rules/sanity-schema.md`. |
| 10 | Is every source the contract cites still true? | Open each path in Sources and check its claims against the code, as in row 1. | Correct or remove the source. A stale README goes in the fix issue. |
| 11 | Does another component do the same job? | `ls apps/web/src/components packages/design-system/src/components`, read anything with a related name, and check whether it renders this component. Also search `apps/web/src/pages/*.css` for a hand-built or leftover copy of its look. | Name it in Not for, with which job belongs where. Overlap with no clear owner goes in the fix issue. |
| 12 | Do the component's stories show what production uses? | Compare the props each story passes with the props in the production rows of `pnpm ds:usage <Name>`. List the Storybook entries whose title names the component (`grep -rn "title: '.*<Name>" --include='*.stories.*'`), and the entries that render only this component. | A story built on props production never passes, or a separate sidebar entry for one variant or one wrapper, goes in the fix issue (story changes follow `.claude/rules/storybook.md`). |
| 13 | Is it on the right layer? | Primitive: owns look, no content knowledge. Pattern: fills a primitive's slots. Adapter: maps data, draws nothing. Read the imports and props against that. | The fix issue moves the content props to a pattern, or the look to a primitive. |
| 14 | Does the name clash? | `git grep -nwi "<Name>"` over component names, props, tokens and the brand docs. | One word for two things is renamed in the fix issue. |
| 15 | Does every Studio type for this component have something that draws it, and content? | Find the type in `apps/studio/schemas`, then `git grep "<type>" apps/web/src`, then count documents that use it. | A type that nothing draws and no content uses is deleted in the fix issue. |

## Recording a run

Put the run in the issue that triggered it, one row per checklist line: pass, or the finding and the command that showed it. A component with no finding still gets its row, so a later reader can tell it was checked.
