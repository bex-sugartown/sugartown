/**
 * SiteGraphPage — SUG-81 Phase 3
 *
 * Site-wide cross-type knowledge graph at /knowledge-graph.
 * Heading, description, and SEO are driven by the `archivePage` Sanity doc
 * with slug "knowledge-graph". Graph, type filter, and card rail are appended
 * below the page header content.
 */
import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { PortableText } from '@portabletext/react'
import { allSiteItemsQuery, archivePageBySlugQuery } from '../lib/queries'
import { useSanityDoc, useSanityList } from '../lib/useSanityDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { generateJsonLd } from '../lib/jsonLd'
import { LIBRARY_CRUMB, LIBRARY_PATH, getArchivePath } from '../lib/routes'
import SeoHead from '../components/SeoHead'
import { useBodyScrollLock } from '../lib/useBodyScrollLock'
import { trapTab } from '../lib/trapTab'
import KnowledgeGraph from '../components/KnowledgeGraph/KnowledgeGraph'
import ContentCard from '../components/ContentCard'
import { fromContentItem } from '../lib/cardModel'
import FilterStrip from '../components/FilterStrip'
import portableTextComponents from '../lib/portableTextComponents'
import statsJson from '../generated/stats.json'
import { Accordion, Breadcrumb, Button, Field, IconButton, Input, PageHeader } from '../design-system'
import ViewToggle from '../components/ViewToggle'
import styles from './SiteGraphPage.module.css'
import pageStyles from './pages.module.css'

const FILTER_TYPES = [
  { key: 'all',       label: 'All' },
  {
    key: 'article',   label: 'Articles',
    dotToken: '--st-kg-node-article',
  },
  {
    key: 'caseStudy', label: 'Case Studies',
    dotToken: '--st-kg-node-case',
  },
  {
    key: 'node',      label: 'Nodes',
    dotToken: '--st-kg-node-node',
  },
]

/** @type {Record<string, string>} */
const COLOR_TOKENS = Object.fromEntries(
  FILTER_TYPES.flatMap(f => (f.dotToken ? [[f.key, f.dotToken]] : []))
)

const HUB_TYPE_LABELS = { project: 'Project', category: 'Category' }

/**
 * Grid and list targets for the view toggle. Both always name the layout, because the archive
 * otherwise picks it from sessionStorage and List could open in grid (#383). A selected category or
 * project hub is carried as the archive's own filter param (useFilterState FACET_IDS). Tags and
 * items carry nothing (ST-321 Non-Goals).
 */
function archiveViewHrefs(archiveHref, selectedNode) {
  const isHub = selectedNode?.type === 'category' || selectedNode?.type === 'project'
  const filter = isHub ? { [selectedNode.type]: selectedNode.id.slice(selectedNode.type.length + 1) } : {}
  const build = layout => `${archiveHref}?${new URLSearchParams({ ...filter, layout })}`
  return { gridHref: build('grid'), listHref: build('list') }
}

const FIND_GROUPS = [
  { id: 'project', label: 'Projects' },
  { id: 'category', label: 'Categories' },
  { id: 'article', label: 'Articles' },
  { id: 'caseStudy', label: 'Case Studies' },
  { id: 'node', label: 'Nodes' },
]

/**
 * The keyboard and screen reader route into the graph, whose dots are canvas pixels: every
 * project, category and item in view, by name (#612). Choosing one is the same as a click.
 */
function FindInGraph({ nodes, selectedId, onSelect, inputId }) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const items = FIND_GROUPS.flatMap(({ id, label }) => {
    const matches = nodes
      .filter((node) => (node.type === 'item' ? node.docType : node.type) === id)
      .filter((node) => node.label.toLowerCase().includes(needle))
      .sort((a, b) => a.label.localeCompare(b.label))
    if (matches.length === 0) return []
    return [{
      id,
      trigger: <>{label} <span className={styles.findCount}>{matches.length}</span></>,
      content: (
        <ul className={styles.findList}>
          {matches.map((node) => (
            <li key={node.id}>
              <Button
                variant="tertiary"
                size="sm"
                className={styles.findName}
                aria-pressed={node.id === selectedId}
                onClick={() => onSelect(node.id === selectedId ? null : node)}
              >
                {node.label}
              </Button>
            </li>
          ))}
        </ul>
      ),
    }]
  })

  return (
    <>
      <div className={styles.railHeader}>
        <span className={styles.railHeaderLabel}>Find in graph</span>
      </div>
      {/* Escape empties the filter first; only an empty one lets it close fullscreen */}
      <div
        className={styles.findPanel}
        onKeyDown={(e) => {
          if (e.key !== 'Escape' || !query) return
          e.preventDefault()
          e.stopPropagation()
          setQuery('')
        }}
      >
        <Field label="Filter by name" htmlFor={inputId}>
          <Input id={inputId} type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </Field>
        {/* Remounted when a filter starts or ends, so every group with a match opens */}
        <Accordion
          key={needle ? 'filtering' : 'browsing'}
          multi
          headingLevel={2}
          defaultOpen={needle ? FIND_GROUPS.map((group) => group.id) : ['project']}
          items={items}
        />
        {items.length === 0 && <p className={styles.railHint}>No names match.</p>}
      </div>
    </>
  )
}

function filterGraph(siteGraph, typeFilter) {
  if (!siteGraph?.nodes) return null

  if (typeFilter === 'all') {
    // Exclude tag nodes in "all" view — too many to be useful
    const nodes = siteGraph.nodes.filter(n => n.type !== 'tag')
    const nodeIds = new Set(nodes.map(n => n.id))
    const edges = (siteGraph.edges ?? []).filter(
      e => nodeIds.has(e.source) && nodeIds.has(e.target)
    )
    return { ...siteGraph, nodes, edges }
  }

  // Filtered view: keep matching items + hubs/tags reachable from them only
  const visibleItemIds = new Set(
    siteGraph.nodes
      .filter(n => n.type === 'item' && n.docType === typeFilter)
      .map(n => n.id)
  )

  // Projects, categories and tags stay only when an edge joins them to a visible item
  const keepIds = new Set(visibleItemIds)
  for (const e of siteGraph.edges ?? []) {
    if ((e.kind === 'membership' || e.kind === 'tag-membership') && visibleItemIds.has(e.source)) {
      keepIds.add(e.target)
    }
  }

  const nodes = siteGraph.nodes.filter(n => keepIds.has(n.id))
  const edges = (siteGraph.edges ?? []).filter(
    e => keepIds.has(e.source) && keepIds.has(e.target)
  )
  return { ...siteGraph, nodes, edges }
}

export default function SiteGraphPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [typeFilter, setTypeFilter]     = useState(() => {
    const p = searchParams.get('type') ?? 'all'
    return FILTER_TYPES.some(f => f.key === p) ? p : 'all'
  })
  const [selectedNode, setSelectedNode] = useState(/** @type {any} */ (null))
  const railRef                         = useRef(/** @type {any} */ (null))
  const fsRailRef                       = useRef(/** @type {HTMLDivElement | null} */ (null))
  const { data: allItems, loading }     = useSanityList(allSiteItemsQuery)
  const { data: archiveDoc }            = useSanityDoc(archivePageBySlugQuery, { slug: 'knowledge-graph' })
  const siteSettings                    = useSiteSettings()

  const seo = resolveSeo(archiveDoc ?? null, siteSettings)

  const allItemsById = useMemo(() => {
    return new Map(allItems.map(item => [item._id, item]))
  }, [allItems])

  const graphData = useMemo(
    () => filterGraph(statsJson?.siteGraph, typeFilter),
    [typeFilter]
  )

  // Count item nodes connected to the selected hub via membership edges
  const hubConnectedCount = useMemo(() => {
    if (!selectedNode || selectedNode.type === 'item') return 0
    return (statsJson?.siteGraph?.edges ?? []).filter(
      e => e.kind === 'membership' &&
           (e.source === selectedNode.id || e.target === selectedNode.id)
    ).length
  }, [selectedNode])

  const filterCount = useMemo(() => {
    if (!graphData) return null
    const itemCount = graphData.nodes.filter(n => n.type === 'item').length
    if (typeFilter === 'all') return `${itemCount} items visible`
    const label = FILTER_TYPES.find(f => f.key === typeFilter)?.label?.toLowerCase() ?? typeFilter
    return `${itemCount} ${label} visible`
  }, [graphData, typeFilter])

  const [isFullscreen, setIsFullscreen] = useState(false)

  const openerRef = useRef(/** @type {HTMLElement | null} */ (null))
  const closeRef = useRef(/** @type {HTMLButtonElement | null} */ (null))

  // Handed the button itself: Safari does not focus a clicked button
  const handleEmbiggen = useCallback((button) => {
    openerRef.current = button
    setIsFullscreen(true)
  }, [])
  const handleClose    = useCallback(() => setIsFullscreen(false), [])

  // Fullscreen is a modal: the page behind does not scroll, focus starts inside and returns on close (#611)
  useBodyScrollLock(isFullscreen)
  useEffect(() => {
    if (!isFullscreen) return
    closeRef.current?.focus()
    return () => openerRef.current?.focus()
  }, [isFullscreen])

  // Close on Escape key
  useEffect(() => {
    if (!isFullscreen) return
    const handler = e => { if (e.key === 'Escape') setIsFullscreen(false) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isFullscreen])

  const handleFilterChange = useCallback(key => {
    setTypeFilter(key)
    setSelectedNode(null)
    /** @type {Record<string, string>} */
    const params = key === 'all' ? {} : { type: key }
    setSearchParams(params, { replace: true })
  }, [setSearchParams])

  const handleNodeClick = useCallback(node => {
    setSelectedNode(node)
    if (node) {
      // Move focus to rail so keyboard users can read the selection
      requestAnimationFrame(() => {
        ;(fsRailRef.current ?? railRef.current)?.focus()
      })
    }
  }, [])

  const selectedItem = useMemo(() => {
    if (!selectedNode || selectedNode.type !== 'item') return null
    return allItemsById.get(selectedNode._id) ?? null
  }, [selectedNode, allItemsById])
  const railCard = selectedItem && fromContentItem(
    { ...selectedItem, excerpt: selectedItem.excerpt?.slice(0, 120) },
    { showHeroImage: false, suppressStatus: true },
  )

  // getArchivePath has no archive for 'all', which is the whole library
  const { gridHref, listHref } = archiveViewHrefs(getArchivePath(typeFilter) ?? LIBRARY_PATH, selectedNode)

  // Heading and kicker: prefer archivePage hero/description, fall back to defaults
  const heading    = archiveDoc?.hero?.heading || archiveDoc?.title || 'Knowledge Graph'
  const subheading = archiveDoc?.hero?.subheading || archiveDoc?.description

  return (
    <main className={pageStyles.archivePage}>
      <SeoHead seo={seo} jsonLd={generateJsonLd(null, siteSettings)} />

      <PageHeader
        breadcrumb={<Breadcrumb items={[LIBRARY_CRUMB]} />}
        title={heading}
        italic
        description={!Array.isArray(subheading)
          ? (subheading || 'A site-wide map of articles, case studies, and nodes, connected by project and category.')
          : undefined}
      />
      {subheading && Array.isArray(subheading) && (
        <div className={pageStyles.archiveDescription}>
          <PortableText value={subheading} components={portableTextComponents} />
        </div>
      )}

      <div className={styles.graphSection}>
      <div className={`${pageStyles.archiveToolbar} ${pageStyles.archiveToolbarSplit}`}>
        <div className={pageStyles.archiveToolbarLeft}>
          <ViewToggle value="graph" onChange={() => {}} gridHref={gridHref} listHref={listHref} />
          <span className={pageStyles.archiveToolbarDivider} aria-hidden="true" />
          <FilterStrip
            filters={FILTER_TYPES}
            activeKey={typeFilter}
            onChange={handleFilterChange}
            className={styles.filterStripInline}
          />
        </div>
        <span className={pageStyles.archiveToolbarKicker}>{filterCount}</span>
      </div>

      <div className={styles.body}>
        <div className={styles.graphPane}>
          <KnowledgeGraph
            graphData={graphData}
            colorTokens={COLOR_TOKENS}
            showLegend
            selectedId={selectedNode?.id ?? null}
            onNodeClick={handleNodeClick}
            onEmbiggen={handleEmbiggen}
            className={styles.kgNoBorder}
          />
        </div>

        <div className={styles.rail}>
          <div className={styles.railSelected} ref={railRef} role="region" aria-label="Selected" aria-live="polite" tabIndex={-1}>
          <div className={styles.railHeader}>
            <span className={styles.railHeaderLabel}>Selected</span>
          </div>

          <div className={styles.railBody}>
            {!selectedNode && (
              <div className={styles.railEmpty}>
                <p className={styles.railHint}>Click a dot, or choose a name below</p>
              </div>
            )}

            {selectedNode && selectedNode.type === 'item' && (
              <div className={styles.railCard}>
                {loading && <p className={styles.railHint}>Loading…</p>}
                {!loading && !selectedItem && (
                  <p className={styles.railHint}>Item not found in content.</p>
                )}
                {!loading && selectedItem && (
                  <ContentCard
                    card={railCard}
                    density="compact"
                  />
                )}
              </div>
            )}

            {selectedNode && selectedNode.type !== 'item' && (
              <div className={styles.railHub}>
                <p className={styles.railHubType}>
                  {HUB_TYPE_LABELS[selectedNode.type] ?? selectedNode.type}
                </p>
                <p className={styles.railHubLabel}>{selectedNode.label}</p>
                {hubConnectedCount > 0 && (
                  <p className={styles.railHubCount}>
                    {hubConnectedCount} connected {hubConnectedCount === 1 ? 'item' : 'items'}
                  </p>
                )}
                <Link to={selectedNode.href} className={styles.railHubLink}>
                  View {HUB_TYPE_LABELS[selectedNode.type]?.toLowerCase() ?? selectedNode.type} →
                </Link>
              </div>
            )}
          </div>
          </div>
          <FindInGraph
            nodes={graphData?.nodes ?? []}
            selectedId={selectedNode?.id}
            onSelect={handleNodeClick}
            inputId="graph-find"
          />
        </div>
      </div>
      </div>{/* /graphSection */}

      {isFullscreen && (
        <div className={styles.fullscreenOverlay} role="dialog" aria-label="Knowledge graph fullscreen" aria-modal="true" tabIndex={-1} onKeyDown={trapTab}>
          <div className={styles.fsHeader}>
            <FilterStrip
              filters={FILTER_TYPES}
              activeKey={typeFilter}
              onChange={handleFilterChange}
              count={filterCount}
              className={styles.fsFilterStrip}
            />
            <IconButton ref={closeRef} onClick={handleClose} aria-label="Exit fullscreen">
              <X size={16} aria-hidden="true" />
            </IconButton>
          </div>
          <div className={styles.fsBody}>
            <div className={styles.fsGraph}>
              <KnowledgeGraph
                graphData={graphData}
                colorTokens={COLOR_TOKENS}
                showLegend
                fillHeight
                selectedId={selectedNode?.id ?? null}
                onNodeClick={handleNodeClick}
              />
            </div>
            <div className={styles.fsRail}>
              <div className={styles.railSelected} ref={fsRailRef} role="region" aria-label="Selected" aria-live="polite" tabIndex={-1}>
              <div className={styles.railHeader}>
                <span className={styles.railHeaderLabel}>Selected</span>
              </div>
              <div className={styles.railBody}>
                {!selectedNode && (
                  <div className={styles.railEmpty}>
                    <p className={styles.railHint}>Click a dot, or choose a name below</p>
                  </div>
                )}
                {selectedNode && selectedNode.type === 'item' && (
                  <div className={styles.railCard}>
                    {loading && <p className={styles.railHint}>Loading…</p>}
                    {!loading && selectedItem && (
                      <ContentCard
                        card={railCard}
                        density="compact"
                      />
                    )}
                  </div>
                )}
                {selectedNode && selectedNode.type !== 'item' && (
                  <div className={styles.railHub}>
                    <p className={styles.railHubType}>{HUB_TYPE_LABELS[selectedNode.type] ?? selectedNode.type}</p>
                    <p className={styles.railHubLabel}>{selectedNode.label}</p>
                    {hubConnectedCount > 0 && (
                      <p className={styles.railHubCount}>
                        {hubConnectedCount} connected {hubConnectedCount === 1 ? 'item' : 'items'}
                      </p>
                    )}
                    <Link to={selectedNode.href} className={styles.railHubLink}>
                      View {HUB_TYPE_LABELS[selectedNode.type]?.toLowerCase() ?? selectedNode.type} →
                    </Link>
                  </div>
                )}
              </div>
              </div>
              <FindInGraph
                nodes={graphData?.nodes ?? []}
                selectedId={selectedNode?.id}
                onSelect={handleNodeClick}
                inputId="graph-find-fullscreen"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
