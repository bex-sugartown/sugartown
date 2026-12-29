# SUG-71 — Shopify track: token-styled native theme, then a headless shop at shop.sugartown.io

**Issue:** [#45](https://github.com/bex-sugartown/sugartown/issues/45) (ST-45). Canonical Shopify epic since 2026-12-13.
**Merged in:** SUG-72 [#46](https://github.com/bex-sugartown/sugartown/issues/46) (storefront content sections), SUG-181 [#58](https://github.com/bex-sugartown/sugartown/issues/58) (Stage 3: `apps/shop` and DNS). Both closed as merged into this issue.
**Status:** Backlog
**Priority:** Low. A portfolio proof point (multi-CMS, multi-brand), not a site gap.
**Aligned:** 2026-12-13
**Merge strategy:** (a) Merge-as-you-go. Each stage merges when it ships.
**Visual:** yes. Each stage renders a new surface and needs its own Phase 0 vspec: `docs/drafts/ST-45/ST-45-shopify-stage-2.vspec.html` and `docs/drafts/ST-45/ST-45-shopify-stage-3.vspec.html`.
**Source of strategy:** `docs/briefs/platform-evolution-prd.md` §Area 3 (Approach A for Stage 2, Approach B for Stage 3; Hydrogen excluded).
**Prior versions:** in git at `0351410e`: `docs/backlog/SUG-71-shopify-mvp-integration.md` (the April `/shop`-inside-`apps/web` adapter plan), `SUG-72-shopify-platform-services-content-sections.md`, `SUG-181-shopify-stage-3-apps-shop-rename-dns-cutover.md`.

---

## Model & Mode

Stage 2: `/model sonnet`. Stage 3: Opus plan-first, because it renames an app, adds a data client and moves DNS.

## Background

Three docs described one programme, and the canonical doc was out of date. The SUG-71 doc (April) planned a `/shop` route inside `apps/web` with a commerce adapter. Its issue was rescoped in June to "Stage 2, standalone Shopify native theme using ST design tokens", following the platform-evolution PRD. The doc was never updated. SUG-72 (storefront collections, filtering, search, an editorial content seam) and SUG-181 (Stage 3) were blocked on it.

State checked 2026-12-13:

| Thing | Today |
|---|---|
| Contentful POC | `apps/contentful-poc` (Next.js), live at `poc.sugartown.io`; SUG-179 and SUG-188 shipped its Stage 1 |
| Shop theme tokens | `theme.shop.css` exists in both style copies (amber brand override on Pink Moon) |
| Shopify transform in the token build | Not present |
| `@shopify/*` packages | None in the repo |
| Shopify store | Unknown. Gate A of the April doc (Bex creates the store) is unconfirmed |
| Sanity project for Shopify content | `Sugartown Shopify` exists (status `dreaming`); POC content moves there at PROJ-007 close-out |

The `/shop` route inside `apps/web` is dropped: the PRD keeps `sugartown.io` as the Sanity site and puts commerce on its own surface.

## Objective

After Stage 2, a Shopify native theme is styled by Sugartown tokens generated from `tokens/source/tokens.json`. After Stage 3, `shop.sugartown.io` serves a Next.js app (`apps/shop`, renamed from `apps/contentful-poc`) that renders Shopify products with DS components, keeps a Shopify cart, hands checkout to Shopify, and still renders the Contentful editorial content.

## Scope

- [ ] **S1 Gate A.** Confirm the Shopify store exists and which plan it is on (Bex). — layer: account
- [ ] **S2 Token transform.** Add a Shopify output to the token build (`snippets/st-tokens.liquid` or a theme CSS file), from the same source as both `tokens.css` copies (PRD US-006). — layer: tokens
- [ ] **S3 Native theme.** A Dawn-based theme using the S2 output, with hero and carousel as Liquid sections styled by tokens. — layer: Shopify theme
- [ ] **S4 Storefront features** (from SUG-72). Collections, filtering and search: decide per item whether the Stage 2 theme's built-ins cover it or it waits for Stage 3. Record the decision here. — layer: theme/storefront
- [ ] **S5 Editorial seam** (from SUG-72). Decide how editorial content appears next to products: Contentful in `apps/shop` (Stage 3) is the PRD default. — layer: architecture
- [ ] **S6 Rename.** `apps/contentful-poc` to `apps/shop`: `package.json` name, Turbo config, every `--filter` reference, and `packages/eslint-config/boundary-rules.js`, which exempts the app as "slated to leave this repo". Give `apps/shop` a lint rule against Sanity imports there. — layer: monorepo
- [ ] **S7 Data client.** `@shopify/storefront-api-client` with `getProducts()` and `getProductByHandle()`. — layer: data
- [ ] **S8 Product routes.** `/products` and `/products/[handle]` with DS `Grid` and `Card`. — layer: Next.js
- [ ] **S9 Cart.** `cartCreate` and `cartLinesAdd` in a client `CartProvider`; Checkout redirects to Shopify. — layer: client state
- [ ] **S10 Domain.** `shop.sugartown.io` on the Vercel project; redirect or retire `poc.sugartown.io`. — layer: infrastructure
- [ ] **S11 Boundary check.** `grep -r sanity apps/shop/src/` returns nothing. — layer: integrity

## Phases

| Phase | Scope items | Ships | Gate | Done |
|---|---|---|---|---|
| 1 Stage 2 | S1, S2, S3, S4 | Token-styled native theme | S1 (Bex confirms the store); Phase 0 sign-off; Visual QA approved | [ ] |
| 2 Stage 3 | S5, S6, S7, S8, S9, S10, S11 | `apps/shop` at `shop.sugartown.io` | Phase 0 sign-off; DNS change (Bex); Visual QA approved | [ ] |

## Non-Goals

- A `/shop` route inside `apps/web` (the April plan).
- Hydrogen (excluded by the PRD).
- Product data in Sanity or Contentful. Shopify owns product data.
- The platform topology docs page: that is SUG-182 (#59), kept separate.

## Acceptance Criteria

- The token build emits the Shopify output, and a token change reaches it with no manual step.
- `shop.sugartown.io` renders products, adds to cart and reaches Shopify checkout.
- Contentful articles still render in `apps/shop`.
- S11 returns no matches.
- Visual QA approved for each stage.

## Open decisions

- S4: which storefront features Stage 2 covers.
- Whether Stage 2 ships on its own or only as the step before Stage 3.
