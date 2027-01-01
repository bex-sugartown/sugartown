/** Phone layout for Mermaid flowcharts (#623, #637). */

/** A diagram is never drawn smaller than this on a phone; past it, the box scrolls sideways. */
export const PHONE_MIN_SCALE = 0.75

const EDGE = /--|==|-\.|~~~/

/**
 * Stacks the boxes inside each left-to-right group. Mermaid ignores a group's direction once its
 * boxes link outside it, so invisible links chain them too. A group with a link between its own
 * boxes already has an order and gets no chain.
 */
export function stackGroups(code) {
  const lines = code.split('\n')
  /** @type {string[][]} */
  const groups = []
  /** @type {{ ids: string[], stack: boolean } | null} */
  let group = null
  for (const line of lines) {
    if (/^\s*subgraph\b/.test(line)) group = { ids: [], stack: false }
    else if (/^\s*end\s*$/.test(line)) {
      if (group?.stack) groups.push(group.ids)
      group = null
    } else if (group) {
      if (/^\s*direction\s+LR\b/.test(line)) group.stack = true
      const id = line.match(/^\s*(\w+)\s*[[({]/)?.[1]
      if (id && !EDGE.test(line)) group.ids.push(id)
    }
  }
  const linked = (ids) => lines.some((line) => EDGE.test(line) &&
    ids.filter((id) => new RegExp(`\\b${id}\\b`).test(line.replace(/"[^"]*"|\|[^|]*\|/g, ''))).length > 1)
  const chains = groups.filter((ids) => ids.length > 1 && !linked(ids)).map((ids) => `  ${ids.join(' ~~~ ')}`)
  return [code.replace(/^(\s*)direction\s+LR\b/gm, '$1direction TB'), ...chains].join('\n')
}
