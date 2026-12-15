#!/usr/bin/env node
/**
 * story-reach.mjs — which changed files can a Storybook story render? (#353 scope 7)
 *
 * chromatic.sh's skip gate asks this before it spends a Storybook build and a Chromatic build.
 * It traces every story file's imports with esbuild (a bundle that is never written; only its
 * metafile is read), then reads changed paths on stdin and prints the ones that are still visual:
 *
 *   - a script file (.js .jsx .ts .tsx .mjs .cjs) is visual only if some story reaches it;
 *   - every other file (CSS, JSON, images, config, lockfiles) stays visual, as does any file
 *     the trace could not account for. The gate fails toward running VRT, never toward skipping;
 *   - Storybook's own config (apps/storybook/.storybook/) and any *.config.* file stay visual:
 *     no story imports them, but they change how every story renders.
 *
 * `@sugartown/design-system` is traced to its source (packages/design-system/src), not dist, so a
 * source change is reachable from web stories as well as from the DS package's own stories.
 *
 * Usage: printf '%s\n' "$CHANGED" | node apps/storybook/scripts/story-reach.mjs
 * Exit 0 with the visual paths on stdout (empty when none). Exit 2 if the trace itself fails;
 * the caller then treats every changed file as visual.
 */
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { resolve, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repoRoot = resolve(appDir, '../..')
const require = createRequire(import.meta.url)
const esbuild = createRequire(require.resolve('vite'))('esbuild')

const SCRIPT = /\.(m|c)?(j|t)sx?$/

// The same three redirects .storybook/main.ts makes (storybook-mock-sanity), so the trace follows
// the modules Storybook actually loads. Keep the two lists in step.
const mocks = resolve(appDir, '.storybook/mocks')
const MOCKS = [
  [/\/lib\/sanity(\.js)?$/, 'sanity.js'],
  [/\/lib\/contentState(\.js)?$/, 'contentState.js'],
  [/\/generated\/stats\.json$/, 'stats.json'],
]
const storybookMocks = {
  name: 'storybook-mocks',
  setup(build) {
    // Matches bare and relative forms, as main.ts does: './sanity' from inside lib/ resolves to
    // lib/sanity too (#367). A path that resolves anywhere else falls through.
    build.onResolve({ filter: /(^|\/)(sanity|contentState)(\.js)?$|stats\.json$/ }, (args) => {
      const abs = args.path.startsWith('.') ? resolve(args.resolveDir, args.path) : args.path
      const hit = MOCKS.find(([re]) => re.test(abs))
      return hit ? { path: resolve(mocks, hit[1]) } : undefined
    })
  },
}

const changed = readFileSync(0, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)

const stories = execFileSync('git', ['ls-files', '*.stories.js', '*.stories.jsx', '*.stories.ts', '*.stories.tsx'], {
  cwd: repoRoot, encoding: 'utf8',
}).split('\n').filter(Boolean)

let inputs
try {
  const result = await esbuild.build({
    absWorkingDir: repoRoot,
    entryPoints: stories,
    bundle: true,
    write: false,
    metafile: true,
    outdir: 'out',
    format: 'esm',
    platform: 'browser',
    logLevel: 'silent',
    jsx: 'automatic',
    // Anything outside the repo's own source is not ours to snapshot; mark it external so the
    // trace stays inside the workspace. Workspace packages resolve to their source below.
    packages: 'external',
    alias: {
      '@sugartown/design-system': resolve(repoRoot, 'packages/design-system/src'),
      '@sugartown/storybook-docs': resolve(repoRoot, 'packages/storybook-docs/src'),
    },
    loader: {
      '.css': 'empty', '.module.css': 'empty', '.svg': 'empty', '.png': 'empty', '.jpg': 'empty', '.jpeg': 'empty',
      '.webp': 'empty', '.gif': 'empty', '.woff2': 'empty', '.woff': 'empty', '.md': 'empty', '.mdx': 'empty',
    },
    define: { __BUILD_DATE__: '""', __APP_VERSION__: '""' },
    plugins: [storybookMocks],
  })
  inputs = new Set(Object.keys(result.metafile.inputs).map((p) => relative(repoRoot, resolve(repoRoot, p))))
} catch (err) {
  console.error(`[story-reach] trace failed: ${err.message.split('\n').slice(0, 8).join(' | ')}`)
  process.exit(2)
}

const ALWAYS = (file) => file.startsWith('apps/storybook/.storybook/') || /(^|\/)[^/]+\.config\.[^/]+$/.test(file)
const visual = changed.filter((file) => !SCRIPT.test(file) || ALWAYS(file) || inputs.has(file))
if (visual.length) process.stdout.write(visual.join('\n') + '\n')
