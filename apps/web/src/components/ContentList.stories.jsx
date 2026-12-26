import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import ContentList from './ContentList'
import { example, examples, snapshotStory } from '@sugartown/storybook-docs'

/**
 * ## ContentList
 *
 * App adapter that maps content items to the DS List (register). A list that mixes types
 * (no docType) shows each row's type. A list of one type shows status with a coloured dot for
 * nodes, version for release notes and first category for the rest. Hrefs come from getCanonicalPath.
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

const COLUMN_HEADS = { tag: 'Type', title: 'Title', date: 'Published' }

const meta = {
  title: 'Patterns/ContentList',
  component: ContentList,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [withRouter],
  argTypes: {
    items: examples({ 'Two nodes': NODES.slice(0, 2), 'Four nodes': NODES, 'Mixed types': MIXED, None: [] }, 'Content items: _id, _type, title, slug, and status, categories, version or publishedAt.'),
    docType: {
      control: 'select',
      options: [undefined, 'article', 'caseStudy', 'node', 'releaseNote', 'series', 'glossaryTerm'],
      description: 'Sanity _type for every row. Leave empty for a list that mixes types: each row then shows its type.',
    },
    title: { control: 'text' },
    count: { control: 'number' },
    dateField: { control: 'text', description: 'The item field the date column shows.' },
    columnHeads: examples({ None: undefined, 'Type, title and date': COLUMN_HEADS }, 'Optional header row: tag, title and date.'),
  },
}
export default meta

/** Default, one ContentList driven by the Controls: try the docType, the title, the count and the items. */
export const Default = { args: { items: example('Two nodes'), docType: 'node', title: 'Latest', count: 2 } }

/** Nodes: status and dot in the gutter. */
export const Nodes = { args: { items: example('Four nodes'), docType: 'node', title: 'Nodes', count: NODES.length } }

/** A list that mixes types: every row shows its own type. */
export const Mixed = { args: { items: example('Mixed types'), title: 'Latest', count: MIXED.length, columnHeads: example('Type, title and date') } }

/** Edge case: no items. */
export const Empty = { args: { items: example('None'), title: 'Nothing yet', count: 0 } }

export const Snapshot = snapshotStory(meta, { Default, Nodes, Mixed, Empty })
