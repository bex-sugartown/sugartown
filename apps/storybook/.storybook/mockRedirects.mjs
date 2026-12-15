/**
 * The modules Storybook swaps for stand-ins, kept in one place (#367).
 *
 * Read by two files that must agree: .storybook/main.ts (the Vite plugin that serves the mocks)
 * and scripts/story-reach.mjs (the Chromatic skip gate's import trace). When the trace followed
 * a different list, it judged files Storybook never loads. Add a mock here, nowhere else.
 */
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const mocksDir = resolve(dirname(fileURLToPath(import.meta.url)), 'mocks')

// [path endings that are redirected, the stand-in in ./mocks]
const REDIRECTS = [
  [['/lib/sanity', '/lib/sanity.js'], 'sanity.js'],
  [['/lib/contentState', '/lib/contentState.js'], 'contentState.js'],
  [['/generated/stats.json'], 'stats.json'],
]

/**
 * The absolute path of the stand-in for an import, or null when it is not mocked.
 * Checks the import string as written ('../lib/sanity') and, given the importing file's folder,
 * the path it resolves to ('./sanity' from inside lib/).
 */
export function mockFor(source, importerDir) {
  const candidates = importerDir ? [source, resolve(importerDir, source)] : [source]
  for (const [endings, file] of REDIRECTS) {
    if (candidates.some((p) => endings.some((end) => p.endsWith(end)))) return resolve(mocksDir, file)
  }
  return null
}
