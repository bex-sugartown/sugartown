/**
 * ArchivePage — unified archive template driven by Sanity `archivePage` documents.
 *
 * Replaces the three hardcoded archive components (KnowledgeGraphArchivePage,
 * ArticlesArchivePage, CaseStudiesArchivePage). Each archive route now resolves
 * to a published archivePage doc in Sanity; if no doc is found (or it has been
 * unpublished) the route renders 404.
 *
 * Routes that use this component:
 *   /articles          → archivePage slug: articles        contentTypes: [article]
 *   /case-studies      → archivePage slug: case-studies    contentTypes: [caseStudy]
 *   /releases          → archivePage slug: releases        contentTypes: [releaseNote]
 *   /knowledge-graph   → archivePage slug: knowledge-graph contentTypes: [node]
 *
 * L1/L2 model:
 *   L1 = this archive page (driven by archivePage doc)
 *   L2 = individual content item (ArticlePage, CaseStudyPage, NodePage)
 *
 * Publish/unpublish suppression:
 *   Unpublishing an archivePage doc causes this component to render 404.
 *   No extra "hideFromNav" toggles needed — publish state IS the switch.
 *
 * Architecture notes:
 *   - archivePage.contentTypes is an array to support multi-type archives in future.
 *     For now we use contentTypes[0] as the primary type for listing queries.
 *   - The listing query map (ARCHIVE_QUERIES) is the single place to add new types.
 *   - Filter UI and pagination are driven by URL query params via useFilterState.
 *   - All items are fetched once; filtering and pagination are client-side.
 *
 * Stage 7: ARCHIVE_QUERIES upgraded with taxonomy projections (categories, tags,
 *   projects). ContentCard renders taxonomy chips for uniform classification display.
 *
 * Stage 8: URL-driven filter system added.
 *   - useFilterState() manages filter + page state in URL query params
 *   - applyFilters() applies AND/OR logic client-side across fetched items
 *   - buildFilterModel() derives available facets from live content
 *   - FilterBar renders taxonomy filter controls
 *   - Pagination renders page navigation
 *   - GROQ slice cap removed — all published items fetched for filtering accuracy
 */
import { useState, useCallback, useMemo } from 'react'
import Drawer from '../components/Drawer'
import { Link, useSearchParams } from 'react-router-dom'
import { useSanityDoc, useSanityList, useDraftIds } from '../lib/useSanityDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { generateJsonLd } from '../lib/jsonLd'
import SeoHead from '../components/SeoHead'
import ContentCard from '../components/ContentCard'
import ContentList from '../components/ContentList'
import { FilterBar, Button, Chip, SegmentedControl } from '../design-system'
import ViewToggle from '../components/ViewToggle'
import Pagination from '../components/Pagination'
import { archivePageBySlugQuery, facetsRawQuery } from '../lib/queries'
import { buildFilterModel } from '../lib/filterModel'
import { useFilterState } from '../lib/useFilterState'
import { useSortState } from '../lib/useSortState'
import { SORT_OPTIONS, dateFieldFor, getSortOption, sortItems } from '../lib/archiveSort'
import { applyFilters, paginateItems } from '../lib/applyFilters'
import DraftBadge from '../components/DraftBadge'
import { PortableText } from '@portabletext/react'
import portableTextComponents from '../lib/portableTextComponents'
import NotFoundPage from './NotFoundPage'
import { X, Check } from 'lucide-react'
import KnowledgeGraph from '../components/KnowledgeGraph/KnowledgeGraph'
import statsJson from '../generated/stats.json'
import { Breadcrumb, PageHeader } from '../design-system'
import styles from './pages.module.css'

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 12

// ─── Archive listing queries (one per content type) ───────────────────────────
//
// No GROQ slice cap — all published items are fetched so client-side filtering
// works across the full content set. Pagination controls the display slice.
//
// Stage 7: taxonomy fields (categories, tags, projects) added to all queries.
// Stage 8 fix: authors added to TAXONOMY_PROJECTION so applyFilters can match
// against item.authors[] — previously omitted, causing author filter to never match.
// Stage 3's minimal projections have been upgraded — taxonomy chips now renders
// classification chips on each archive card.

const TAXONOMY_PROJECTION = `
  "authors": authors[]->{_id, name, "slug": slug.current},
  "categories": categories[]->{_id, name, "slug": slug.current, colorHex},
  "tags": tags[]->{_id, name, "slug": slug.current},
  "projects": projects[]->{_id, name, "slug": slug.current, colorHex},
  "tools": tools[]->{_id, name, "slug": slug.current}
`

// Enum fields needed by applyFilters for client/status facets.
// Must be projected on every ARCHIVE_QUERY so applyFilters can match against them.
// (facetsRawQuery projects these for counts; ARCHIVE_QUERIES must project them for filtering.)
// Note: tools moved to TAXONOMY_PROJECTION — now a reference array, not a string enum.
const ENUM_PROJECTION = `
  client,
  status
`

const ARCHIVE_QUERIES = {
  article: `
    *[_type == "article" && defined(slug.current)] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      excerpt,
      publishedAt,
      _updatedAt,
      ${TAXONOMY_PROJECTION},
      ${ENUM_PROJECTION}
    }
  `,
  node: `
    *[_type == "node" && defined(slug.current)] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      excerpt,
      aiTool,
      conversationType,
      publishedAt,
      _updatedAt,
      ${TAXONOMY_PROJECTION},
      ${ENUM_PROJECTION}
    }
  `,
  releaseNote: `
    *[_type == "releaseNote" && defined(slug.current)] | order(releasedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      "excerpt": summary,
      version,
      // Noon UTC so a date-only value renders as the same day in every timezone.
      "publishedAt": releasedAt + "T12:00:00Z",
      _updatedAt,
      ${TAXONOMY_PROJECTION},
      ${ENUM_PROJECTION}
    }
  `,
  caseStudy: `
    *[_type == "caseStudy" && defined(slug.current)] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      excerpt,
      role,
      publishedAt,
      _updatedAt,
      ${TAXONOMY_PROJECTION},
      ${ENUM_PROJECTION}
    }
  `,
}

// Map archivePage contentType value → routes.js docType for getCanonicalPath
const CONTENT_TYPE_TO_DOC_TYPE = {
  article: 'article',
  node: 'node',
  caseStudy: 'caseStudy',
  releaseNote: 'releaseNote',
}

// ─── ArchiveListing — fetches, filters, paginates, and renders items ──────────

function ArchiveListing({ contentType, archiveDoc, archiveSlug }) {
  const contentTypes = archiveDoc?.contentTypes ?? []
  const isMultiType = contentTypes.length > 1

  const query = ARCHIVE_QUERIES[contentType]
  const docType = CONTENT_TYPE_TO_DOC_TYPE[contentType]

  // Single-type fetch (existing archives — articles, nodes, case-studies)
  const { data: singleItems, loading: singleLoading } = useSanityList(!isMultiType ? (query || null) : null)

  // Multi-type fetches (Library) — always called; null when not applicable.
  // Four unconditional hooks so React's hook call order never changes.
  const { data: articleItems, loading: articleLoading } = useSanityList(
    isMultiType && contentTypes.includes('article') ? ARCHIVE_QUERIES.article : null
  )
  const { data: nodeItems, loading: nodeLoading } = useSanityList(
    isMultiType && contentTypes.includes('node') ? ARCHIVE_QUERIES.node : null
  )
  const { data: caseStudyItems, loading: caseStudyLoading } = useSanityList(
    isMultiType && contentTypes.includes('caseStudy') ? ARCHIVE_QUERIES.caseStudy : null
  )
  const { data: releaseNoteItems, loading: releaseNoteLoading } = useSanityList(
    isMultiType && contentTypes.includes('releaseNote') ? ARCHIVE_QUERIES.releaseNote : null
  )

  // URL-driven sort (?sort=, ?order=); default is newest published first (ST-275)
  const { sort, setSort } = useSortState()

  // Merged items for multi-type, passthrough for single-type, then ordered by the sort state
  const allItems = useMemo(() => {
    const merged = isMultiType
      ? [
          ...(articleItems ?? []),
          ...(nodeItems ?? []),
          ...(caseStudyItems ?? []),
          ...(releaseNoteItems ?? []),
        ]
      : singleItems ?? []
    return sortItems(merged, sort)
  }, [isMultiType, singleItems, articleItems, nodeItems, caseStudyItems, releaseNoteItems, sort])

  const itemsLoading = isMultiType
    ? (articleLoading || nodeLoading || caseStudyLoading || releaseNoteLoading)
    : singleLoading

  // Draft detection — uses primary contentType (contentTypes[0]) for single; article for multi
  const draftIds = useDraftIds(contentType)

  // Fetch raw items for FilterModel (includes authors + relatedProjects for legacy merge)
  const { data: rawItems, loading: rawLoading } = useSanityList(
    contentTypes.length > 0 ? facetsRawQuery : null,
    contentTypes.length > 0 ? { contentTypes } : {}
  )

  // URL-driven filter + pagination state
  const {
    activeFilters,
    currentPage,
    hasActiveFilters,
    setFilter,
    clearAll,
    setPage,
  } = useFilterState()

  // Layout toggle: default from Sanity displayStyle, user can override.
  // Persists user choice in sessionStorage keyed to the archive slug.
  const defaultLayout = archiveDoc?.displayStyle === 'list' ? 'list' : 'grid'
  // ?layout=grid|list (set by the knowledge graph's view toggle) wins over the stored choice.
  const [layout, setLayout] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('layout')
    if (fromUrl === 'grid' || fromUrl === 'list') return fromUrl
    try {
      return sessionStorage.getItem(`archive-layout-${archiveSlug}`) || defaultLayout
    } catch {
      return defaultLayout
    }
  })

  const handleLayoutChange = (newLayout) => {
    setLayout(newLayout)
    try {
      sessionStorage.setItem(`archive-layout-${archiveSlug}`, newLayout)
    } catch {
      // sessionStorage not available
    }
    // The reader's own choice now outranks a ?layout= that arrived with the link (ST-321 review).
    // Skipped when absent: two same-tick URL updates overwrite each other (see leaveGraphView).
    if (new URLSearchParams(window.location.search).has('layout')) {
      setSearchParams(prev => {
        const next = new URLSearchParams(prev)
        next.delete('layout')
        return next
      }, { replace: true })
    }
  }

  // Graph ↔ grid view toggle — persisted in ?view=graph URL param
  const [searchParams, setSearchParams] = useSearchParams()
  const view = searchParams.get('view') === 'graph' ? 'graph' : 'grid'
  // Multi-type archives allow graph view regardless of type; single-type only for nodes
  const isGraphView = view === 'graph' && (isMultiType || contentType === 'node')

  // Node-only graph for single-type /nodes archive
  const nodeGraph = useMemo(() => {
    if (!statsJson?.siteGraph?.nodes) return null
    const nodes = statsJson.siteGraph.nodes.filter(
      n => n.type !== 'item' || n.docType === 'node'
    )
    const nodeIds = new Set(nodes.map(n => n.id))
    const edges = (statsJson.siteGraph.edges ?? []).filter(
      e => nodeIds.has(e.source) && nodeIds.has(e.target)
    )
    return { ...statsJson.siteGraph, nodes, edges }
  }, [])

  // Full siteGraph for multi-type archives (Library)
  const fullGraph = useMemo(() => statsJson?.siteGraph ?? null, [])

  // Selected graph node (full node object) for card rail
  const [selectedGraphNode, setSelectedGraphNode] = useState(null)
  const handleNodeClick = useCallback((node) => {
    setSelectedGraphNode(node ?? null)
  }, [])

  // Leaving graph view keeps a selected category or project hub as an active filter (ST-321).
  // One URL update, so the view change and the filter cannot overwrite each other.
  const leaveGraphView = () => {
    const hub = selectedGraphNode
    setSelectedGraphNode(null)
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      next.delete('view')
      if (hub?.type === 'category' || hub?.type === 'project') {
        next.set(hub.type, hub.id.slice(hub.type.length + 1))
        next.delete('page')
      }
      return next
    }, { replace: true })
  }

  // ── Mobile filter drawer ───────────────────────────────────────────────────
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const activeFilterCount = Object.values(activeFilters).reduce((s, a) => s + a.length, 0)
  const filterDrawerLabel = isMultiType
    ? 'Filter library'
    : { article: 'Filter articles', caseStudy: 'Filter case studies', releaseNote: 'Filter releases', node: 'Filter nodes' }[contentType] ?? 'Filters'

  if (!isMultiType && (!query || !docType)) {
    if (import.meta.env.DEV) {
      console.warn(`[ArchivePage] Unknown contentType: "${contentType}" — no listing query defined`)
    }
    return <p className={styles.archiveEmpty}>Archive type not yet supported.</p>
  }

  // #236: full-height placeholder keeps the footer below the fold until the items arrive
  if (itemsLoading || rawLoading) return <div className={styles.loadingPage}>Loading…</div>

  // Build FilterModel from archiveDoc config + raw content items
  const filterModel = buildFilterModel(archiveDoc, rawItems ?? [])

  // Apply active filters (client-side AND/OR logic)
  const filteredItems = applyFilters(allItems ?? [], activeFilters)

  // Paginate the filtered result
  const { pageItems, totalPages, totalItems } = paginateItems(
    filteredItems,
    currentPage,
    PAGE_SIZE
  )

  // #356: /releases is a static page (vspec ST-147 §1, decided 2026-10-11): no filter UI
  const hasFilterUI = contentType !== 'releaseNote' && filterModel.facets.some((f) => f.options.length > 0)
  const selectedItem = selectedGraphNode?.type === 'item'
    ? (allItems ?? []).find(i => i.slug === selectedGraphNode.id.replace(/^item:/, '')) ?? null
    : null

  const contentTypeLabel = isMultiType ? 'ITEMS' : contentType === 'article' ? 'ARTICLES' : contentType === 'caseStudy' ? 'CASE STUDIES' : contentType === 'releaseNote' ? 'RELEASES' : 'NODES'
  const graphCtaHref = isMultiType ? '/knowledge-graph' : `/knowledge-graph?type=${contentType}`

  return (
    <div className={styles.archiveSection}>
      <div className={styles.archiveToolbar}>
        {/* Release notes carry no taxonomy to connect, and the graph excludes them (stats/graph.js). */}
        <ViewToggle
          value={isGraphView ? 'graph' : layout}
          onChange={(next) => { if (isGraphView) leaveGraphView(); handleLayoutChange(next) }}
          showGraph={contentType !== 'releaseNote'}
          graphHref={graphCtaHref}
          graphLabel="View in knowledge graph"
        />
        <span className={styles.archiveToolbarKicker}>{totalItems} {contentTypeLabel}</span>
        {/* Sort is hidden in graph view, which has no ordered list. The empty span keeps the count centred. */}
        {isGraphView ? (
          <span />
        ) : (
          <div className={styles.archiveSort}>
            <span className={styles.archiveToolbarKicker}>Sort by</span>
            <SegmentedControl
              options={SORT_OPTIONS.map((o) => ({ value: o.key, label: o.label }))}
              value={sort.key}
              onChange={setSort}
              aria-label="Sort by"
              activeDirection={sort.dir}
            />
          </div>
        )}
      </div>

      {/* Mobile filter strip — hidden ≥768px via CSS */}
      {hasFilterUI && (
        <div className={styles.filterStrip}>
          <Chip
            isActive={filterDrawerOpen || activeFilterCount > 0}
            onClick={() => setFilterDrawerOpen(true)}
            aria-expanded={filterDrawerOpen}
            aria-label={`Open ${filterDrawerLabel}`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="8" y1="12" x2="20" y2="12" />
              <line x1="12" y1="18" x2="20" y2="18" />
            </svg>
            Filters
            {activeFilterCount > 0 && (
              <span className={styles.filterChipBadge} aria-label={`${activeFilterCount} active`}>
                {activeFilterCount}
              </span>
            )}
          </Chip>
        </div>
      )}

      {/* Filter drawer — mobile only; Drawer.jsx handles overlay, focus trap, Escape */}
      {hasFilterUI && (
        <Drawer
          label={filterDrawerLabel}
          open={filterDrawerOpen}
          onClose={() => setFilterDrawerOpen(false)}
        >
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <FilterBar
              filterModel={filterModel}
              activeFilters={activeFilters}
              onFilterChange={setFilter}
              onClearAll={clearAll}
            />
          </div>
          <div className={styles.filterDrawerFooter}>
            <Button variant="tertiary" size="sm" iconBefore={<X size={14} />} onClick={() => { clearAll(); setFilterDrawerOpen(false) }} style={{ flex: 1 }}>
              Clear all
            </Button>
            <Button variant="primary" size="sm" iconAfter={<Check size={14} />} onClick={() => setFilterDrawerOpen(false)} style={{ flex: 1 }}>
              Done
            </Button>
          </div>
        </Drawer>
      )}

      <div className={styles.archiveSectionContent}>
      {isGraphView ? (
        <div className={styles.graphViewLayout}>
          <div className={styles.graphPane}>
            {(isMultiType ? fullGraph : nodeGraph) && (
              <KnowledgeGraph
                graphData={isMultiType ? fullGraph : nodeGraph}
                onNodeClick={handleNodeClick}
              />
            )}
          </div>
          <div className={styles.graphCardRail}>
            {!selectedGraphNode && (
              <div className={styles.graphCardRailHint}>
                Select a node to preview
              </div>
            )}
            {selectedGraphNode?.type === 'item' && selectedItem && (
              <ContentCard
                item={selectedItem}
                docType={docType}
                density="compact"
                showHeroImage={false}
                showExcerpt={false}
              />
            )}
            {(selectedGraphNode?.type === 'project' || selectedGraphNode?.type === 'category') && (
              <div className={styles.graphHubCard}>
                <span className={styles.graphHubCardType}>{selectedGraphNode.type}</span>
                <p className={styles.graphHubCardTitle}>{selectedGraphNode.label}</p>
                <Link to={selectedGraphNode.href} className={styles.graphHubCardCta}>
                  View {selectedGraphNode.label} →
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={styles.archiveLayout}>
          {/* FilterBar — only render if facets have options */}
          {hasFilterUI && (
            <FilterBar
              filterModel={filterModel}
              activeFilters={activeFilters}
              onFilterChange={setFilter}
              onClearAll={clearAll}
            />
          )}

          <div className={styles.archiveContent}>
            {/* Empty state */}
            {pageItems.length === 0 ? (
              <div className={styles.archiveEmpty}>
                {hasActiveFilters ? (
                  <>
                    <p>No results for the selected filters.</p>
                    <button
                      type="button"
                      onClick={clearAll}
                      className={styles.clearFiltersLink}
                    >
                      Clear filters
                    </button>
                  </>
                ) : (
                  <p>Nothing published yet. Check back soon.</p>
                )}
              </div>
            ) : layout === 'list' ? (
              <ContentList
                items={pageItems}
                docType={isMultiType ? undefined : docType}
                dateField={dateFieldFor(sort.key)}
                columnHeads={{ tag: contentType === 'releaseNote' ? 'Version' : 'Category', title: 'Title', date: getSortOption(sort.key).columnHead }}
              />
            ) : (
              <div className={styles.archiveGrid} data-layout={layout}>
                {pageItems.map((item) => (
                  <ContentCard
                    key={item._id}
                    item={item}
                    docType={isMultiType ? CONTENT_TYPE_TO_DOC_TYPE[item._type] : docType}
                    variant="default"
                    showExcerpt={archiveDoc?.cardOptions?.showExcerpt ?? true}
                    showHeroImage={archiveDoc?.cardOptions?.showHeroImage ?? true}
                    imageOverride={archiveDoc?.cardOptions?.imageOverride ?? null}
                    categoryPosition={archiveDoc?.cardOptions?.categoryPosition}
                    draftIds={draftIds}
                    dateField={dateFieldFor(sort.key)}
                    dateLabel={getSortOption(sort.key).dateLabel}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            )}
          </div>
        </div>
      )}
      </div>{/* /archiveSectionContent */}
    </div>
  )
}

// ─── ArchivePage — main component ─────────────────────────────────────────────

export default function ArchivePage({ archiveSlug }) {
  const { data: archiveDoc, loading, notFound } = useSanityDoc(
    archivePageBySlugQuery,
    { slug: archiveSlug }
  )
  const siteSettings = useSiteSettings()

  const seo = resolveSeo(archiveDoc ?? null, siteSettings)

  // archivePage not found or unpublished → 404
  if (loading) return <div className={styles.loadingPage}>Loading…</div>
  if (notFound || !archiveDoc) return <NotFoundPage />

  const primaryType = archiveDoc.contentTypes?.[0]

  // Hero heading: prefer hero.heading override, fall back to doc title
  const heading = archiveDoc.hero?.heading || archiveDoc.title
  const subheading = archiveDoc.hero?.subheading || archiveDoc.description

  return (
    <main className={styles.archivePage}>
      <SeoHead seo={seo} jsonLd={generateJsonLd(null, siteSettings)} />

      <PageHeader
        breadcrumb={archiveSlug !== 'library' ? <Breadcrumb items={[{ label: 'Library', href: '/library' }]} /> : undefined}
        title={<>{heading}<DraftBadge docId={archiveDoc._id} /></>}
        italic
        description={!Array.isArray(subheading) ? (subheading || undefined) : undefined}
      />
      {subheading && Array.isArray(subheading) && (
        <div className={styles.archiveDescription}>
          <PortableText value={subheading} components={portableTextComponents} />
        </div>
      )}

      {primaryType ? (
        <ArchiveListing contentType={primaryType} archiveDoc={archiveDoc} archiveSlug={archiveSlug} />
      ) : (
        <p className={styles.archiveEmpty}>
          No content type configured for this archive.
        </p>
      )}

    </main>
  )
}
