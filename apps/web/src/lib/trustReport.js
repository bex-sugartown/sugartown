/** @type {React.ComponentType<{ section: any }> | null} */
let loaded = null

/** TrustReportSection is its own chunk, because it imports stats.json statically (#317). */
export async function loadTrustReport() {
  const module = await import('../components/TrustReportSection')
  loaded = module.default
  return module
}

/** The section if it has already loaded, else null. */
export const getLoadedTrustReport = () => loaded
