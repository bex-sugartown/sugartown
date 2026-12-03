/**
 * Auto-mode search title (#306)
 *
 * One rule for the browser tab and search title, shared by resolveSeo (client) and the
 * prerender (bots), so both emit the same <title>:
 *   1. title + " | Sugartown Digital" when it fits in 60 characters
 *   2. otherwise the title alone, when it fits in 60
 *   3. otherwise the title cut on a word boundary to 59 characters, plus "…"
 * The suffix goes before any of the title does. Replaces the old 40-character mid-word cut.
 */
export const SEO_TITLE_SUFFIX = ' | Sugartown Digital'
export const SEO_TITLE_MAX = 60

export function buildSeoTitle(rawTitle) {
  const title = (rawTitle || '').trim().replace(/\s+/g, ' ')
  if (!title) return null
  if (title.length + SEO_TITLE_SUFFIX.length <= SEO_TITLE_MAX) return `${title}${SEO_TITLE_SUFFIX}`
  if (title.length <= SEO_TITLE_MAX) return title
  const cut = title.slice(0, SEO_TITLE_MAX - 1)
  const lastSpace = cut.lastIndexOf(' ')
  const head = lastSpace > 0 ? cut.slice(0, lastSpace) : cut
  return `${head.replace(/[\s,:;.\-–—(]+$/, '')}…`
}
