# Red-pen: design system layers diagram

**Published at:** `/platform/design-system`, §03 Architecture, as an embedded FigJam board (`FIGJAM_URLS.dsArchitecture` in `apps/web/src/lib/routes.js`).
**Copy of the board:** `docs/diagrams/diagram-platform-design-system-layers.png`, exported by hand on 2026-12-28 (the SVG export draws text as shapes and is 945 KB, so it is no easier to search or compare). Nothing checks that the board and this copy agree, so a change to the board needs a new export and a new check of this table.
**Checked against:** the repo on 2026-12-28 (#576).
**Rendered check:** local preview of `/platform/design-system` on 2026-12-28, light theme. Section name tags are blank on the board because FigJam draws them over the layer numbers in the embed.
**Previous diagram:** still on the same board, hidden, not deleted.
**Roadmap items:** none drawn.

| Diagram element | Evidence (file / mechanism) | Class |
|---|---|---|
| Section title "Six layers, design source to contracts" | Six columns on the board | measured |
| 1 PRD + manifesto, "goals and visual direction" | `docs/briefs/design-system/PROJ-003-design-system-prd.md`, `PROJ-003-pink-moon-manifesto.md` | convention |
| 1 Visual specs, "page designs, approved before anything is built" | `CLAUDE.md` §Phase 0 visual spec gate; `docs/conventions/vspec-template.html` | convention |
| 1 Brand voice guide, "tone and wording rules" | `docs/brand/brand-voice-guide.md` | convention |
| 2 tokens.json, "colour, type and spacing values" | Token names starting `st-color`, `st-font`, `st-space` in `tokens/source/tokens.json`, the only `source` in `sd.config.mjs` | enforced-by-code |
| 2 Style Dictionary, "turns those values into CSS" | `pnpm tokens:build` runs `node sd.config.mjs` | enforced-by-code |
| 2 tokens.css, "the CSS variables components use" | `sd.config.mjs` lines 42 to 48 write it; `pnpm validate:tokens` checks every `var(--st-*)` | enforced-by-code |
| 2 Pink Moon theme, "light and dark modes" | `theme.pink-moon.css`: `light-pink-moon`, `dark-pink-moon` | enforced-by-code |
| Arrows inside layer 2 | Style Dictionary reads the JSON and writes the CSS; the theme file reads tokens through `var(--st-*)` | enforced-by-code |
| 3 CLAUDE.md + rules, "project instructions" | `CLAUDE.md`; `.claude/rules/*.md` | convention |
| 3 Skills, "repeatable workflows" | `.claude/skills/`, `.claude/commands/` | convention |
| 3 MCP server, "looks up tokens, components and schemas" | `packages/mcp-server`: `get_schema`, `get_tokens`, `get_component` | enforced-by-code |
| 3 Claude Code, "writes and edits the code" | Sessions commit to this repo with a `Co-Authored-By` line | convention |
| 4 Components, "shared React components" | `packages/design-system/src/components/` | enforced-by-code |
| 4 Storybook, "examples and usage guides" | `*.stories.tsx`; `packages/storybook-docs` | enforced-by-code |
| 4 Website, "sugartown.io" | `apps/web` imports `@sugartown/design-system` | enforced-by-code |
| 4 Contentful demo, "the same components on a different CMS" | `apps/contentful-poc/src` imports `Card` and `Chip` from `@sugartown/design-system` | enforced-by-code |
| 5 Type checking, "catches invalid component props" | `pnpm typecheck`, CI and pre-commit | enforced-by-code |
| 5 Colour + a11y checks, "test contrast to WCAG AA, catch hard-coded colours" | `validate:contrast` in CI measures colour token pairs against WCAG 2.2 AA; on 2026-12-28 it checked 146 pairs with 0 failures and could not resolve 2. It covers colour contrast only, so the board says "test contrast", not "WCAG compliant". `validate:tokens:strict` in pre-commit | enforced-by-code |
| 5 Story checks, "catch incomplete Storybook stories" | `validate:story-structure` in pre-commit; known breaks in `scripts/story-structure-allowlist.json` | enforced-by-code |
| 5 Chromatic, "compares screenshots to catch visual changes" | The Chromatic step in `.github/workflows/ci.yml` | enforced-by-code |
| 6 Contract file, "what a component is for, and when not to use it" | "Meaning", "Use for" and "Not for" headings in every `*.contract.md` | enforced-by-code |
| 6 Contract check, "compares each contract with the code" | `pnpm validate:contracts` (`scripts/ds-contract.js`), pre-commit and CI. It reports only until 2027-01-20, then blocks, so the board does not say "blocks" | enforced-by-code |
| 6 MCP lookup, "gives Claude Code the contract" | `packages/mcp-server/src/tools/component.ts` line 78 | enforced-by-code |
| 6 Change process, "find every use before changing a component" | `.claude/rules/react.md` §DS change protocol; `pnpm ds:usage` | convention |
| Arrow inside layer 6 | `scripts/ds-contract.js` reads the contract files | enforced-by-code |
| Arrow "defines", 1 to 2 | Token values are chosen from the PRD and manifesto by a person | convention |
| Arrow "guides", 1 to 3 | `CLAUDE.md` names the PRD, visual specs and voice guide | convention |
| Arrow "styles", 2 to 4 | `apps/web/src/main.jsx` line 5 imports `tokens.css`; components read `var(--st-*)` | enforced-by-code |
| Arrow "edits", 3 to 4 | Sessions edit these folders | convention |
| Arrow "checked by", 4 to 5 | `.husky/pre-commit`, `.github/workflows/ci.yml` | enforced-by-code |
| Arrow "informs", 6 to 3 | `get_component` returns the contract text | enforced-by-code |
| Frame title (read by screen readers) "Sugartown design system: six layers, from design source to component contracts" | The board | measured |
