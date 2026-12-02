/** ST-204: load the resolved spec, the font and the WASM renderer once per process. */
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fontMetrics, initRenderer, woffToSfnt} from './stamp-core.js'
// Imported, not read from disk, so the Function packager always includes it.
import spec from './label-spec.resolved.json' with {type: 'json'}

const require = createRequire(import.meta.url)
export const FONT_PATH = require.resolve('@ibm/plex-mono/fonts/complete/woff/IBMPlexMono-Bold.woff')

let cached
export async function loadAssets() {
  if (cached) return cached
  const sfnt = woffToSfnt(readFileSync(FONT_PATH))
  await initRenderer(readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm')))
  cached = {spec, sfnt, metrics: fontMetrics(sfnt)}
  return cached
}
