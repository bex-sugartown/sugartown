# Red-pen: monorepo architecture diagram

**Diagram source:** `docs/diagrams/diagram-platform-architecture-flow.mmd`, read at build time by `apps/web/src/pages/platform/MonorepoPage.jsx` (`ARCHITECTURE_DIAGRAM`), so the page and the source cannot differ (#360).
**Published at:** `/platform/monorepo`, §01 Architecture.
**Checked against:** the repo on 2026-12-28 (#574): `ls apps packages`, and the `@sugartown/*` dependencies in each `package.json`.
**Rendered check:** local preview of the page on 2026-12-28, light and dark themes.
**Roadmap items:** none drawn.

| Diagram element | Evidence (file / mechanism) | Class |
|---|---|---|
| Turborepo, "Build Orchestration" | `turbo.json`; root `build`, `lint` and `typecheck` scripts run `turbo run` | enforced-by-code |
| pnpm Workspaces, "Dependency Management" | `pnpm-workspace.yaml`, `pnpm-lock.yaml` | enforced-by-code |
| Validators, "URL · Filters · Content · Tokens" | `validate:urls`, `validate:filters`, `validate:content` in `.github/workflows/ci.yml`; `validate:tokens` in `.husky/pre-commit`. Four examples, not the full list (`docs/ai/repo-map.md` §Validators) | enforced-by-code |
| apps/web, "React + Vite" | `apps/web/package.json` | enforced-by-code |
| apps/studio, "Sanity Studio" | `apps/studio/package.json`: `sanity build`. Its three Sanity Functions are workspaces inside it and are not drawn | enforced-by-code |
| apps/storybook, "Component Docs" | `apps/storybook/package.json` | enforced-by-code |
| apps/contentful-poc, "Next.js + Contentful Demo" | `next build` in its `package.json`; `src/lib/contentful.ts` imports `contentful` | enforced-by-code |
| packages/design-system, "Tokens + Components" | `packages/design-system/src/styles/tokens.css`, `src/components/` | enforced-by-code |
| packages/storybook-docs, "Story Page Helpers" | Its `package.json` description: "Shared Storybook documentation-page helpers" | enforced-by-code |
| packages/mcp-server, "Repo Lookups for Claude" | `.mcp.json` starts it; its tools read schema, tokens, components and rules from the repo | enforced-by-code |
| packages/eslint-config, "Boundary Enforcement" | `packages/eslint-config/boundary-rules.js`, run by `pnpm lint` | enforced-by-code |
| packages/tsconfig, "Shared TypeScript Config" | `base.json` and `react.json`, extended by web, storybook, design-system, storybook-docs and mcp-server | enforced-by-code |
| Arrow "builds and checks", Tooling to Apps | `turbo run lint` covers all four apps. `turbo run build` covers web, studio and contentful-poc; Storybook builds with `turbo run storybook:build`. The validators drawn check `apps/web` and its content only. Turborepo also builds the packages, which the arrow does not show | enforced-by-code |
| Arrow "all but Studio import", Apps to Packages | web, storybook and contentful-poc list `@sugartown/design-system`; `apps/studio/package.json` lists no `@sugartown` package | enforced-by-code |
| Arrow "reads content edited in", web to studio | `apps/web/src/lib/sanity.js` queries Sanity's hosted API for the dataset the Studio edits. It does not call the Studio, and `boundary-rules.js` blocks importing it | enforced-by-code |

**Corrected on 2026-12-28:** three missing workspaces added (`apps/contentful-poc`, `packages/storybook-docs`, `packages/mcp-server`). "Shared Types" is now "Shared TypeScript Config": the package holds settings, no types. "queries" is now "reads content edited in", because the site queries Sanity, not the Studio. The two thick arrows now say what they mean.
