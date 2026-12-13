---
**Epic:** ST-23 — validate:urls reads the old nav link shape (24 false warnings)
**GitHub Issue:** [#23](https://github.com/bex-sugartown/sugartown/issues/23)
**Status and priority:** on the board ([project 1](https://github.com/users/bex-sugartown/projects/1)), not copied here
**Merge strategy:** (a) Merge-as-you-go
---

# ST-23 — validate:urls reads the old nav link shape

## Verified 2026-09-19

Re-measured against the repo and Sanity. Where this section disagrees with the text below, this section is current.

**The problem this doc describes is gone, and a different one has replaced it.**

- **Trailing slashes: fixed.** No nav item carries `/knowledge-graph/` or `/case-studies/` (GROQ on `navigation`, published, 2026-09-19).
- **PROJ-002 item: gone.** No such nav item exists.
- **`validate:urls` reports 24 nav warnings, and they are false.** `apps/web/scripts/validate-urls.js:147-156` reads `link.url`. Nav items now use `linkType` with `internalPage` (a reference) or `externalUrl`, which `apps/web/src/lib/resolveNavUrl.js` resolves for the live site. The validator never learned the new shape, so every item except `About` (which still has a legacy `link.url`) reads as "(no url)". The live nav works.
- **One real content issue.** Four Platform children (Governance, Monorepo, CMS, Design System) are `linkType: external` pointing at `https://sugartown.io/platform/...`. They should be internal links. Content Write Gate applies.

**New scope:** teach `validate:urls` the `linkType` shape (reuse `resolveNavUrl.js` logic, do not copy it), confirm the warnings drop to real ones only, then propose the four link fixes. `project_nav_content_issues.md` in session memory was updated 2026-09-19 to match.

## Background

Filed as GitHub issue #23 in February 2026 and never done. Rediscovered 2026-08-15 during
migration Phase 2, and independently still recorded in MEMORY.md as a known open issue:

> Nav content issues — known Sanity nav data issues (trailing slashes, missing URL); content
> fixes not code bugs

**This is a content defect, not a code defect.** The navigation schema and renderer are correct;
individual `navigation` documents in Sanity carry malformed URL values — trailing slashes that
produce redirect hops, and entries with no URL at all.

Six months open is itself the finding: it survived because it belongs to neither the code
backlog nor a content review, and no validator covers Sanity nav data.

## Scope

- [ ] Query all `navigation` documents and list every URL value
- [ ] Classify: trailing slash, missing URL, correct
- [ ] Fix in Sanity via the Content Write Gate — this is a content write, so it needs a
      before/after proposal and explicit approval
- [ ] Decide whether `validate:urls` should cover nav documents. It already judges published
      Sanity content, so this may be a small extension rather than a new validator
- [ ] Remove the MEMORY.md entry once closed

## Non-Goals

- Changing the `navigation` schema. The schema is fine; the data is not.

## Related

- **GitHub:** [#23](https://github.com/bex-sugartown/sugartown/issues/23)
- MEMORY.md — `project_nav_content_issues.md`
- SUG-269 — makes the Sanity-backed validators probeable; relevant if `validate:urls` is extended

---

## Close-out review

| **Collaboration** | 41h 53m active across 16 days, 2026-08-15 to 2026-12-13 · 239 messages from Bex · measured 2026-12-13 by `pnpm collab:time 23` |

Code review: `Reviewed: code-review medium 46a04be0^..HEAD; found 3, fixed 2, declined 1`. Declined: *ARCHIVE_PATHS in `urls-rules.cjs` is a hand-kept copy that drifts.* It cannot point at `routes.js`'s `ARCHIVE_PATHS`, because that list deliberately leaves out `/glossary` (it feeds the `ArchivePage` prerender loop), so the two lists are different facts under one name. Filed as #354 rather than changed here, since unifying them touches prerender.

### Acceptance criteria

- [x] **Teach `validate:urls` the `linkType` shape, reusing `resolveNavUrl.js`.** `validate-urls.js` projects the header query's nav fields and resolves each item with `resolveNavLink` imported from `src/lib/resolveNavUrl.js`; nothing is copied (46a04be0).
- [x] **Warnings drop to real ones only.** `pnpm validate:urls`, 2026-12-13: 24 nav warnings before, 0 after, "URL authority is clean". The last false warning (`/glossary`) came from the validator's own archive list, which lacked `/glossary` and `/library`. A new liveness probe, `validate:urls (nav link)`, proves a nav item resolving to no URL is still reported (`node scripts/validate-liveness-probes.js`, all urls probes live).
- [x] **Propose the four Platform link fixes.** Declined, no Sanity write. An `internal` nav item can only reference a page doc, which resolves to `/:slug`; `/platform/governance` and its siblings are code routes in `App.jsx` with no page doc. `linkType: external` with a self URL is the designed path for them: `resolveNavLink` turns it into a relative, same-tab SPA link (`resolveNavUrl.js`, `case 'external'`). The validator now accepts `PLATFORM_ROUTES` from `routes.js` as code routes.
- [x] `pnpm test:smoke` 90 passed, 2026-12-13.

### What didn't work

- Scope item 3 assumed the Platform links could become internal links; the schema has no way to reference a code route, and the resolver already handles them.
- The first fix stopped at the linkType shape; a second false warning (`/glossary`) came from a stale archive list in the validator itself.
- Code review raised two pre-existing gaps, both fixed in b2d0f021: `glossary` and `library` were missing from `RESERVED_PAGE_SLUGS`, and the nav query capped at 10 docs.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Nav URL check and archive path list exist in three copies that disagree (`routes.js` `validateNavItem` for the dev warning, `urls-rules.cjs` for `validate:urls`) | implementation | #354 |
| Rewrite the four Platform nav links as internal links | implementation | declined: no schema path to a code route; external self-links already resolve to SPA links |

### Friction line

A copy of route facts in the validator had drifted from the app, so a second false warning surfaced after the first fix.

---

## Post-ship checks

none: `validate:urls` also runs in CI (`.github/workflows/ci.yml`), so the next push re-runs it against production data; the site's nav output is unchanged.
