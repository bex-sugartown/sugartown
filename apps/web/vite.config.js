import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, mkdirSync, writeFileSync } from 'fs'
import { spawnSync } from 'child_process'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'

const __dirname = dirname(fileURLToPath(import.meta.url))

/**
 * parseAppVersion — reads the current version from package.json.
 * Mini-releases bump package.json without touching CHANGELOG, so reading
 * package.json ensures the footer always shows the actual deployed version.
 * Falls back to CHANGELOG heading, then '0.0.0'.
 */
function parseAppVersion() {
  try {
    const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8'))
    if (pkg.version) return pkg.version
  } catch {}
  try {
    const changelog = readFileSync(resolve(__dirname, '../../CHANGELOG.md'), 'utf-8')
    const match = changelog.match(/^## \[(\d+\.\d+\.\d+)\]/m)
    if (match) return match[1]
  } catch {}
  return '0.0.0'
}

/**
 * parseReleaseDate — reads the date of the last commit that touched package.json.
 * Using git log means this is stable across Netlify rebuilds triggered by content
 * changes — it only changes when we actually cut a release.
 * Falls back to today's date if git is unavailable.
 */
function parseReleaseDate() {
  try {
    const result = spawnSync(
      'git', ['log', '-1', '--format=%ci', '--', 'package.json'],
      { cwd: __dirname, encoding: 'utf-8' }
    )
    const date = result.stdout?.trim().slice(0, 10)
    if (date) return date
  } catch {}
  return new Date().toISOString().slice(0, 10)
}

/**
 * contentStateSafety — Vite plugin that prevents preview mode from shipping
 * to production builds. VITE_SANITY_PREVIEW=true is only allowed in dev.
 *
 * EPIC-0176 · Content State Governance
 */
function contentStateSafety() {
  return {
    name: 'sugartown:content-state-safety',
    config(_, { mode }) {
      if (mode === 'production' && process.env.VITE_SANITY_PREVIEW === 'true') {
        throw new Error(
          '\n\n🚫  BUILD BLOCKED: VITE_SANITY_PREVIEW=true is set in a production build.\n' +
            '    Preview mode must not ship to production — draft content would be visible.\n' +
            '    Remove VITE_SANITY_PREVIEW from your environment or .env file before building.\n' +
            '    See docs/content-state-policy.md for details.\n',
        )
      }
    },
  }
}

/**
 * statsPlugin — SUG-67
 *
 * Runs collect-stats.js on buildStart to generate src/generated/stats.json.
 * In dev mode, watches CHANGELOG.md and tokens.css for HMR re-generation.
 */
function statsPlugin() {
  const outputPath = resolve(__dirname, 'src/generated/stats.json')
  const watchTargets = [
    resolve(__dirname, '../../CHANGELOG.md'),
    resolve(__dirname, 'src/design-system/styles/tokens.css'),
    // docs/shipped removed — committed docs trigger commits, not stat changes,
    // and re-running stats mid-commit-sequence was causing stale cascade on
    // the roadmap collector (each re-run without its token degraded the data;
    // was linearRoadmap/LINEAR_API_KEY, now githubRoadmap/GH_PROJECTS_TOKEN, ST-117).
  ]

  function generate() {
    // Run as a child process — keeps Node-only collector code out of the
    // client bundle entirely; Vite never tries to resolve the dynamic
    // imports inside collect-stats.js.
    mkdirSync(resolve(__dirname, 'src/generated'), { recursive: true })
    const result = spawnSync('node', ['scripts/collect-stats.js'], {
      cwd: __dirname,
      stdio: 'inherit',
    })
    if (result.status !== 0) {
      console.error('[stats] collect-stats.js exited with status', result.status)
      // Write minimal fallback so stats.js import doesn't hard-fail the build
      const fallback = { generatedAt: new Date().toISOString(), _error: 'collector failed' }
      writeFileSync(outputPath, JSON.stringify(fallback, null, 2))
    }
  }

  return {
    name: 'sugartown:stats',
    // #235: the SSR build for build-home-snapshot.mjs bundles no stats; skip the second collection.
    // ST_SKIP_STATS (#314): stats.yml builds only to measure the bundle, then collects once.
    apply: (_config, { isSsrBuild }) => !isSsrBuild && !process.env.ST_SKIP_STATS,
    buildStart() {
      generate()
    },
    configureServer(server) {
      for (const t of watchTargets) server.watcher.add(t)
      server.watcher.on('change', (file) => {
        if (watchTargets.some(t => file.startsWith(t))) {
          generate()
          server.ws.send({ type: 'full-reload' })
        }
      })
    },
  }
}

/**
 * bundleReportPlugin — #314
 *
 * Writes .bundle-report.json (gitignored, outside dist/ so it is never deployed):
 * the entry chunk's file name and its modules by rendered size. Read by
 * scripts/check-bundle-budget.js, which gzips the chunk and names the largest
 * modules when the budget fails.
 */
function bundleReportPlugin() {
  return {
    name: 'sugartown:bundle-report',
    apply: (_config, { command, isSsrBuild }) => command === 'build' && !isSsrBuild,
    generateBundle(_options, bundle) {
      const entry = Object.values(bundle).find((c) => c.type === 'chunk' && c.isEntry)
      if (!entry) return
      const modules = Object.entries(entry.modules)
        .map(([id, m]) => ({
          id: id
            .replace(/^.*node_modules\/(\.pnpm\/[^/]+\/node_modules\/)?/, '')
            .replace(resolve(__dirname, '../..') + '/', ''),
          bytes: m.renderedLength,
        }))
        .sort((a, b) => b.bytes - a.bytes)
      writeFileSync(
        resolve(__dirname, '.bundle-report.json'),
        JSON.stringify({ entry: entry.fileName, modules }, null, 2),
      )
    },
  }
}

/**
 * assetCacheHeaders — #680
 *
 * Writes dist/_headers so browsers keep built files for a year: each name carries a hash of its
 * content. One rule per file, not /assets/*: Netlify also applies a wildcard rule to the 404 for a
 * missing file, and a browser would then remember "missing" for a year, rollback or not.
 */
function assetCacheHeaders() {
  return {
    name: 'sugartown:asset-cache-headers',
    apply: (_config, { command, isSsrBuild }) => command === 'build' && !isSsrBuild,
    generateBundle(_options, bundle) {
      const source = Object.keys(bundle)
        .filter((file) => file.startsWith('assets/'))
        .map((file) => `/${file}\n  Cache-Control: public, max-age=31536000, immutable\n`)
        .join('')
      this.emitFile({ type: 'asset', fileName: '_headers', source })
    },
  }
}

/**
 * reactRouterProductionBuild — bundle react-router's production build (#318).
 *
 * react-router's package exports name only dist/development, whatever the mode.
 * The production build differs by one flag (ENABLE_DEV_WARNINGS = false), which
 * lets the minifier drop the dev-only warning code. Build only; dev keeps the warnings.
 * Resolved through react-router-dom, the package the app imports, so a version bump
 * follows automatically.
 */
function reactRouterProductionBuild() {
  return {
    name: 'sugartown:react-router-production',
    apply: 'build',
    config() {
      const fromDom = createRequire(createRequire(import.meta.url).resolve('react-router-dom/package.json'))
      const dist = resolve(dirname(fromDom.resolve('react-router/package.json')), 'dist/production')
      return {
        resolve: {
          alias: [
            { find: /^react-router$/, replacement: resolve(dist, 'index.mjs') },
            { find: /^react-router\/dom$/, replacement: resolve(dist, 'dom-export.mjs') },
          ],
        },
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), contentStateSafety(), statsPlugin(), bundleReportPlugin(), assetCacheHeaders(), reactRouterProductionBuild()],
  define: {
    __APP_VERSION__: JSON.stringify(parseAppVersion()),
    __BUILD_DATE__: JSON.stringify(parseReleaseDate()),
    // Yes or no only: the key itself must never reach the browser (lib/askSite.js).
    'import.meta.env.SITE_ANSWERS_ON': JSON.stringify(Boolean(process.env.SITE_ANSWERS_KEY)),
  },
  // Required for SPA client-side routing: serve index.html for all 404 paths
  // so React Router can handle the route on the client side.
  server: {
    historyApiFallback: true,
  },
  preview: {
    // Same for `vite preview`
    historyApiFallback: true,
  },
})
