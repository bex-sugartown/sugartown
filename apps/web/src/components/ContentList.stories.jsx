import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import ContentList from './ContentList'
import { snapshotStory } from '@sugartown/storybook-docs'

/**
 * ## ContentList
 *
 * App adapter that maps content items to the DS List (register). Node rows show their status
 * with a coloured dot; release notes show their version; everything else shows its first
 * category. Hrefs come from getCanonicalPath.
 */
function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const NODES = [
  { _id: 'n1', _type: 'node', title: 'Tokens all the way down', slug: 'tokens', status: 'evergreen', publishedAt: '2026-04-14' },
  { _id: 'n2', _type: 'node', title: 'The site that built itself', slug: 'site', status: 'exploring', publishedAt: '2026-04-28' },
  { _id: 'n3', _type: 'node', title: 'Governance as a product', slug: 'governance', status: 'validated', publishedAt: '2026-05-02' },
  { _id: 'n4', _type: 'node', title: 'What the registry replaced', slug: 'registry', status: 'deprecated', publishedAt: '2026-03-01' },
]
const MIXED = [
  { _id: 'a1', _type: 'article', title: 'Badges, chips and tags', slug: 'badges-chips-tags', categories: [{ name: 'Design Systems' }], publishedAt: '2026-12-13' },
  { _id: 'r1', _type: 'releaseNote', title: 'Measured and dated stats', slug: 'v0-42-0', version: '0.42.0', publishedAt: '2026-12-06' },
  { _id: 'n5', _type: 'node', title: 'A node in a mixed archive', slug: 'mixed-node', status: 'operationalized', publishedAt: '2026-11-20' },
  { _id: 'a2', _type: 'article', title: 'An article with no category and a deliberately long title that has to wrap in the register', slug: 'long', publishedAt: '2026-10-01' },
]

const meta = {
  title: 'Patterns/ContentList',
  component: ContentList,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [withRouter],
}
export default meta

/** Nodes: status and dot in the gutter. */
export const Nodes = { args: { items: NODES, docType: 'node', title: 'Nodes', count: NODES.length } }

/** Mixed archive: category, version or status by each item's own type; one item has no category. */
export const Mixed = { args: { items: MIXED, title: 'Latest', count: MIXED.length, columnHeads: { tag: 'Type', title: 'Title', date: 'Published' } } }

/** Edge case: no items. */
export const Empty = { args: { items: [], title: 'Nothing yet', count: 0 } }

export const Snapshot = snapshotStory(meta, { Nodes, Mixed, Empty })
