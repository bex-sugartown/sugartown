# SUG-204 candidate usage docs: disposition

**Date:** 2026-12-22. **Epic:** ST-148 (#148). **PRD:** `docs/briefs/design-system/ds-backbone-prd.md` (#432).

The ST-148 scope requires the PRD to keep, merge or drop each of the nine candidates carried over from SUG-204 (#66, closed). The PRD does not list them, so the disposition lives here. Evidence was read from the repo on 2026-12-22 (commands in the last column).

| Candidate | Disposition | Reason | Evidence |
|---|---|---|---|
| Chip / Tag taxonomy | Drop | Superseded. Chip has a contract (meaning, use for, not for, variants) and a Contract story, shipped in v0.44.0 (#432). | `packages/design-system/src/components/Chip/Chip.contract.md` |
| Card composition rules | Merge into #438 | Card has a contract. Composition rules belong in its Guidelines, which #438 writes for every Components entry. | `ls packages/design-system/src/components/Card/*.contract.md` |
| Responsive breakpoints | Keep, unfiled | No breakpoint doc exists in Storybook. Not component-specific, so it is a Foundations page, not part of #438. File when a session next changes a breakpoint. | `grep -il breakpoint` over Storybook stories: only SectionSpacing, TokenReference and others mention it in passing |
| Semantic vs primitive tokens | Drop | TokenReference states the two tiers and the "use Tier 2" rule; ThemeGuide repeats it for themes. | `TokenReference.stories.tsx` lines 17 and 18; `ThemeGuide.stories.tsx` line 52 |
| Grid usage | Merge into #438 | Grid is a Components entry with no Guidelines (`grep -c -i guideline Grid.stories.tsx` returns 0). #438 covers it. | same grep |
| Component naming decisions | Drop | The rule is in the semantic-component-names guidance and the contract's Meaning section now fixes each name. A separate doc would be a second copy. | Chip and Card contract files |
| PageHeader pattern | Merge into #440 | #440 already renames PageHeader's stories away from place-of-use names. The pattern doc is written in the same pass. | issue #440 |
| Archive page patterns | Drop | Archive pages are consumers, not DS entries. Their layout is shown by the consuming components' stories. | `.claude/rules/storybook.md` §Story pages |
| Contributing: category-taxonomy section | Drop | The six sidebar categories are in `.claude/rules/storybook.md` and enforced by `pnpm validate:story-titles`. The Contributing story has no taxonomy section to extend. | `grep -n -i taxonomy Contributing.stories.tsx` returns nothing |

Any story a kept item adds follows the one-story-per-variant snapshot rule (#353).

## Follow-up epics the PRD proposes

All filed under #432 on 2026-12-21: #433 to #439 (#434, #437, #445 shipped), #440, #447, #450. None declined. Open: #433 to #436, #438, #439, #440, #447, #443, #450 (check with `gh issue list --state open`).
