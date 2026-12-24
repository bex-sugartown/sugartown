import { z } from 'zod'
import { listRepoDir, readRepoFile, repoFileExists } from '../lib/file-reader.js'

// The three component layers CLAUDE.md §Atomic Reuse Gate says to search (#330 G5). v1 read the
// first only, so an app-only component came back not_found.
const LAYERS: { layer: ComponentLayer; dir: string[] }[] = [
  { layer: 'design-system', dir: ['packages', 'design-system', 'src', 'components'] },
  { layer: 'web-adapter', dir: ['apps', 'web', 'src', 'design-system', 'components'] },
  { layer: 'app', dir: ['apps', 'web', 'src', 'components'] },
]
const COMPONENT_FILE = /^([A-Z][A-Za-z0-9]*)\.(jsx|tsx)$/
const SKIP_DIRS = new Set(['__fixtures__', '__tests__', 'node_modules'])

type ComponentLayer = 'design-system' | 'web-adapter' | 'app'

export const getComponentInputSchema = {
  name: z.string().describe('Component name, e.g. "Button" or "SidebarNav" (case and hyphens ignored)'),
}

export interface ComponentMatch {
  layer: ComponentLayer
  name: string
  path: string
  storyCount: number
  hasStories: boolean
  hasCssModule: boolean
  /** Text of `<Name>.contract.md` beside the component, when it has one (#432). Absent when it has none. */
  contract?: string
}

export interface ComponentResult {
  status: 'found'
  name: string
  matches: ComponentMatch[]
}

export interface ComponentNotFoundResult {
  status: 'not_found'
  name: string
  suggestions: string[]
}

function normalise(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '')
}

/** Pure: the story files that belong to a component, and how many stories they export together.
 *  Name.stories.tsx and a split file such as Name.extra.stories.tsx both count toward Name. */
export function countStories(base: string, fileNames: string[], read: (file: string) => string) {
  const files = fileNames.filter((n) => n.startsWith(`${base}.`) && /\.stories\.(t|j)sx?$/.test(n))
  const count = files.reduce((sum, f) => sum + (read(f).match(/^export const \w+/gm) ?? []).length, 0)
  return { files, count }
}

/** Every component file in every layer, found by walking the folders, never by a list. */
export function listComponents(): ComponentMatch[] {
  const found: ComponentMatch[] = []
  const walk = (layer: ComponentLayer, dir: string[], depth: number) => {
    if (depth > 3 || !repoFileExists(...dir)) return
    const entries = listRepoDir(...dir)
    const names = new Set(entries.map((e) => e.name))
    for (const e of entries) {
      if (e.isDirectory) {
        if (!SKIP_DIRS.has(e.name)) walk(layer, [...dir, e.name], depth + 1)
        continue
      }
      const m = COMPONENT_FILE.exec(e.name)
      if (!m) continue
      const base = m[1]
      const { files: storyFiles, count: storyCount } = countStories(base, [...names], (f) => readRepoFile(...dir, f))
      found.push({
        layer,
        name: base,
        path: [...dir, e.name].join('/'),
        storyCount,
        hasStories: storyFiles.length > 0,
        hasCssModule: names.has(`${base}.module.css`),
        ...(names.has(`${base}.contract.md`) ? { contract: readRepoFile(...dir, `${base}.contract.md`) } : {}),
      })
    }
  }
  for (const { layer, dir } of LAYERS) walk(layer, dir, 0)
  return found
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
    }
  }
  return dp[a.length][b.length]
}

export function getComponent(
  name: string,
  components: ComponentMatch[] = listComponents()
): ComponentResult | ComponentNotFoundResult {
  const wanted = normalise(name)
  const matches = components.filter((c) => normalise(c.name) === wanted)
  if (matches.length > 0) return { status: 'found', name, matches }

  const unique = [...new Set(components.map((c) => c.name))]
  const suggestions = unique
    .map((c) => ({ c, score: levenshtein(wanted, normalise(c)) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 5)
    .map((s) => s.c)
  return { status: 'not_found', name, suggestions }
}
