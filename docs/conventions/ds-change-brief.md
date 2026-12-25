# DS change brief

Paste this into the first message of any session that changes a design-system component's props, variants or meaning. Fill each line. A line you cannot fill is a decision still open: ask for it before the session starts. (#437, PRD `docs/briefs/design-system/ds-backbone-prd.md`.)

```
DS change brief: <Component>

1. Component and issue: <Name>, #<N>
2. Intended meaning: <one sentence, the same form as the contract's Meaning: "<Name> is the ...">
3. Target API: <every prop, variant or default added, renamed or removed, on one list>
4. Must not change: <props, variants, looks and call sites that stay exactly as they are>
5. Contract: packages/design-system/src/components/<Name>/<Name>.contract.md, or apps/web/src/components/<Name>.contract.md for an app component (read it first; update it in the same PR)
6. Usage today: <paste the output of `pnpm ds:usage <Name>`: render-site count and prop table>
7. Illegal combinations: <each one, and the type error that rejects it>
8. Evidence expected: <before and after computed styles per variant, size and surface; `pnpm validate:contracts`; `pnpm --filter @sugartown/design-system typecheck`>
9. Visual change: <yes, vspec at docs/drafts/<ID>/ | no>
10. Out of scope: <what the session must file as a follow-up issue, not fix>
```

## Rules for the session that receives it

- Lines 3 and 4 are the whole scope. A change not on line 3 is a follow-up issue, not a commit (`.claude/rules/react.md` §DS change protocol, step 5).
- Line 6 is run, not recalled. The session runs `pnpm ds:usage <Name>` again before the first edit and reports any difference.
- A missing contract file is the first task: write it from `docs/briefs/design-system/ds-backbone-prd.md` §4 before changing the API.
- The session reports each line as met or not met when it finishes, with the command output that shows it.
