# @sugartown/mcp-server

Local stdio MCP server exposing Sugartown's governance docs, schema, tokens, and boundary
rules as callable tools. Read-only against the repo — makes zero writes to Sanity, zero git
operations, and imports nothing from `apps/*` or `packages/design-system`. It has two network
reads: the GitHub project board, through `gh`, for `sugartown_get_epic` with no id; and published
glossary terms, from Sanity's public API with no credentials, for `sugartown_get_ontology`.

Full product spec: `docs/briefs/sugartown-mcp-prd.md`. Implementation epic: `docs/shipped/SUG-225-sugartown-mcp-server-v1.md` (v1); v2: #330.

## Running

`.mcp.json` starts the server for Claude Code. It rebuilds `dist/` before each start (tests excluded, via `tsconfig.build.json`), so a
source change is live in the next session with no manual build (#330 G6).

```bash
pnpm --filter @sugartown/mcp-server build
pnpm --filter @sugartown/mcp-server test   # node:test suite, also run in CI
pnpm --filter @sugartown/mcp-server start  # run the built server
```

The server talks over stdin/stdout. Nothing but JSON-RPC may go to stdout; logs go to stderr.

## Tools (v2)

Every tool reads its source at call time. None holds a copy of rule text, schema, tokens or
component lists (#330).

| Tool | Input | Reads | Output |
|------|-------|-------|--------|
| `sugartown_get_schema` | `docType` | `apps/studio/schemas/{documents,objects,sections}` | Fields with name, type, fieldset, validation; imported constants and spread fields resolved |
| `sugartown_get_tokens` | `tier?, name?` | `tokens/source/tokens.json`, theme stylesheets | Tokens with default value, per-theme overrides, tier (name heuristic), and source-to-CSS and mirror drift |
| `sugartown_get_component` | `name` | design-system, web adapter and app component folders | Every match with layer, path, story count; or `not_found` + suggestions |
| `sugartown_check_boundary` | `from, to` | `packages/eslint-config/boundaries.js` | `{ permitted, rule?, source }` |
| `sugartown_get_rule` | `ruleName` (or `"list"`) | headings in `CLAUDE.md`, `.claude/rules/*.md`, `docs/epic-template.md` | The section text and its `file §heading` |
| `sugartown_validate_field` | `fieldName, schema?` | `deprecated` fields in the Studio schemas | `{ valid, reason?, deprecatedOn? }` |
| `sugartown_get_epic` | `id?` | `docs/backlog/`; with no id, the GitHub project board via `gh` | The epic doc; with no id, the In Progress issues and their docs, or a labelled fallback when `gh` cannot read the board |
| `sugartown_get_changelog` | `n?` (default 5) | `CHANGELOG.md` | Array of `{ version, date?, summary, body }` |
| `sugartown_get_ontology` | `name` (or `"list"`) | `docs/briefs/data/ontology.json`; published glossary terms in Sanity | The content type with its references, the reference field with its coverage tier, or the glossary term with its definition; otherwise `not found` + suggestions |

`sugartown_get_gate_status` is deferred — see the PRD's Out of Scope section.

## Tool Aliases (CLAUDE.md shorthand)

Full tool names are long by design — they are unambiguous MCP identifiers.
When working in Claude Code, CLAUDE.md maps shorter aliases so you never
type the full names directly.

| Alias           | Full tool name                  |
|-----------------|----------------------------------|
| getschema       | sugartown_get_schema            |
| gettokens       | sugartown_get_tokens            |
| getcomponent    | sugartown_get_component         |
| checkboundary   | sugartown_check_boundary        |
| getrule         | sugartown_get_rule              |
| validatefield   | sugartown_validate_field        |
| getepic         | sugartown_get_epic              |
| getchangelog    | sugartown_get_changelog         |
| getontology     | sugartown_get_ontology          |

Aliases are defined in CLAUDE.md — that is the single source of truth.
Do not define aliases anywhere else.

## Architecture

```
src/
├── index.ts          # Server entry point, tool registration
├── __tests__/        # node:test suite, one file per tool
├── tools/
│   ├── schema.ts     # sugartown_get_schema (ts-morph AST read)
│   ├── tokens.ts      # sugartown_get_tokens
│   ├── component.ts   # sugartown_get_component
│   ├── boundary.ts    # sugartown_check_boundary
│   ├── governance.ts  # sugartown_get_rule, sugartown_validate_field
│   ├── epic.ts         # sugartown_get_epic
│   ├── changelog.ts    # sugartown_get_changelog
│   └── ontology.ts     # sugartown_get_ontology
└── lib/
    ├── repo-root.ts    # __dirname-relative monorepo root resolution
    └── file-reader.ts  # shared file I/O
```

## Rule names

`sugartown_get_rule` finds a rule by its heading, so a new heading in a rule file is reachable
with no change here. Three v1 names that are not headings map to the heading that holds the
rule now, in `LEGACY_NAMES` in `src/tools/governance.ts`: `web-adapter-rule`,
`four-slug-queries`, `orient-before-acting`. Renaming one of those headings breaks its alias;
the governance test catches it.

## Known non-goals

Write operations to Sanity, git operations, Storybook rendering, Netlify deploy
orchestration, and `sugartown_get_gate_status` are all out of scope — see the PRD's
Non-Goals and Out of Scope sections.
