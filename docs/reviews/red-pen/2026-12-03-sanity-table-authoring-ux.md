# Red Pen — I Built a Spreadsheet Inside My CMS: December 2026 update (article, Bex PM voice)

**Date:** 2026-12-03
**Tracking issue:** #305
**Working draft:** `docs/drafts/ST-305-table-authoring-update/ST-305-table-authoring-update.html`
**Sanity document:** `1d5c044c-1663-424e-8751-db2a618f36c0`, exported at `_rev` `Noq1dRAPsNWU4z1rNyFtP7`
**Scope:** structure-only round on new prose: the "Update, December 2026" section (248 prose words plus a 3-row table), the sentence appended to the TL;DR, and citations [2] and [3]. The published body is out of scope.
**Reviewer note:** the same session that drafted this update ran this review. A fresh-context review was offered to Bex at Gate 1.

## Editor's verdict

The update does the honest thing: it credits Sanity for fixing the 47-click problem, then shows with a table that the paste problem is still there. The table carries the argument, and the closer "The custom grid stays." pays off the original piece in four words. The weak link is the first person. The update says "I tested" and "I ran the editor", but Claude Code built and ran the test. In an article that is a voice violation, and here it is also an accuracy problem. Two smaller accuracy points: the TL;DR line overstates the finding, and "copied a 4-by-4 range" hides that the clipboard was built by hand rather than copied from Sheets. Publishable after findings 1 to 4.

## Cold read

Hero, unchanged: "Use Your Own Product" / "(The Alternative Is 47 Clicks vs One CTRL-V)". TL;DR now ends: "Update, December 2026: Sanity now has built-in tables, and they still won't take a paste from Google Sheets."

A cold reader gets the original story plus a signal that it was re-tested in December 2026 and the paste gap still stands. Each slot keeps its own job. The new TL;DR sentence brings in no undefined terms. Turn position in the new section: the tension ("So I tested the part this article is actually about") is sentence 4 of 14, at word 62 of 248 (25%).

## Narrative map

**Thesis (update):** Sanity fixed the click count, not the paste, so the custom grid is still justified.
**Beats:** hook (Sanity shipped tables) → tension (does it paste?) → escalation (three-row test table) → resolution (the docs confirm the behaviour; `@sanity/table` unchanged) → caveat → aftermath ("The custom grid stays."). Complete and in order.
**Skim skeleton:** heading "Update, December 2026: Sanity Shipped Tables. Paste Still Lands in One Cell." / first sentence "Eight months after this went up, Sanity added built-in table editing…" / table / closer "The custom grid stays." The heading alone carries the finding.
**Length:** the body goes from about 900 to 1,149 prose words, under the article band of about 1,600. The caveat paragraph is the least dense, but it is the test's limits and stays.

| Structure | Rating | Why |
|-----------|--------|-----|
| Cold open | strong | The heading states the result; the TL;DR line flags the update |
| Thesis clarity | adequate | Clear, but the TL;DR wording overstates it (finding 2) |
| Beat completeness | strong | Every beat present, in order |
| Momentum | strong | Turn at 25%; the table lands right after the setup |
| Payoff | strong | "The custom grid stays." resolves the original piece; no status claims in it |
| Skim integrity | strong | Heading + table + closer tell the whole update |
| Length economy | adequate | 248 words; the caveat is necessary but costs a paragraph |
| Theme discipline | n/a | No controlling metaphor; the original's "table stakes" pun is left in place, not re-used |

## What worked

- "Paste out works. Paste in from a spreadsheet does not." Two short sentences, parallel structure, and the whole finding fits in them.
- "The custom grid stays." A four-word closer that spends what the original opening earned.
- The table replaces what would have been a three-arm prose comparison (show, don't tell).
- Crediting Sanity first ("The 47-click problem is solved") before the criticism. Credibility without chest-thumping.

## Findings

| # | Tier | Location | Current | Proposed | Why | Decision |
|---|------|----------|---------|----------|-----|----------|
| 1 | Accuracy | Update, para 2 | "So I tested the part this article is actually about. I ran the editor and table plugin versions that ship with Studio 6.27.0, copied a 4-by-4 range the way Google Sheets puts it on the clipboard, and pasted." | "So I had Claude Code test the part this article is actually about. It ran the editor and table plugin versions that ship with Studio 6.27.0, built a 4-by-4 clipboard the way Google Sheets writes one, and pasted." | Claude Code ran the test; article voice credits the build to Claude. The clipboard was built to match Sheets, not copied from Sheets | approved |
| 2 | Accuracy | TL;DR, appended sentence | "Sanity now has built-in tables, and they still won't take a paste from Google Sheets." | "Sanity now has built-in tables, and a paste from Google Sheets still lands in one cell." | The tables accept the paste; they put it in one cell. The proposed wording matches the test | approved |
| 3 | Accuracy | Update, para 5 | "As for `@sanity/table`: it reached version 4.0.0 the day I ran this test, and its code still has no paste handling at all." | "As for `@sanity/table`: it reached version 4.0.0 the day of the test, and its code still has no paste handling at all." | Same first-person issue as finding 1 | approved |
| 4 | Accuracy | Update, para 6 | "One caveat, since I am holding Sanity to a standard: I ran the editor on its own rather than inside a full Studio, so a test table would not autosave into my production dataset. Anything Studio layers on top of the editor was not part of the test." | "Two caveats, since I'm holding Sanity to a standard. The test ran the editor on its own rather than inside a full Studio, so a test table wouldn't autosave into my production dataset, and anything Studio layers on top wasn't tested. And the clipboard was built to match Google Sheets, not copied from a live sheet." | First-person fix, plus the second limit of the test, which the reader should know | approved |
| 5 | Sharpness | Update, para 1 | "if you are on Studio 6.6 or later and turn it on (it ships switched off)" | "if you're on Studio 6.6 or later and switch it on. It ships off." | Contraction matches the published body's register; the parenthetical reads better as its own short sentence | approved |

## Notes to the writer (no edit proposed)

- The update sits after the original closer, so "Clipboard paste is table stakes. Pun intended." is no longer the last line. That reads fine as a dated postscript. Moving the update to the top would change the piece's shape; not proposed.
- The excerpt ("Sanity's official table plugin has a grid UI but no clipboard paste…") is still accurate and needs no change.
- The hero subtitle "(The Alternative Is 47 Clicks vs One CTRL-V)" is now historical, since the native editor removes the 47 clicks. The title's past tense ("Was 47 Clicks") already covers it.

## Accuracy claim table

| Claim | Source | Outcome |
|---|---|---|
| Studio v6.6.0 added Portable Text table editing | sanity.io/docs/studio/portable-text-editor-configuration, §Table editing | Verified |
| Released July 22, 2026 | Same page, related changelog list: "Sanity Studio v6.6.0: Portable Text table editing… — July 22, 2026" | Verified |
| Disabled by default ("ships switched off") | Same page: "is disabled by default" | Verified |
| Grid with row and column handles, drag to reorder, header-row toggle, keyboard reachable | `@portabletext/plugin-table` 2.0.30 README (npm pack, read 2026-12-03) | Verified |
| "Eight months after this went up" | Published date Mar 30 2026 (live page); today 2026-12-03 | Verified |
| Studio 6.27.0 ships the editor and plugin versions tested | `npm view sanity@6.27.0 dependencies`: `@portabletext/editor ^8.2.17`, `@portabletext/plugin-table ^2.0.30`; harness pinned 8.2.17 and 2.0.30 | Verified |
| Three paste results in the table | Harness test 2026-12-03, editor snapshot after each paste (this session) | Verified |
| "Same as `@sanity/table` in March" | Published body, "The Hope" section | Verified (internal) |
| Copy writes tab-separated text; pasted table fragments fill the grid; other content goes to the anchor cell | plugin-table README | Verified |
| `@sanity/table` 4.0.0 published the day of the test | npm registry `time` for 4.0.0: 2026-12-03 | Verified |
| `@sanity/table` code has no paste handling | grep of 4.0.0 `dist/` for `onPaste` and `clipboardData`: 0 files | Verified |

## Unverifiable claims

None.

## Gate 2 application log

2026-12-03. Bex approved all 5 rows ("Approve all 5") and declined a fresh-context second review. All five applied verbatim to the working draft by exact string replacement, each matched once. No Sanity write in this step. No unreviewed changes. Em dash scan of the TL;DR and body after applying: 0.
