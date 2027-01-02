/**
 * KnowledgeGraph — SUG-73 Phase 2
 *
 * Force-directed canvas viz fed by stats.graph (build-time, SUG-67 pipeline).
 * Lazy-loads react-force-graph-2d for SSR safety (package touches `window`).
 * Canvas colours resolve from --st-graph-* CSS tokens at runtime;
 * useThemeChange re-resolves them on theme switch.
 */
import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { Maximize2 } from 'lucide-react'
import { IconButton } from '@sugartown/design-system'
import { useThemeChange } from '../../lib/useThemeChange'
import { HUB_FONT, fitView, hubFont, visibleLabelIds } from './graphLabels'
import styles from './KnowledgeGraph.module.css'

// Node visual radii by type
const RADIUS = { project: 18, category: 12, tag: 8, item: 6 }
// Stable accessor: an inline arrow would be a changed prop, and a repaint, on every render
const NODE_CANVAS_MODE = () => 'replace'

// Steps the layout takes to settle. Each drawn step repaints the whole canvas, so on opening all but
// the last second's worth run before the first paint (#678). A later drag settles in full view.
const SETTLE_TICKS = 300
const OPENING_TICKS = 60

// Width of a hub label in graph units, measured off screen so the fit and the draw agree.
let measureContext
function measureLabel(node) {
  measureContext ??= document.createElement('canvas').getContext('2d')
  if (!measureContext) return 0
  measureContext.font = hubFont(node.type)
  return measureContext.measureText(node.label).width
}

// Resolve a CSS custom property chain to a computed rgb() colour.
// Uses a probe element so the browser resolves all var() references.
function resolveToken(token) {
  const probe = document.createElement('span')
  probe.style.cssText = `position:absolute;width:0;height:0;background-color:var(${token})`
  document.body.appendChild(probe)
  const value = getComputedStyle(probe).backgroundColor
  document.body.removeChild(probe)
  return value
}

// Returns 0–1 relative luminance of an rgb()/rgba() string.
function luminance(rgbStr) {
  const m = rgbStr.match(/\d+/g)
  if (!m) return 0
  const [r, g, b] = m.map(Number)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

function rRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

/** @param {{ graphData: any, onNodeClick?: (node: any) => void, colorTokens?: Record<string, string>, showLegend?: boolean,
 *   selectedId?: string | null, onEmbiggen?: (button: HTMLButtonElement | null) => void, className?: string, fillHeight?: boolean }} props */
export default function KnowledgeGraph({
  graphData,
  onNodeClick,
  colorTokens,  // { docType: '--st-kg-token-name' } — per-docType overrides for item nodes
  showLegend = true,
  selectedId,   // external selection control; if provided, drives ring instead of internal state
  onEmbiggen,  // callback to trigger fullscreen mode from parent
  className = '',
  fillHeight = false,  // when true, canvas height tracks container instead of fixed 520
}) {
  const [FG, setFG]             = useState(/** @type {any} */ (null))
  const [colors, setColors]     = useState(/** @type {Record<string, string> | null} */ (null))
  const [selected, setSelected] = useState(/** @type {any} */ (null))
  const [opened, setOpened]     = useState(false)
  const [dims, setDims]         = useState({ width: 800, height: 520 })
  const containerRef            = useRef(/** @type {any} */ (null))
  const hoveredRef              = useRef(/** @type {any} */ (null))
  const fgRef                   = useRef(/** @type {any} */ (null))
  const zoomRef                 = useRef(1)
  const embiggenRef             = useRef(/** @type {HTMLButtonElement | null} */ (null))
  const legendRef               = useRef(/** @type {HTMLDivElement | null} */ (null))

  // SSR-safe dynamic import — react-force-graph-2d accesses window at module level
  useEffect(() => {
    import('react-force-graph-2d')
      .then(m => setFG(() => m.default))
      .catch(err => console.error('[KnowledgeGraph] react-force-graph-2d import failed:', err))
  }, [])

  // Resolve --st-graph-* tokens + optional per-docType colorTokens to computed rgb() strings
  const readColors = useCallback(() => {
    const base = {
      project:    resolveToken('--st-graph-node-project'),
      category:   resolveToken('--st-graph-node-category'),
      tag:        resolveToken('--st-graph-node-tag'),
      item:       resolveToken('--st-graph-node-item'),
      membership: resolveToken('--st-graph-edge-membership'),
      lateral:    resolveToken('--st-graph-edge-lateral'),
      bg:         resolveToken('--st-graph-bg'),
      tagLabel:   resolveToken('--st-kg-legend-color'),
    }
    if (colorTokens) {
      for (const [docType, token] of Object.entries(colorTokens)) {
        base[docType] = resolveToken(token)
      }
    }
    setColors(base)
  }, [colorTokens])

  useEffect(() => {
    readColors()
  }, [readColors])
  useThemeChange(readColors)

  // Container dimensions for responsive canvas sizing
  useEffect(() => {
    if (!containerRef.current) return
    const obs = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect
      setDims({ width: Math.floor(width), height: fillHeight ? Math.floor(height) : 520 })
    })
    obs.observe(containerRef.current)
    return () => obs.disconnect()
  }, [fillHeight])

  // Transform stats.graph → react-force-graph-2d format.
  // Clones nodes (force sim mutates them) and enriches item nodes with
  // their connected project/category objects for the sidebar.
  const fgData = useMemo(() => {
    if (!graphData?.nodes) return { nodes: [], links: [] }
    const nodeMap = new Map(graphData.nodes.map(n => [n.id, { ...n }]))

    for (const e of graphData.edges ?? []) {
      if (e.kind !== 'membership') continue
      const src = nodeMap.get(e.source)
      const tgt = nodeMap.get(e.target)
      if (!src || !tgt || src.type !== 'item') continue
      if (tgt.type === 'project') {
        src._projects = [...(src._projects ?? []), tgt]
      } else if (tgt.type === 'category') {
        src._categories = [...(src._categories ?? []), tgt]
      }
    }

    return {
      nodes: [...nodeMap.values()],
      links: (graphData.edges ?? []).map(e => ({ ...e })),
    }
  }, [graphData])

  // ── Canvas rendering ────────────────────────────────────────────────────────

  const nodeCanvasObject = useCallback((node, ctx) => {
    if (!colors) return
    const r       = RADIUS[node.type] ?? RADIUS.item
    // Per-docType color for item nodes (site graph); fall back to type-level then item default
    const nodeC   = colors[node.docType] ?? colors[node.type] ?? colors.item
    const isHov   = hoveredRef.current === node
    const isSel   = node.id === (selectedId !== undefined ? selectedId : selected?.id)
    const isLight = luminance(colors.bg) > 0.5

    // Selection / hover rings
    if (isSel) {
      ctx.beginPath()
      ctx.arc(node.x, node.y, r + 5, 0, Math.PI * 2)
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.75)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    } else if (isHov) {
      ctx.beginPath()
      ctx.arc(node.x, node.y, r + 3, 0, Math.PI * 2)
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 1
      ctx.stroke()
    }

    // Node circle
    ctx.beginPath()
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2)
    ctx.fillStyle = nodeC
    ctx.fill()

    // White overlay for hover/selected brightness
    if (isHov || isSel) {
      ctx.beginPath()
      ctx.arc(node.x, node.y, r, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.18)'
      ctx.fill()
    }

    // Tag nodes: outline circle + italic #label below
    if (node.type === 'tag') {
      ctx.beginPath()
      ctx.arc(node.x, node.y, r, 0, Math.PI * 2)
      ctx.fillStyle = colors.bg
      ctx.fill()
      ctx.strokeStyle = nodeC
      ctx.lineWidth = 1
      ctx.stroke()
      if (isHov || isSel) {
        ctx.beginPath()
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.12)'
        ctx.fill()
      }
      if (isHov || isSel) {
        ctx.font = `italic 9px "IBM Plex Mono", monospace`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'
        ctx.fillStyle = colors.tagLabel
        ctx.fillText(`#${node.label}`, node.x, node.y + r + 3)
      }
      return
    }

    // Item label pill — hover/selection only
    if (node.type === 'item' && (isHov || isSel)) {
      const label = node.label.length > 34 ? node.label.slice(0, 34) + '…' : node.label
      const fs = 10
      ctx.font = `500 ${fs}px "IBM Plex Mono", monospace`
      const tw  = ctx.measureText(label).width
      const px  = 6
      const py  = 3
      const bx  = node.x - tw / 2 - px
      const by  = node.y + r + 6
      rRect(ctx, bx, by, tw + px * 2, fs + py * 2, 3)
      ctx.fillStyle = isLight ? 'rgba(255,255,255,0.92)' : 'rgba(10,15,26,0.9)'
      ctx.fill()
      // Neutral border + text — nodeC may be lime/bright, unreadable on white
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.25)'
      ctx.lineWidth = 0.5
      ctx.stroke()
      ctx.fillStyle = isLight ? 'rgba(10,15,26,0.85)' : 'rgba(242,242,243,0.9)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillText(label, node.x, by + py)
    }
  }, [colors, selected, selectedId])

  // Hub labels are drawn after every dot, so no dot covers one. A category label that would
  // cover another label waits for hover or selection (#611)
  const handleRenderFramePost = useCallback((ctx) => {
    if (!colors) return
    const shown = visibleLabelIds(fgData.nodes, RADIUS, measureLabel)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    for (const node of fgData.nodes) {
      const isActive = hoveredRef.current === node ||
        node.id === (selectedId !== undefined ? selectedId : selected?.id)
      if (!HUB_FONT[node.type] || !(isActive || shown.has(node.id))) continue
      ctx.font = hubFont(node.type)
      // Outlined in the panel colour, so a label stays legible over a dot of its own colour
      ctx.strokeStyle = colors.bg
      ctx.lineWidth = 3
      ctx.lineJoin = 'round'
      ctx.strokeText(node.label, node.x, node.y + RADIUS[node.type] + 4)
      ctx.fillStyle = colors[node.type]
      ctx.fillText(node.label, node.x, node.y + RADIUS[node.type] + 4)
    }
  }, [fgData, colors, selected, selectedId])

  // Larger pointer area for small item nodes
  const nodePointerAreaPaint = useCallback((node, color, ctx) => {
    const r = (RADIUS[node.type] ?? RADIUS.item) + 5
    ctx.beginPath()
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }, [])

  const linkColor    = useCallback(l => colors
    ? (l.kind === 'sharedTag' ? colors.lateral : colors.membership)
    : 'rgba(128,128,128,0.2)', [colors])
  const linkWidth    = useCallback(l => l.kind === 'sharedTag' ? 0.8 : 1, [])
  const linkLineDash = useCallback(l => l.kind === 'sharedTag' ? [4, 5] : [], [])

  // Callback ref: set D3 forces on FG mount for better spread
  const fgCallbackRef = useCallback((instance) => {
    if (!instance) return
    fgRef.current = instance
    // Test seam (tests/smoke/click-paths.spec.ts): the canvas draws nodes with no DOM of their own,
    // so a spec reads node positions from here to click a real node. No runtime code reads these.
    if (containerRef.current) containerRef.current.__forceGraph = instance
    instance.d3Force('charge').strength(-150)
    instance.d3Force('link').distance(50)
  }, [])

  // Fit dots and labels beside the legend; on a narrow frame, under it (#611)
  const handleEngineStop = useCallback(() => {
    setOpened(true)
    // Test seam, like __forceGraph: the dots are nearly still before this, but not yet fitted to the frame
    if (containerRef.current) containerRef.current.__graphFitted = true
    const legend = legendRef.current
    const beside = legend && legend.offsetWidth < dims.width * 0.35
    const insets = { top: 16, right: 56, bottom: 16, left: 16 }
    if (legend && beside) insets.left = legend.offsetLeft + legend.offsetWidth + 16
    if (legend && !beside) {
      // The zoom buttons are level with the legend, so the graph is clear of both (#673)
      insets.top = legend.offsetTop + legend.offsetHeight + 8
      insets.right = 16
    }
    const view = fitView(fgData.nodes, RADIUS, measureLabel, dims, insets)
    if (!view) return
    fgRef.current?.centerAt(view.x, view.y, 400)
    fgRef.current?.zoom(view.zoom, 400)
  }, [fgData, dims])

  const handleZoom = useCallback(({ k }) => { zoomRef.current = k }, [])

  const handleZoomIn  = useCallback(() => {
    fgRef.current?.zoom(zoomRef.current * 1.4, 300)
  }, [])
  const handleZoomOut = useCallback(() => {
    fgRef.current?.zoom(zoomRef.current / 1.4, 300)
  }, [])

  const handleNodeClick = useCallback(node => {
    // The parent callback runs here, not inside the state updater: an updater that sets the
    // parent's state raised "Cannot update a component while rendering a different component".
    // The parent's selection wins: a name chosen in its list never passed through here
    const currentId = selectedId !== undefined ? selectedId : selected?.id
    const next = currentId === node.id ? null : node
    setSelected(next)
    onNodeClick?.(next)
  }, [selected, selectedId, onNodeClick])

  const handleNodeHover = useCallback(node => {
    hoveredRef.current = node
    containerRef.current && (
      containerRef.current.style.cursor = node ? 'pointer' : 'default'
    )
  }, [])

  useEffect(() => {
    if (containerRef.current) containerRef.current.__graphData = fgData
  }, [fgData])

  const hasTags = fgData.nodes.some(n => n.type === 'tag')

  return (
    <div className={`${styles.wrap} ${fillHeight ? styles.wrapFill : ''} ${className}`}>
      <div className={`${styles.canvasWrap} ${fillHeight ? styles.canvasWrapFill : ''}`} ref={containerRef}>
        {(!FG || !colors) && (
          <div className={styles.loading}>Initialising graph…</div>
        )}
        {FG && colors && (
          <FG
            ref={fgCallbackRef}
            graphData={fgData}
            backgroundColor={colors.bg}
            width={dims.width}
            height={dims.height}
            nodeCanvasObject={nodeCanvasObject}
            nodeCanvasObjectMode={NODE_CANVAS_MODE}
            nodePointerAreaPaint={nodePointerAreaPaint}
            nodeLabel=""
            linkColor={linkColor}
            linkWidth={linkWidth}
            linkLineDash={linkLineDash}
            onNodeClick={handleNodeClick}
            onNodeHover={handleNodeHover}
            onEngineStop={handleEngineStop}
            onRenderFramePost={handleRenderFramePost}
            onZoom={handleZoom}
            warmupTicks={SETTLE_TICKS - OPENING_TICKS}
            cooldownTicks={opened ? SETTLE_TICKS : OPENING_TICKS}
            d3AlphaDecay={0.028}
            d3VelocityDecay={0.4}
            enableNodeDrag
          />
        )}
        <div className={styles.zoomControls} data-theme="dark-pink-moon">
          <IconButton onClick={handleZoomIn} aria-label="Zoom in">+</IconButton>
          <IconButton onClick={handleZoomOut} aria-label="Zoom out">−</IconButton>
          {onEmbiggen && (
            <IconButton ref={embiggenRef} onClick={() => onEmbiggen(embiggenRef.current)} aria-label="Fullscreen">
              <Maximize2 size={14} strokeWidth={1.5} aria-hidden="true" />
            </IconButton>
          )}
        </div>
        {showLegend && (
          <div className={styles.legend} ref={legendRef}>
            <span className={styles.legendItem}><span className={styles.dotProject} />Project hub</span>
            <span className={styles.legendItem}><span className={styles.dotCategory} />Category hub</span>
            <span className={styles.legendItem}><span className={styles.dotArticle} />Article</span>
            <span className={styles.legendItem}><span className={styles.dotCase} />Case Study</span>
            <span className={styles.legendItem}><span className={styles.dotNode} />Node</span>
            {hasTags && <span className={styles.legendItem}><span className={styles.dotTag} />Shared tags</span>}
          </div>
        )}
      </div>
    </div>
  )
}
