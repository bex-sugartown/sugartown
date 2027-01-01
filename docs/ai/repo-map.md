# Repo map

What the repo is and where its key files are. Imported into every session by
`CLAUDE.md` (`@docs/ai/repo-map.md`), so it travels with the repo rather than living in one
machine's memory (ST-112). Facts only; rules live in `CLAUDE.md` and `.claude/rules/`. Every
path below exists; re-check with `ls` before adding one.

## Stack

| Layer | Where | What |
|---|---|---|
| Monorepo | root | pnpm workspaces + Turbo; `pnpm <task>` at root fans out |
| Web app | `apps/web` | React 19, Vite 7, react-router-dom 7 (BrowserRouter, SPA); deployed by Netlify from `main` |
| CMS | `apps/studio` | Sanity Studio v5; project `poalmzla`, dataset `production` |
| Design system | `packages/design-system` | tokens, primitives, patterns; `apps/web` imports the built `dist/`, so rebuild after an edit (`CLAUDE.md` §Browser testing pre-flight, step 4) |
| Storybook | `apps/storybook`, `packages/storybook-docs` | component stories and Guidelines docs; Chromatic VRT |
| Contentful POC | `apps/contentful-poc` | Next.js proof of concept, separate from the Sanity site |
| MCP server | `packages/mcp-server` | local tools: schema, tokens, component, boundary, rule, field, epic, changelog |

## Key files

| Concern | File |
|---|---|
| Route registry, URL authority | `apps/web/src/lib/routes.js` |
| GROQ queries | `apps/web/src/lib/queries.js` |
| Sanity client | `apps/web/src/lib/sanity.js` |
| Sanity data hooks | `apps/web/src/lib/useSanityDoc.js` |
| Filter model | `apps/web/src/lib/filterModel.js` |
| App router (all routes) | `apps/web/src/App.jsx` |
| Entry | `apps/web/src/main.jsx` |
| Page templates | `apps/web/src/pages/` |
| Section renderer | `apps/web/src/components/PageSections.jsx` |
| Token source of truth | `tokens/source/tokens.json` → `pnpm tokens:build` → both `tokens.css` copies |
| Studio schemas | `apps/studio/schemas/` |
| Sanity Functions and blueprint | `apps/studio/sanity.blueprint.ts`, `apps/studio/functions/` (stamp-ai-image, stamp-updated-at, redirect-drafter) |
| Generated stats (CI-committed) | `apps/web/src/generated/stats.json` |

## Validators

| Command | Script | Catches |
|---|---|---|
| `pnpm validate:urls` | `apps/web/scripts/validate-urls.js` | hard-coded paths outside the route registry |
| `pnpm validate:links` | `apps/web/scripts/validate-graph-links.js` | a taxonomy page no published content references (known ones in `graph-orphans-allowlist.json`, #384), a glossary term with no slug, a graph node linking to no route |
| `pnpm validate:graph-agreement` | `apps/web/scripts/validate-graph-agreement.js` | the `stats.json` site graph disagreeing with published content (an edge with no reference, or a reference with no edge) |
| `pnpm validate:filters` | `apps/web/scripts/validate-filters.js` | filter model drift |
| `pnpm validate:content` | `apps/web/scripts/validate-content.js` | missing slugs and required fields, orphaned taxonomy refs, duplicate slugs, HTML entities in Portable Text, image alt text and captions (check M; `--doc <slug>` at publish) |
| `pnpm validate:tokens` | `apps/web/scripts/validate-tokens.js` | `var(--st-*)` references that resolve to nothing; `--strict-colors` adds raw colour values |
| `pnpm validate:contrast` | `apps/web/scripts/validate-contrast.js` | colour token pairs below WCAG 2.2 AA (4.5:1 text, 3:1 chip border) across five themes; known failures in `contrast-allowlist.json` |
| `pnpm --filter web validate:dead-refs` | `apps/web/scripts/validate-dead-refs.js` | a `styles.x` with no class, a component prop nothing reads, and a class in an `apps/web` stylesheet that nothing uses (#584) |
| `pnpm validate:style-mirror` | `apps/web/scripts/validate-style-mirror.js` | drift between the two copies of the hand-authored style files |
| `pnpm validate:story-titles` | `scripts/validate-story-titles.js` | a story title that does not start with one of the six sidebar categories |
| `pnpm validate:variant-css` | `scripts/validate-variant-css.js` | a new `*badge*`, `*pill*` or `*chip*` class in a module stylesheet outside Chip that is not in `variant-css-allowlist.json` with a reason |
| `pnpm lint:css` | stylelint, rules in `.stylelintrc.json` | CSS faults in live stylesheets: a longhand reset by a later shorthand, duplicate selectors, an unknown property, an `!important` with no stated reason. Archived mockups and `apps/contentful-poc` are out of scope (#675) |
| `pnpm validate:story-structure` | `scripts/validate-story-structure.js` | a component story file with no `Default`, `Default` not first, no Snapshot, or (Components) no Guidelines or Contract story; or any story file whose Controls hold a raw object editor, a box that changes nothing or a hidden row (#515); known breaks are in `story-structure-allowlist.json` (#434) |
| `pnpm typecheck` | `tsc` in each workspace (`apps/web/tsconfig.json` for the site) | a type error, in `.js` and `.jsx` files too, including a prop a design-system component does not accept (#503) |
| `pnpm validate:ds-props` | `scripts/validate-ds-props.js` | two prop faults `typecheck` cannot see in `apps/web`: an untyped Sanity value given to a prop the component forbids, and an undeclared `aria-*` attribute (#473, #510) |
| `pnpm validate:ontology` | `scripts/generate-ontology.mjs --check` | `docs/briefs/data/ontology.json` (every type, every reference field, and whether a query follows it) differing from the schemas and `queries.js`; fix with `pnpm generate:ontology` |
| `pnpm validate:registry-stories` | `scripts/validate-registry-stories.js` | a web-component row in `component-registry.md` whose story column disagrees with the story files |
| `pnpm validate:liveness-probes` | `scripts/validate-liveness-probes.js` | a gate that stays green on known-bad input |
| `pnpm validate:banned-words` | `scripts/validate-banned-words.js` | a word from the words-to-avoid list in instruction files (`CLAUDE.md`, `.claude/`, `docs/conventions/`, `docs/workflows/`, `docs/ai/`) |
| `pnpm docs:skills-index --check` | `scripts/build-skills-index.js` | a stale skills index |
| `pnpm audit:ceiling` | `scripts/check-audit-ceiling.js` | high or critical advisories in apps/web production dependencies above the ceiling in `audit-allowlist.json`; lapsed allowlist entries |
| `pnpm perf:audits` | `scripts/perf-audits.js` | Lighthouse audits that newly fail, or fail 3 or more daily runs with no open issue; lists them as drafted issues, never files one or fails a run. `--accept <id> --reason "…"` records a known failure (#326) |
| `pnpm check:traffic` | `scripts/check-traffic.js` | daily page visits below 40% of their 14-day median, or no count for 3 days; opens a `traffic-alert` issue from the daily stats run and never fails it (#278) |
| `pnpm check:bundle` | `scripts/check-bundle-budget.js` | a gzipped apps/web entry chunk above `bundle-budget.json` (run after `pnpm build`) |
| `pnpm knip:check` | `scripts/check-knip.js` | unused files, exports and dependencies (`knip.json`); advisory until 2027-01-04, then findings not in `knip-baseline.json` |

## Docs

| Folder | Holds |
|---|---|
| `docs/backlog/`, `docs/shipped/` | epic docs, in flight and done |
| `docs/briefs/` | PRDs and briefs |
| `docs/conventions/` | the fuller Sugartown conventions the shared `conventions/` files were generalised from |
| `docs/workflows/`, `docs/ship-prompt.md` | the prompts behind `/st-morning`, `/st-ship`, `/st-release` |
| `docs/ai/` | skills index, agentic-caucus, this map |
| `docs/drafts/` | local only, gitignored |
| `docs/conventions/project-artifacts.md` | where each project artifact lives, and how to export a project |
