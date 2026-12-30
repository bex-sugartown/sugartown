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
import { useState, useMemo } from 'react'
import Drawer from '../components/Drawer'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useSanityDoc, useSanityList, useDraftIds } from '../lib/useSanityDoc'
import usePlatformHero from '../components/PlatformLayout/PlatformHero'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { generateJsonLd } from '../lib/jsonLd'
import { LIBRARY_CRUMB, PLATFORM_CRUMB, KNOWLEDGE_GRAPH_PATH } from '../lib/routes'
import SeoHead from '../components/SeoHead'
import ContentCard from '../components/ContentCard'
import { fromContentItem } from '../lib/cardModel'
import ContentList from '../components/ContentList'
import { FilterBar, Button, Chip, SegmentedControl } from '../design-system'
import ViewToggle from '../components/ViewToggle'
import Pagination from '../components/Pagination'
import { archivePageBySlugQuery, ARCHIVE_FACET_FIELDS, CARD_HERO_PROJECTION } from '../lib/queries'
import { buildFilterModel } from '../lib/filterModel'
import { useFilterState } from '../lib/useFilterState'
import { useSortState } from '../lib/useSortState'
import { SORT_OPTIONS, dateFieldFor, getSortOption, sortItems } from '../lib/archiveSort'
import { applyFilters, paginateItems } from '../lib/applyFilters'
import DraftBadge from '../components/DraftBadge'
import { PortableText } from '@portabletext/react'
import portableTextComponents from '../lib/portableTextComponents'
import NotFoundPage from './NotFoundPage'
import { X, Check, ListFilter } from 'lucide-react'
import { Breadcrumb, PageHeader } from '../design-system'
import styles from './pages.module.css'

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 12

// ─── Archive listing queries (one per content type) ───────────────────────────
//
// No GROQ slice cap — all published items are fetched so client-side filtering
// works across the full content set. Pagination controls the display slice.
//
// Every query spreads ARCHIVE_FACET_FIELDS, so the same items feed the cards and the filters.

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
      ${CARD_HERO_PROJECTION},
      ${ARCHIVE_FACET_FIELDS}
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
      ${CARD_HERO_PROJECTION},
      ${ARCHIVE_FACET_FIELDS}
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
      ${ARCHIVE_FACET_FIELDS}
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
      ${CARD_HERO_PROJECTION},
      ${ARCHIVE_FACET_FIELDS}
    }
  `,
}

// ─── ArchiveListing — fetches, filters, paginates, and renders items ──────────

function ArchiveListing({ contentType, archiveDoc, archiveSlug }) {
  const contentTypes = archiveDoc?.contentTypes ?? []
  const isMultiType = contentTypes.length > 1

  const query = ARCHIVE_QUERIES[contentType]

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
    // Skipped when absent: two same-tick URL updates overwrite each other.
    if (new URLSearchParams(window.location.search).has('layout')) {
      setSearchParams(prev => {
        const next = new URLSearchParams(prev)
        next.delete('layout')
        return next
      }, { replace: true })
    }
  }

  const [searchParams, setSearchParams] = useSearchParams()

  // ── Mobile filter drawer ───────────────────────────────────────────────────
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const activeFilterCount = Object.values(activeFilters).reduce((s, a) => s + a.length, 0)
  const filterDrawerLabel = isMultiType
    ? 'Filter library'
    : { article: 'Filter articles', caseStudy: 'Filter case studies', releaseNote: 'Filter releases', node: 'Filter nodes' }[contentType] ?? 'Filters'

  if (!isMultiType && !query) {
    if (import.meta.env.DEV) {
      console.warn(`[ArchivePage] Unknown contentType: "${contentType}" — no listing query defined`)
    }
    return <p className={styles.archiveEmpty}>Archive type not yet supported.</p>
  }

  // #236: full-height placeholder keeps the footer below the fold until the items arrive
  if (itemsLoading) return <div className={styles.loadingPage}>Loading…</div>

  // Build FilterModel from archiveDoc config + the unfiltered items
  const filterModel = buildFilterModel(archiveDoc, allItems)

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
  const contentTypeLabel = isMultiType ? 'ITEMS' : contentType === 'article' ? 'ARTICLES' : contentType === 'caseStudy' ? 'CASE STUDIES' : contentType === 'releaseNote' ? 'RELEASES' : 'NODES'
  const graphCtaHref = isMultiType ? KNOWLEDGE_GRAPH_PATH : `${KNOWLEDGE_GRAPH_PATH}?type=${contentType}`

  // The graph view inside an archive is retired (#590): an old ?view=graph link goes to the graph page.
  if (searchParams.get('view') === 'graph' && contentType !== 'releaseNote') return <Navigate to={graphCtaHref} replace />

  return (
    <div className={styles.archiveSection}>
      <div className={styles.archiveToolbar}>
        {/* Release notes carry no taxonomy to connect, and the graph excludes them (stats/graph.js). */}
        <ViewToggle
          value={layout}
          onChange={handleLayoutChange}
          showGraph={contentType !== 'releaseNote'}
          graphHref={graphCtaHref}
          graphLabel="View in knowledge graph"
        />
        <span className={styles.archiveToolbarKicker}>{totalItems} {contentTypeLabel}</span>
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
      </div>

      {/* Mobile filter strip — hidden ≥768px via CSS */}
      {hasFilterUI && (
        <div className={styles.filterStrip}>
          <Chip
            variant="tag"
            icon={<ListFilter />}
            isActive={filterDrawerOpen || activeFilterCount > 0}
            onClick={() => setFilterDrawerOpen(true)}
            aria-expanded={filterDrawerOpen}
            aria-label={`Open ${filterDrawerLabel}`}
          >
            Filters
            {activeFilterCount > 0 && (
              <span className={styles.filterChipBadge} aria-label={`${activeFilterCount} active`}>
                {activeFilterCount}
              </span>
            )}
          </Chip>
        </div>
      )}

      {/* Filter drawer — mobile only; Drawer handles overlay, focus trap, Escape */}
      {hasFilterUI && (
        <Drawer
          label={filterDrawerLabel}
          open={filterDrawerOpen}
          onClose={() => setFilterDrawerOpen(false)}
        >
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <FilterBar
              key={archiveSlug}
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
      <div className={styles.archiveLayout}>
        {/* FilterBar — only render if facets have options */}
        {hasFilterUI && (
          <FilterBar
            key={archiveSlug}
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
              docType={isMultiType ? undefined : contentType}
              dateField={dateFieldFor(sort.key)}
              columnHeads={{ tag: isMultiType ? 'Type' : contentType === 'releaseNote' ? 'Version' : 'Category', title: 'Title', date: getSortOption(sort.key).columnHead }}
            />
          ) : (
            <div className={styles.archiveGrid} data-layout={layout}>
              {pageItems.map((item) => (
                <ContentCard
                  key={item._id}
                  card={fromContentItem(item, {
                    docType: item._type,
                    showExcerpt: archiveDoc?.cardOptions?.showExcerpt ?? true,
                    showHeroImage: archiveDoc?.cardOptions?.showHeroImage ?? true,
                    imageOverride: archiveDoc?.cardOptions?.imageOverride,
                    draftIds,
                    dateField: dateFieldFor(sort.key),
                    dateLabel: getSortOption(sort.key).dateLabel,
                  })}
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
      </div>{/* /archiveSectionContent */}
    </div>
  )
}

// ─── PlatformArchive — an archive inside PlatformLayout (#613) ───────────────

function PlatformArchive({ archiveDoc, archiveSlug, seo }) {
  const siteSettings = useSiteSettings()
  return (
    <div>
      <SeoHead seo={seo} jsonLd={generateJsonLd(null, siteSettings)} />
      <div style={{ marginBottom: 'var(--st-space-4)' }}>
        <Breadcrumb items={[PLATFORM_CRUMB]} />
      </div>
      <ArchiveListing contentType="releaseNote" archiveDoc={archiveDoc} archiveSlug={archiveSlug} />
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

  // Only PlatformLayout takes this, so it does nothing on the other archives. Set while loading
  // too, so the band does not arrive late and push the page down (#613).
  usePlatformHero({
    title: archiveDoc?.hero?.heading || archiveDoc?.title || 'Release notes',
    subtitle: 'What shipped in each version of this site, newest first.',
  })

  if (loading) return <div className={styles.loadingPage}>Loading…</div>
  // archivePage not found or unpublished → 404
  if (notFound || !archiveDoc) return <NotFoundPage />

  const primaryType = archiveDoc.contentTypes?.[0]

  if (primaryType === 'releaseNote') {
    return <PlatformArchive archiveDoc={archiveDoc} archiveSlug={archiveSlug} seo={seo} />
  }

  // Hero heading: prefer hero.heading override, fall back to doc title
  const heading = archiveDoc.hero?.heading || archiveDoc.title
  const subheading = archiveDoc.hero?.subheading || archiveDoc.description

  return (
    <main className={styles.archivePage}>
      <SeoHead seo={seo} jsonLd={generateJsonLd(null, siteSettings)} />

      <PageHeader
        breadcrumb={archiveSlug !== 'library' ? <Breadcrumb items={[LIBRARY_CRUMB]} /> : undefined}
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
