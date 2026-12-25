/**
 * portableTextStatsVars.js — SUG-67 PortableText variable pre-processor
 *
 * Walks a PortableText block array and replaces {{namespace.path}} tokens
 * in text spans before the array is passed to <PortableText>.
 *
 * This is a pure data transform — it does not modify the serializer config.
 * Apply it at the call site, loading stats only when the blocks carry a token (#317):
 *   const stats = useStats(hasStatsTokens(blocks))
 *   <PortableText value={preprocessPortableText(blocks, stats)} />
 *
 * Only processes blocks of _type "block". Non-block types (images, custom
 * sections) are passed through untouched.
 */

import { interpolateStatsVars } from './stats'

const TOKEN = /\{\{[\w.]+\}\}/
const checked = new WeakMap()

/** True when a text span in any of the given PortableText values carries a {{token}}. */
export function hasStatsTokens(...values) {
  return values.some((v) => {
    if (!Array.isArray(v) || v.length === 0) return false
    if (!checked.has(v)) {
      checked.set(v, v.some((block) =>
        block?._type === 'block' && Array.isArray(block.children) &&
        block.children.some((span) => typeof span?.text === 'string' && TOKEN.test(span.text))))
    }
    return checked.get(v)
  })
}

/**
 * Preprocesses a PortableText block array, replacing all {{token}} references.
 *
 * @param {Array|null|undefined} blocks   PortableText value (array of block objects)
 * @param {object|null} data  Stats data from useStats(); null renders tokens as placeholders
 * @param {object} [opts]   Options forwarded to interpolateStatsVars
 * @returns {any} New block array with tokens replaced (original untouched), or `blocks` itself when there are none
 */
export function preprocessPortableText(blocks, data, opts) {
  if (!Array.isArray(blocks) || blocks.length === 0) return blocks

  // Skip the whole pass if no block contains a token (cached per array)
  if (!hasStatsTokens(blocks)) return blocks

  return blocks.map(block => {
    if (block._type !== 'block' || !Array.isArray(block.children)) return block
    const processedChildren = block.children.map(span => {
      if (typeof span.text !== 'string' || !span.text.includes('{{')) return span
      return { ...span, text: interpolateStatsVars(span.text, data, opts) }
    })
    return { ...block, children: processedChildren }
  })
}
