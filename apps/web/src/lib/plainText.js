// plainText.js — Portable Text to plain text, one copy for the app and the build scripts (#335).
// No imports: scripts/prerender-content.mjs runs in plain Node.

/** Text of every block, spans joined as written, blocks joined with a space. '' for no blocks. */
export function toPlainText(blocks) {
  if (!Array.isArray(blocks)) return ''
  return blocks
    .filter((b) => b?._type === 'block')
    .map((b) => (b.children ?? []).map((c) => c.text ?? '').join(''))
    .filter(Boolean)
    .join(' ')
    .trim()
}

/** Cut to `max` characters at the last space, or hard when there is no space. */
export function truncateOnWord(text, max) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trim()
}

/** Anchor id for a heading. The rendered heading and the page contents list must agree on it. */
export function headingSlug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
