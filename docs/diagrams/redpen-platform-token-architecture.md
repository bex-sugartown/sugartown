# Red-pen: token architecture diagram

**Diagram source:** `docs/diagrams/diagram-platform-token-architecture.mmd`, read at build time by `apps/web/src/pages/platform/DesignSystemPage.jsx` (`TOKEN_DIAGRAM`), so the page and the source cannot differ (#360).
**Published at:** `/platform/design-system`, §01 Token architecture.
**Checked against:** the repo on 2026-12-28 (#574). Token values read from `tokens/source/tokens.json`; uses found with `git grep "var(--st-…"`.
**Rendered check:** local preview of the page on 2026-12-28, light and dark themes.
**Roadmap items:** none drawn.

| Diagram element | Evidence (file / mechanism) | Class |
|---|---|---|
| "Base Tokens": `st-color-pink-500`, `st-color-midnight-800`, `st-space-4` | Keys in `tokens/source/tokens.json` holding raw values | enforced-by-code |
| "Semantic Tokens": `st-color-brand-primary`, `st-color-bg-surface`, `st-radius-card` | Keys in `tokens.json` | enforced-by-code |
| "Component Tokens": `st-card-bg`, `st-card-radius`, `st-citation-color` | Keys in `tokens.json` | enforced-by-code |
| "React Components": Card, Button, Chip, Callout, Citation | Folders in `packages/design-system/src/components/` | enforced-by-code |
| Arrow "map to intent" | `st-color-brand-primary` points to `st-color-pink`, which points to `st-color-pink-500`; `st-color-bg-surface` points to `st-color-midnight-800` | enforced-by-code |
| Arrow "scope to surface" | `st-card-bg` points to `st-color-bg-surface`; `st-card-radius` to `st-radius-card`; `st-citation-color` to `st-color-text-secondary` | enforced-by-code |
| Arrow "consumed by" | `Card.module.css` reads `--st-card-bg` and `--st-card-radius`; `Citation.module.css` reads `--st-citation-color`; `Chip`, `Button` and `Callout` stylesheets read `--st-chip-*`, `--st-button-*` and `--st-callout-*` | enforced-by-code |
| Three tiers, in this order | A naming convention. 230 of 629 tokens point to another token; the rest hold a raw value, `st-radius-card` among them. Nothing stops a component reading a base token | convention |

**Corrected on 2026-12-28:** "Pill" is now "Chip" (no Pill component exists, and nothing reads `st-pill-text`). Dotted names such as `color.pink.500` are now the real token names. The examples now show tokens that point to each other.
