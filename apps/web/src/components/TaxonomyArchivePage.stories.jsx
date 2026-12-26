import React from 'react'
/**
 * Pages/TaxonomyArchivePage — taxonomy listing page template.
 *
 * Documents the layouts of TaxonomyArchivePage.jsx, one story per route:
 *   - /categories — rows with a colour dot and a count, under a lede
 *   - /tags       — A to Z filter over a three-column grid
 *   - /tools      — rows with a count
 *   - /people     — rows with an avatar, and no breadcrumb
 *   - /projects   — rows with a colour dot and a count
 */
import { MemoryRouter } from 'react-router-dom'
import { Breadcrumb, PageHeader, Avatar } from '../design-system'
import AlphaFilter from './AlphaFilter'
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
  { slug: 'ai-collaboration', name: 'AI Collaboration', colorHex: '#FF247D', count: 31 },
  { slug: 'content-architecture', name: 'Content Architecture', colorHex: '#2BD4AA', count: 14 },
  { slug: 'design-systems', name: 'Design Systems', colorHex: '#7C3AED', count: 22 },
  { slug: 'ways-of-working', name: 'Ways of Working', colorHex: '#D97706', count: 9 },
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
  { slug: 'claude-code', name: 'Claude Code', count: 22 },
  { slug: 'contentful', name: 'Contentful', count: 4 },
  { slug: 'figma', name: 'Figma', count: 18 },
  { slug: 'sanity', name: 'Sanity', count: 31 },
  { slug: 'storybook', name: 'Storybook', count: 9 },
  { slug: 'vite', name: 'Vite', count: 7 },
]

const mockPeople = [
  { slug: 'bex-walton', name: 'Bex Walton', sublabel: 'Design Engineer' },
  { slug: 'ada-lovelace', name: 'Ada Lovelace', sublabel: 'Mathematician' },
  { slug: 'grace-hopper', name: 'Grace Hopper', sublabel: 'Computer Scientist' },
]

const mockProjects = [
  { slug: 'sugartown-digital', name: 'Sugartown Digital', colorHex: '#FF247D', count: 45 },
  { slug: 'media-rebuild', name: 'Media Rebuild', colorHex: '#D4A853', count: 12 },
  { slug: 'knowledge-graph', name: 'Knowledge Graph', colorHex: '#4A90D9', count: 8 },
]

// ─── Shared shells — mirror TaxonomyArchivePage.jsx ───────────────────────────

/** @param {{ title: string, lede?: string, count: number, breadcrumb?: boolean, children: React.ReactNode }} props */
function TaxonomyShell({ title, lede, count, breadcrumb = true, children }) {
  return (
    <main className={styles.archivePage}>
      <PageHeader
        breadcrumb={breadcrumb ? <Breadcrumb items={[{ label: 'Library', href: '/library' }]} /> : undefined}
        title={title}
        count={count}
        description={lede}
        italic
      />
      {children}
    </main>
  )
}

/** @param {{ base: string, items: { slug: string, name: string, sublabel?: string, colorHex?: string, count?: number }[], avatars?: boolean }} props */
function Rows({ base, items, avatars = false }) {
  return (
    <ul className={styles.itemList}>
      {items.map((item) => (
        <li key={item.slug} className={styles.item}>
          <a href={`${base}/${item.slug}`} className={styles.itemLink}>
            {item.colorHex && <span className={styles.itemColorDot} style={{ backgroundColor: item.colorHex }} aria-hidden="true" />}
            {avatars && <Avatar name={item.name} size="lg" />}
            <span className={styles.itemText}>
              <span className={styles.itemLabel}>{item.name}</span>
              {item.sublabel && <span className={styles.itemSublabel}>{item.sublabel}</span>}
            </span>
            {item.count && <span className={styles.itemCount}>{item.count}</span>}
          </a>
        </li>
      ))}
    </ul>
  )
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
      <Rows base="/categories" items={mockCategories} />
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
      <Rows base="/tools" items={mockTools} />
    </TaxonomyShell>
  ),
}

// ─── People — /people ─────────────────────────────────────────────────────────

export const PeopleLayout = {
  name: 'People Layout (/people)',
  render: () => (
    <TaxonomyShell title="People" count={mockPeople.length} breadcrumb={false}>
      <Rows base="/people" items={mockPeople} avatars />
    </TaxonomyShell>
  ),
}

// ─── Projects — /projects ─────────────────────────────────────────────────────

export const ProjectsLayout = {
  name: 'Projects Layout (/projects)',
  render: () => (
    <TaxonomyShell title="Projects" count={mockProjects.length}>
      <Rows base="/projects" items={mockProjects} />
    </TaxonomyShell>
  ),
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { CategoriesLayout, TagsLayout, ToolsLayout, PeopleLayout, ProjectsLayout })
