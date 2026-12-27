import React from 'react'
/**
 * Pages/Series: the two series pages (#396).
 *   - /series        every series with a published part (SeriesArchivePage.jsx)
 *   - /series/:slug  one series and its parts (SeriesPage.jsx)
 */
import { MemoryRouter } from 'react-router-dom'
import { snapshotStory } from '@sugartown/storybook-docs'
import { Breadcrumb, List, PageHeader } from '../design-system'
import { SERIES_ROUTES } from '../lib/routes'
import { partRows, seriesRows, PART_COLUMNS, SERIES_COLUMNS, SERIES_LEDE } from '../lib/seriesRows'
import pageStyles from '../pages/pages.module.css'

function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const meta = {
  title: 'Pages/Series',
  parameters: { layout: 'fullscreen' },
  decorators: [withRouter],
}
export default meta

const LIBRARY = { label: 'Library', href: '/library' }

const mockSeries = [
  { _id: 's1', title: 'About', slug: 'about-series', partCount: 3, latest: '2026-05-30' },
  { _id: 's2', title: 'Career Engineering', slug: 'career-engineering', partCount: 2, latest: '2026-11-19' },
  { _id: 's3', title: 'A Series Still Waiting for Part Two', slug: 'waiting', partCount: 1, latest: '2026-06-13' },
]

const mockParts = [
  { _id: 'p1', _type: 'article', title: 'I Treated My Job Search Like a Data Pipeline', slug: 'one', partNumber: 1, publishedAt: '2026-05-20' },
  { _id: 'p2', _type: 'node', title: 'I Automated the Pipeline', slug: 'two', partNumber: 2, publishedAt: '2026-11-19' },
  { _id: 'p3', _type: 'caseStudy', title: 'What Opened the Doors', slug: 'three', partNumber: 3, publishedAt: '2026-12-01' },
]

/** /series: part count, title and the date of the newest part. */
export const Archive = {
  name: 'Archive (/series)',
  render: () => (
    <main className={pageStyles.archivePage}>
      <PageHeader breadcrumb={<Breadcrumb items={[LIBRARY]} />} title="Series" count={mockSeries.length} description={SERIES_LEDE} italic />
      <List items={seriesRows(mockSeries)} columnHeads={SERIES_COLUMNS} />
    </main>
  ),
}

/** /series/:slug: the parts in order, each with its type. */
export const Detail = {
  name: 'Series page (/series/:slug)',
  render: () => (
    <main className={pageStyles.entityDetailPage}>
      <PageHeader
        breadcrumb={<Breadcrumb items={[LIBRARY, { label: 'Series', href: SERIES_ROUTES.root }]} />}
        title="Career Engineering"
        description="A job search run through the product process: discovery, build, measure, iterate."
      />
      <List items={partRows(mockParts)} columnHeads={PART_COLUMNS} />
    </main>
  ),
}

export const Snapshot = snapshotStory(meta, { Archive, Detail })
