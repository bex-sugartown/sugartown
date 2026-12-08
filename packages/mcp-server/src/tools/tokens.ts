import { z } from 'zod'
import { readRepoFile, repoFileExists } from '../lib/file-reader.js'

// Values come from the token source, not the generated CSS (#330 G4). The generated copies are
// read only to report drift: between the two mirrors, and from the source when tokens:build
// has not been run.
const SOURCE_PATH = ['tokens', 'source', 'tokens.json']
const WEB_TOKENS_PATH = ['apps', 'web', 'src', 'design-system', 'styles', 'tokens.css']
const DS_TOKENS_PATH = ['packages', 'design-system', 'src', 'styles', 'tokens.css']
// tokens.css holds the dark-first defaults; every other theme overrides them here.
const THEME_PATHS = [
  ['apps', 'web', 'src', 'design-system', 'styles', 'theme.pink-moon.css'],
  ['apps', 'web', 'src', 'design-system', 'styles', 'theme.shop.css'],
]

export const getTokensInputSchema = {
  tier: z.enum(['primitive', 'semantic', 'component']).optional().describe('Filter to one token tier; omit for all tiers'),
  name: z.string().optional().describe('Filter to tokens whose name contains this substring'),
}

export type TokenTier = 'primitive' | 'semantic' | 'component'

export interface TokenEntry {
  name: string
  /** Default value (dark-first, from tokens.json), in CSS form: aliases as var(--st-*). */
  value: string
  type: string
  description?: string
  tier: TokenTier
  /** Overrides by theme name (e.g. light-pink-moon), from the theme stylesheets. */
  themes?: Record<string, string>
  source: string
}

export interface TokensResult {
  tokens: TokenEntry[]
  tierNote: string
  mirrorDrift?: { name: string; webValue: string; dsValue: string }[]
  buildDrift?: { missingFromCss: string[]; notInSource: string[] }
}

interface SourceToken {
  $value: string | number
  $type?: string
  $description?: string
}

// tokens.json carries no tier, so tier is a naming heuristic: literals are primitive, aliases
// named for a component surface are component, other aliases are semantic.
const COMPONENT_PREFIXES = [
  'card', 'button', 'chip', 'tag', 'pill', 'table', 'callout', 'code', 'hero', 'media',
  'metadata', 'stat-tile', 'tile', 'graph', 'kg', 'cwv', 'segmented', 'breadcrumb',
  'index-cell', 'citation', 'blockquote', 'glossary', 'icon-button', 'status', 'header',
  'footer', 'dl-ledger', 'label',
]
const TIER_NOTE = 'tier is inferred from the token name and whether its value is an alias; tokens.json has no tier field'

const VAR_DECLARATION = /--(st-[\w-]+)\s*:\s*([^;]+);/g
const THEME_BLOCK = /\[data-theme~?="([\w-]+)"\]\s*\{([^}]*)\}/g

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

export function parseDeclarations(css: string): Map<string, string> {
  const tokens = new Map<string, string>()
  for (const m of stripComments(css).matchAll(VAR_DECLARATION)) tokens.set(m[1], m[2].replace(/\s+/g, ' ').trim())
  return tokens
}

/** Theme name → token overrides, from `[data-theme~="name"] { ... }` blocks. */
export function parseThemes(css: string): Map<string, Map<string, string>> {
  const themes = new Map<string, Map<string, string>>()
  for (const m of stripComments(css).matchAll(THEME_BLOCK)) {
    const existing = themes.get(m[1]) ?? new Map<string, string>()
    for (const [k, v] of parseDeclarations(m[2])) existing.set(k, v)
    themes.set(m[1], existing)
  }
  return themes
}

/** `{st-color-pink}` → `var(--st-color-pink)`, matching the generated CSS. */
export function toCssValue(value: string | number): string {
  return String(value).replace(/\{(st-[\w-]+)\}/g, 'var(--$1)')
}

export function classifyTier(name: string, value: string): TokenTier {
  if (!/var\(--st-/.test(value)) return 'primitive'
  const body = name.replace(/^st-/, '')
  return COMPONENT_PREFIXES.some((p) => body === p || body.startsWith(`${p}-`)) ? 'component' : 'semantic'
}

export function readSource(): Record<string, SourceToken> {
  return JSON.parse(readRepoFile(...SOURCE_PATH)) as Record<string, SourceToken>
}

export function getTokens(
  input: { tier?: TokenTier; name?: string },
  source: Record<string, SourceToken> = readSource()
): TokensResult {
  const themes = new Map<string, Map<string, string>>()
  for (const path of THEME_PATHS) {
    if (!repoFileExists(...path)) continue
    for (const [theme, overrides] of parseThemes(readRepoFile(...path))) themes.set(theme, overrides)
  }

  let tokens: TokenEntry[] = Object.entries(source).map(([name, t]) => {
    const value = toCssValue(t.$value)
    const themed: Record<string, string> = {}
    for (const [theme, overrides] of themes) {
      const v = overrides.get(name)
      if (v !== undefined && v !== value) themed[theme] = v
    }
    return {
      name,
      value,
      type: t.$type ?? 'other',
      ...(t.$description ? { description: t.$description } : {}),
      tier: classifyTier(name, value),
      ...(Object.keys(themed).length > 0 ? { themes: themed } : {}),
      source: SOURCE_PATH.join('/'),
    }
  })

  if (input.tier) tokens = tokens.filter((t) => t.tier === input.tier)
  if (input.name) {
    const needle = input.name.toLowerCase()
    tokens = tokens.filter((t) => t.name.toLowerCase().includes(needle))
  }

  const result: TokensResult = { tokens, tierNote: TIER_NOTE }

  const web = parseDeclarations(readRepoFile(...WEB_TOKENS_PATH))
  const ds = parseDeclarations(readRepoFile(...DS_TOKENS_PATH))
  const mirrorDrift = [...web]
    .filter(([name, v]) => ds.get(name) !== v)
    .map(([name, webValue]) => ({ name, webValue, dsValue: ds.get(name) ?? '<missing>' }))
  if (mirrorDrift.length > 0) result.mirrorDrift = mirrorDrift

  const missingFromCss = Object.keys(source).filter((n) => !web.has(n))
  const notInSource = [...web.keys()].filter((n) => !(n in source))
  if (missingFromCss.length + notInSource.length > 0) result.buildDrift = { missingFromCss, notInSource }

  return result
}
