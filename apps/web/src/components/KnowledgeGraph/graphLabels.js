/**
 * Label boxes and fitting for the knowledge graph (#611). Sizes are in graph units,
 * because labels are drawn inside the zoomed canvas and scale with it.
 */
export const HUB_FONT = { project: 11, category: 10 }
export const hubFont = (type) => `600 ${HUB_FONT[type]}px "IBM Plex Mono", monospace`

const overlaps = (a, b) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2

/** The box of the always-on label under a hub dot. */
export function labelBox(node, radius, width) {
  const top = node.y + radius + 4
  return { x1: node.x - width / 2, x2: node.x + width / 2, y1: top, y2: top + HUB_FONT[node.type] }
}

/**
 * Ids of the hubs whose label is drawn without hover or selection: every project,
 * then each category whose label does not cover one already drawn.
 */
export function visibleLabelIds(nodes, radii, measure) {
  const drawn = []
  const ids = new Set()
  for (const type of ['project', 'category']) {
    for (const node of nodes) {
      if (node.type !== type || node.x == null) continue
      const box = labelBox(node, radii[type], measure(node))
      if (type === 'category' && drawn.some((other) => overlaps(box, other))) continue
      drawn.push(box)
      ids.add(node.id)
    }
  }
  return ids
}

/**
 * Zoom and centre that put every dot and hub label inside the frame, clear of `insets`.
 * Returns null before the layout has positions.
 */
export function fitView(nodes, radii, measure, frame, insets) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity
  for (const node of nodes) {
    if (node.x == null) continue
    const r = radii[node.type] ?? radii.item
    const label = HUB_FONT[node.type] ? labelBox(node, r, measure(node)) : null
    x1 = Math.min(x1, node.x - r, label?.x1 ?? Infinity)
    x2 = Math.max(x2, node.x + r, label?.x2 ?? -Infinity)
    y1 = Math.min(y1, node.y - r)
    y2 = Math.max(y2, node.y + r, label?.y2 ?? -Infinity)
  }
  const width = frame.width - insets.left - insets.right
  const height = frame.height - insets.top - insets.bottom
  if (x1 === Infinity || width <= 0 || height <= 0) return null
  const zoom = Math.min(width / (x2 - x1), height / (y2 - y1))
  return {
    zoom,
    x: (x1 + x2) / 2 - (insets.left + width / 2 - frame.width / 2) / zoom,
    y: (y1 + y2) / 2 - (insets.top + height / 2 - frame.height / 2) / zoom,
  }
}
