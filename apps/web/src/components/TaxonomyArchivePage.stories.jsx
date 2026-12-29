import React from 'react'
/**
 * Pages/TaxonomyArchivePage — taxonomy listing page template.
 *
 * Documents the layouts of TaxonomyArchivePage.jsx, one story per route:
 *   - /categories: List rows with a colour dot
 *   - /projects: the same, with the project's ID where the others show a count
 *   - /tools: List rows with no mark
 *   - /people: List rows with a photo; shown only when two or more people are published
 *   - /tags: A to Z filter over a three-column grid
 */
import { MemoryRouter } from 'react-router-dom'
import { Breadcrumb, List, PageHeader } from '../design-system'
import AlphaFilter from './AlphaFilter'
import { taxonomyRows, taxonomyColumns } from '../lib/taxonomyRows'
import pageStyles from '../pages/pages.module.css'
import styles from '../pages/TaxonomyArchivePage.module.css'

import { snapshotStory } from '@sugartown/storybook-docs'
function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const meta = {
  title: 'Pages/TaxonomyArchivePage',
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withRouter],
};
export default meta;

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockCategories = [
  { _id: 'ai-collaboration', slug: 'ai-collaboration', name: 'AI Collaboration', colorHex: '#FF247D', count: 31, latest: '2026-11-19' },
  { _id: 'content-architecture', slug: 'content-architecture', name: 'Content Architecture', colorHex: '#2BD4AA', count: 14, latest: '2026-07-13' },
  { _id: 'design-systems', slug: 'design-systems', name: 'Design Systems', colorHex: '#7C3AED', count: 22, latest: '2026-06-13' },
  { _id: 'ways-of-working', slug: 'ways-of-working', name: 'Ways of Working', colorHex: '#D97706', count: 9, latest: '2026-11-01' },
]

const mockTags = [
  { slug: 'accessibility', name: 'accessibility', sublabel: 'Work that keeps pages usable by everyone', count: 9 },
  { slug: 'ai-workflows', name: 'ai workflows', count: 15 },
  { slug: 'cms', name: 'cms', count: 6 },
  { slug: 'composable', name: 'composable', count: 4 },
  { slug: 'css', name: 'css', count: 7 },
  { slug: 'design-tokens', name: 'design tokens', sublabel: 'Named values shared by design and code', count: 12 },
  { slug: 'governance', name: 'governance', count: 8 },
  { slug: 'typography', name: 'typography', count: 3 },
  { slug: 'workflow', name: 'workflow', count: 4 },
]

const mockTools = [
  { _id: 'claude-code', slug: 'claude-code', name: 'Claude Code', count: 22, latest: '2026-12-01' },
  { _id: 'contentful', slug: 'contentful', name: 'Contentful', count: 4, latest: '2026-07-13' },
  { _id: 'figma', slug: 'figma', name: 'Figma', count: 18, latest: '2026-06-13' },
  { _id: 'sanity', slug: 'sanity', name: 'Sanity', count: 31, latest: '2026-12-01' },
  { _id: 'storybook', slug: 'storybook', name: 'Storybook', count: 9, latest: '2026-05-21' },
  { _id: 'vite', slug: 'vite', name: 'Vite', count: 0, latest: null },
]

const mockPeople = [
  { _id: 'bex-walton', slug: 'bex-walton', name: 'Bex Walton', count: 80, latest: '2026-12-01' },
  { _id: 'ada-lovelace', slug: 'ada-lovelace', name: 'Ada Lovelace', count: 3, latest: '2026-11-14' },
  { _id: 'grace-hopper', slug: 'grace-hopper', name: 'Grace Hopper', count: 1, latest: '2026-06-13' },
]

const mockProjects = [
  { _id: 'sugartown-digital', projectId: 'PROJ-001', slug: 'sugartown-digital', name: 'Sugartown Digital', colorHex: '#FF247D', count: 45, latest: '2026-12-01' },
  { _id: 'media-rebuild', projectId: 'PROJ-004', slug: 'media-rebuild', name: 'Media Rebuild', colorHex: '#D4A853', count: 12, latest: '2026-05-28' },
  { _id: 'knowledge-graph', projectId: 'PROJ-003', slug: 'knowledge-graph', name: 'Knowledge Graph', colorHex: '#4A90D9', count: 8, latest: '2026-05-30' },
]

// ─── Shared shells — mirror TaxonomyArchivePage.jsx ───────────────────────────

/** @param {{ title: string, lede?: string, count: number, children: React.ReactNode }} props */
function TaxonomyShell({ title, lede, count, children }) {
  return (
    <main className={pageStyles.archivePage}>
      <PageHeader
        breadcrumb={<Breadcrumb items={[{ label: 'Library', href: '/library' }]} />}
        title={title}
        count={count}
        description={lede}
        italic
      />
      {children}
    </main>
  )
}

/** @param {{ docType: string, items: any[] }} props */
function Rows({ docType, items }) {
  return <List items={taxonomyRows(docType, items)} columnHeads={taxonomyColumns(docType)} />
}

// ─── Categories — /categories ─────────────────────────────────────────────────

export const CategoriesLayout = {
  name: 'Categories Layout (/categories)',
  render: () => (
    <TaxonomyShell
      title="Categories"
      count={mockCategories.length}
      lede="The top-level taxonomy. Each category gathers articles and knowledge nodes that share a working domain."
    >
      <Rows docType="category" items={mockCategories} />
    </TaxonomyShell>
  ),
}

// ─── Tags — /tags ─────────────────────────────────────────────────────────────

export const TagsLayout = {
  name: 'Tags Layout (/tags)',
  render: () => (
    <TaxonomyShell
      title="Tags"
      count={mockTags.length}
      lede="Free-form descriptors. Tags cross-cut categories: a piece can belong to one category and many tags."
    >
      <div className={styles.indexGroup}>
        <AlphaFilter
          activeLetters={new Set(mockTags.map((tag) => tag.name[0].toUpperCase()))}
          filterLetter={null}
          onSelect={() => {}}
        />
      </div>
      <div className={styles.indexGrid}>
        {[0, 3, 6].map((start) => (
          <ul key={start} className={styles.indexList}>
            {mockTags.slice(start, start + 3).map((tag) => (
              <li key={tag.slug}>
                <a href={`/tags/${tag.slug}`} className={styles.listItem}>
                  <span className={styles.listItemInner}>
                    <span className={styles.listItemLabel}>{tag.name}</span>
                    {tag.sublabel && <span className={styles.listItemSub}>{tag.sublabel}</span>}
                  </span>
                  <span className={styles.listItemCount}>{tag.count}</span>
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </TaxonomyShell>
  ),
}

// ─── Tools — /tools ───────────────────────────────────────────────────────────

export const ToolsLayout = {
  name: 'Tools Layout (/tools)',
  render: () => (
    <TaxonomyShell title="Tools & Platforms" count={mockTools.length}>
      <Rows docType="tool" items={mockTools} />
    </TaxonomyShell>
  ),
}

// ─── People — /people ─────────────────────────────────────────────────────────

export const PeopleLayout = {
  name: 'People Layout (/people)',
  render: () => (
    <TaxonomyShell title="People" count={mockPeople.length}>
      <Rows docType="person" items={mockPeople} />
    </TaxonomyShell>
  ),
}

// ─── Projects — /projects ─────────────────────────────────────────────────────

export const ProjectsLayout = {
  name: 'Projects Layout (/projects)',
  render: () => (
    <TaxonomyShell title="Projects" count={mockProjects.length}>
      <Rows docType="project" items={mockProjects} />
    </TaxonomyShell>
  ),
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { CategoriesLayout, TagsLayout, ToolsLayout, PeopleLayout, ProjectsLayout })
