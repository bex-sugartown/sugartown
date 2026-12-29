# Platform topology

**Sugartown runs two permanent sites from one monorepo: `sugartown.io` on Sanity and a commerce site on Contentful, with Shopify planned.** They share one design system and nothing else. This page says what each surface is, which system owns which content, where a CMS may be coupled to code, and why the sites sit on two hosts.

Status in this page was checked on 2026-12-29 against the code and the live domains. Decisions come from the documents named beside them. `docs/briefs/platform-evolution-prd.md` is the decision record; this page is the reference.

## Surface map

| Subdomain | What it is | App | Stack | Host | Status |
|---|---|---|---|---|---|
| `sugartown.io` | The main site: articles, case studies, knowledge graph nodes, glossary, releases | `apps/web` | React 19, Vite 7, Sanity | Netlify | Live, permanent |
| `pinkmoon.sugartown.io` | The design system reference | `apps/storybook` | Storybook 11, Vite | Netlify | Live, permanent |
| `poc.sugartown.io` | The Contentful site, a proof of concept until the shop replaces it | `apps/contentful-poc` | React 19, Next.js 16, Contentful | Vercel | Live, temporary name |
| `shop.sugartown.io` | The commerce site | `apps/shop`, which is `apps/contentful-poc` renamed | Next.js, Contentful, Shopify | Vercel | **Planned.** Neither the domain nor the app exists yet ([#45](https://github.com/bex-sugartown/sugartown/issues/45)) |

`poc` and `shop` are one site at two stages, not two sites. The plan is a rename of the app and a DNS change, not a new app (`platform-evolution-prd.md` §Area 3, Stage 3).

`apps/studio` is the editing tool for Sanity content. It has no public surface, so it is not in the table.

## `sugartown.io` is not being replaced

**The two sites are permanent parallel surfaces.** `sugartown.io` stays on Sanity, Vite and Netlify. The shop does not take over its content, and there is no migration from one to the other (`platform-evolution-prd.md` §Non-Goals). They exist side by side to show one design system working with two CMSs.

## Which system owns which content

**`apps/shop` does not query Sanity, and `apps/web` does not query Contentful or Shopify.** Each content type has one owner. The same type name can exist in both CMSs, as `article` and `tag` do. Those are separate content sets that never sync.

### Sanity, shown on `sugartown.io` only

| Content | Sanity types |
|---|---|
| Editorial | `article`, `caseStudy`, `node`, `series` |
| Reference | `glossaryTerm`, `releaseNote` |
| Taxonomy and entities | `category`, `tag`, `tool`, `project`, `person` |
| Pages | `page`, `homepage`, `archivePage` |
| Site furniture | `siteSettings`, `navigation`, `preheader`, `ctaButtonDoc`, `redirect` |

Four more types (`header`, `footer`, `hero`, `contentBlock`) are deprecated. `docs/briefs/data/ontology.json` is generated from the schemas and is the full list, with every reference between types.

### Contentful, shown on the commerce site only

| Content | Contentful types | Status |
|---|---|---|
| Articles about commerce, and shop documentation | `article`, `tag` | Live on `poc.sugartown.io` |
| Pages, including the homepage and legal pages | `page` | Live on `poc.sugartown.io` |
| Site name and navigation | `siteSettings` | Live on `poc.sugartown.io` |

Contentful holds commerce content only. General editorial content stays in Sanity.

### Shopify, planned

| Content | Rule |
|---|---|
| Product name, description, images | Read from Shopify |
| Price, stock, cart | Read from Shopify, and never copied into Contentful or Sanity |
| Checkout | Shopify's own hosted checkout; no checkout page is built |

### The monorepo

Design tokens belong to neither CMS. `tokens/source/tokens.json` is the source, and `pnpm tokens:build` generates both `tokens.css` copies.

## Where a CMS may touch code

**CMS access lives in one place per app: `apps/<name>/src/lib/`.** Components receive plain data and links, not CMS objects.

| App | CMS client | Rich text | Notes |
|---|---|---|---|
| `apps/web` | `src/lib/sanity.js`, the only file that imports `@sanity/client` | `src/lib/portableTextComponents.jsx` | Queries in `src/lib/queries.js` |
| `apps/contentful-poc` | `src/lib/contentful.ts` | `src/lib/contentfulRichText.tsx` | Queries in `src/lib/queries.ts`. Two files outside `src/lib/` also import Contentful packages: `SectionList.tsx` and the article page |

What stops the coupling from spreading:

| Rule | Enforced by |
|---|---|
| `packages/design-system` imports no Sanity package and nothing from `apps/studio` | ESLint, `packages/eslint-config/boundary-rules.js` (`cmsAgnostic`) |
| No package imports from an app | ESLint, `noAppImports` |
| `apps/web` does not import from `apps/studio` | ESLint, `noStudioImports` |
| `packages/design-system` imports no Contentful package | Convention. True today, with no lint rule |
| The commerce site does not query Sanity | Convention. True today, with no lint rule; #45 checks it when the app is renamed |

## How the design system is shared

**Both sites use `packages/design-system` through `workspace:*`**, so a component change reaches each site the next time it is built. Three conventions make that work.

1. **The app supplies the link component.** The design system does not import a router. Each app passes its own link through `LinkProvider`: React Router in `apps/web`, `next/link` in `apps/contentful-poc`.
2. **`"use client"` belongs to the app.** The package has no `"use client"` line, so a Next.js app marks its own file wherever it uses a component that needs the browser. `apps/contentful-poc` does this in six files. `packages/design-system/CONSUMING.md` has the pattern.
3. **A brand is one theme file.** `theme.<brand>.css` loads after `tokens.css` and overrides `--st-*` tokens. It adds no new names and changes no component. `theme.pink-moon.css` is the base for both sites, and `theme.shop.css` adds an amber brand colour for the commerce site.

## Why two hosts

**Each site is on the host that suits its framework, and this is the intended end state** (`platform-evolution-prd.md` §Area 4).

| Site | Host | Reason |
|---|---|---|
| `sugartown.io` | Netlify | A Vite single-page app with about 250 redirect rules in Netlify's own format, and a contact form that uses Netlify Forms. Moving would mean rebuilding both, with no change a visitor could see |
| `pinkmoon.sugartown.io` | Netlify | Static files; stable where it is |
| The commerce site | Vercel | Next.js, on the host built for it |

Consolidation is worth another look only if Netlify's build limits or prices change, Netlify Forms goes away, or `apps/web` moves to Next.js.

## Sources

| Topic | Document |
|---|---|
| Permanent parallel sites, data ownership, hosting | `docs/briefs/platform-evolution-prd.md` |
| Workspace layout, build order, lint boundaries | `docs/architecture/monorepo-overview.md`, `docs/briefs/PROJ-005-monorepo-prd.md` |
| Decisions made while building the Contentful site | `docs/briefs/SUG-127-architecture-decisions.md` |
| Host comparison | `docs/briefs/vendor-eval-vercel-vs-netlify.md` |
| The Shopify work | `docs/backlog/SUG-71-shopify-track.md`, #45 |
