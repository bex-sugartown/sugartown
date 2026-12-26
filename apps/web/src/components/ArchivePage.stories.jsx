/**
 * Pages/ArchivePage — unified archive template (ArchivePage.jsx).
 *
 * Documents the archive states used by /articles, /case-studies, /nodes,
 * and the combined Library archive. Each story renders the real production
 * class structure — archiveSection bordered container, archiveToolbar with
 * layout toggles, archiveLayout flex row (FilterBar aside + archiveContent),
 * archiveGrid (auto-fill CSS grid), and Pagination.
 *
 * Production routes:
 *   /articles          → contentType: article
 *   /case-studies      → contentType: caseStudy
 *   /nodes             → contentType: node  (was /knowledge-graph)
 *   /releases          → contentType: releaseNote (list only, no filter panel, no graph link)
 *   /library           → contentType: multi (article + node + caseStudy)
 */
import { MemoryRouter } from 'react-router-dom'
import { FilterBar, Breadcrumb, PageHeader, SegmentedControl } from '../design-system'
import ContentCard from './ContentCard'
import { fromContentItem } from '../lib/cardModel'
import { SORT_OPTIONS } from '../lib/archiveSort'
import ViewToggle from './ViewToggle'
import ContentList from './ContentList'
import Pagination from './Pagination'
import { mockArticles, mockNodes, mockCaseStudies, mockReleaseNotes, allMockItems } from './__fixtures__/mockContentCards'
import { mockFilterModel, mockActiveFilters } from './__fixtures__/mockFilterModel'
import React from 'react'
import pageStyles from '../pages/pages.module.css'

import { snapshotStory } from '@sugartown/storybook-docs'
function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const meta = {
  title: 'Pages/ArchivePage',
  parameters: {
    layout: 'fullscreen',
  },
  globals: { viewport: { value: 'wide' } },
  decorators: [withRouter],
};
export default meta;

// ─── Shared archive shell — mirrors ArchivePage.jsx render structure ───────────
//
// Layout: archiveSection (border) → archiveToolbar → archiveSectionContent
//   → archiveLayout (flex row) → FilterBar aside + archiveContent (flex-grow)
//   → archiveGrid (auto-fill CSS grid, data-layout attr) + Pagination
//
// This is the production component tree — stories must reflect it, not <Grid>.

/** @param {{ title?: string, description?: string, kicker: string, breadcrumbs: any[], items: any[], docType?: string, layout?: string, hasFilterBar?: boolean, totalPages?: number, empty?: boolean }} props */
function ArchiveShell({
  title,
  description,
  kicker,
  breadcrumbs,
  items,
  docType,
  layout = 'grid',
  hasFilterBar = false,
  totalPages = 1,
  empty = false,
}) {
  return (
    <main className={pageStyles.archivePage}>
      <PageHeader
        breadcrumb={breadcrumbs?.length ? <Breadcrumb items={breadcrumbs} /> : undefined}
        title={title}
        description={description}
        italic
      />
      <div className={pageStyles.archiveSection}>
        <div className={pageStyles.archiveToolbar}>
          <ViewToggle value={layout} onChange={() => {}} showGraph={docType !== 'releaseNote'} graphHref="/knowledge-graph" graphLabel="View in knowledge graph" />
          <span className={pageStyles.archiveToolbarKicker}>{kicker}</span>
          <div className={pageStyles.archiveSort}>
            <span className={pageStyles.archiveToolbarKicker}>Sort by</span>
            <SegmentedControl
              options={SORT_OPTIONS.map((o) => ({ value: o.key, label: o.label }))}
              value="published"
              onChange={() => {}}
              aria-label="Sort by"
              activeDirection="desc"
            />
          </div>
        </div>

        <div className={pageStyles.archiveSectionContent}>
          <div className={pageStyles.archiveLayout}>
            {hasFilterBar && (
              <FilterBar
                filterModel={mockFilterModel}
                activeFilters={mockActiveFilters}
                onFilterChange={() => {}}
                onClearAll={() => {}}
              />
            )}
            <div className={pageStyles.archiveContent}>
              {empty ? (
                <p className={pageStyles.archiveEmpty}>No results found. Try adjusting your filters.</p>
              ) : layout === 'list' ? (
                <ContentList
                  items={items}
                  docType={docType}
                  columnHeads={{ tag: !docType ? 'Type' : docType === 'releaseNote' ? 'Version' : 'Category', title: 'Title', date: 'Published' }}
                />
              ) : (
                <div className={pageStyles.archiveGrid} data-layout={layout}>
                  {items.map((item) => (
                    <ContentCard
                      key={item._id}
                      card={fromContentItem(item, { docType: docType ?? item._type })}
                      variant="default"
                    />
                  ))}
                </div>
              )}
              {!empty && totalPages > 1 && (
                <Pagination currentPage={1} totalPages={totalPages} onPageChange={() => {}} />
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

// ─── Articles Archive — grid view ─────────────────────────────────────────────

export const ArticlesArchive = {
  name: 'Articles Archive (/articles) — grid',
  render: () => (
    <ArchiveShell
      title="Articles"
      description="Writing on AI collaboration, design, and building in public."
      kicker={`${mockArticles.length} ARTICLES`}
      breadcrumbs={[{ label: 'Library', href: '/library' }]}
      items={mockArticles}
      docType="article"
      layout="grid"
      hasFilterBar
      totalPages={3}
    />
  ),
}

// ─── Articles Archive — list view (FilterBar + list layout) ──────────────────

export const ArticlesArchiveList = {
  name: 'Articles Archive (/articles) — list',
  render: () => (
    <ArchiveShell
      title="Articles"
      description="Writing on AI collaboration, design, and building in public."
      kicker={`${mockArticles.length} ARTICLES`}
      breadcrumbs={[{ label: 'Library', href: '/library' }]}
      items={mockArticles}
      docType="article"
      layout="list"
      hasFilterBar
      totalPages={3}
    />
  ),
}

// ─── Nodes Archive (/nodes, was /knowledge-graph) ─────────────────────────────

export const NodesArchive = {
  name: 'Nodes Archive (/nodes)',
  render: () => (
    <ArchiveShell
      title="Agentic Caucus Nodes"
      description="Structured notes from working sessions with the Agentic Caucus."
      kicker={`${mockNodes.length} NODES`}
      breadcrumbs={[{ label: 'Library', href: '/library' }]}
      items={mockNodes}
      docType="node"
      layout="grid"
      hasFilterBar
      totalPages={1}
    />
  ),
}

// ─── Case Studies Archive ─────────────────────────────────────────────────────

export const CaseStudiesArchive = {
  name: 'Case Studies Archive (/case-studies)',
  render: () => (
    <ArchiveShell
      title="Case Studies"
      description="Work, process, and outcomes from client and personal projects."
      kicker={`${mockCaseStudies.length} CASE STUDIES`}
      breadcrumbs={[{ label: 'Library', href: '/library' }]}
      items={mockCaseStudies}
      docType="caseStudy"
      layout="grid"
      hasFilterBar
      totalPages={1}
    />
  ),
}

// ─── Releases Archive ─────────────────────────────────────────────────────────

export const ReleasesArchive = {
  name: 'Releases Archive (/releases)',
  render: () => (
    <ArchiveShell
      title="Release notes"
      kicker={`${mockReleaseNotes.length} RELEASES`}
      breadcrumbs={[{ label: 'Library', href: '/library' }]}
      items={mockReleaseNotes}
      docType="releaseNote"
      layout="list"
    />
  ),
}

// ─── Library Combined Archive (multi-type) ────────────────────────────────────

export const LibraryArchive = {
  name: 'Library Archive (multi-type)',
  render: () => (
    <ArchiveShell
      title="Library"
      description="All content across articles, knowledge nodes, and case studies in one view."
      kicker={`${allMockItems.length} ITEMS`}
      breadcrumbs={[]}
      items={allMockItems}
      layout="grid"
      hasFilterBar
      totalPages={2}
    />
  ),
}

// ─── Empty State ──────────────────────────────────────────────────────────────

export const EmptyState = {
  name: 'Empty State (no results)',
  render: () => (
    <ArchiveShell
      kicker="0 ARTICLES"
      breadcrumbs={[{ label: 'Library', href: '/library' }]}
      items={[]}
      docType="article"
      hasFilterBar
      empty
    />
  ),
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { ArticlesArchive, ArticlesArchiveList, NodesArchive, CaseStudiesArchive, ReleasesArchive, LibraryArchive, EmptyState })
