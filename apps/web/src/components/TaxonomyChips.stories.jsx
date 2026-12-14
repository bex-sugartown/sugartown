import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import TaxonomyChips from './TaxonomyChips'
import { snapshotStory } from '@sugartown/storybook-docs'

/**
 * ## TaxonomyChips
 *
 * Linked chips for a document's classification, in a fixed order: projects, categories, tags,
 * tools. Project and category chips take their `colorHex` accent. A chip with no slug renders
 * unlinked; duplicates (by `_id`) are dropped. Renders nothing when every array is empty.
 */
function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const PROJECTS = [{ _id: 'p1', name: 'Pink Moon', slug: 'pink-moon', colorHex: '#ff247d' }]
const CATEGORIES = [{ _id: 'c1', name: 'Design Systems', slug: 'design-systems', colorHex: '#2bd4aa' }]
const TAGS = [
  { _id: 't1', name: 'Tokens', slug: 'tokens' },
  { _id: 't2', name: 'Accessibility', slug: 'accessibility' },
]
const TOOLS = [
  { _id: 'x1', name: 'Storybook', slug: 'storybook' },
  { _id: 'x2', name: 'Sanity', slug: 'sanity' },
]

const meta = {
  title: 'Patterns/TaxonomyChips',
  component: TaxonomyChips,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [withRouter],
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md'] },
  },
}
export default meta

/** All four kinds, in render order. */
export const Default = { args: { projects: PROJECTS, categories: CATEGORIES, tags: TAGS, tools: TOOLS } }

/** Small size, as on cards. */
export const Small = { args: { ...Default.args, size: 'sm' } }

/** Edge cases: a chip with no slug renders unlinked, a duplicate `_id` is dropped, and a long name wraps. */
export const EdgeCases = {
  args: {
    categories: CATEGORIES,
    tags: [
      { _id: 't1', name: 'Tokens', slug: 'tokens' },
      { _id: 't1', name: 'Tokens (duplicate, dropped)', slug: 'tokens' },
      { _id: 't3', name: 'No slug, so no link' },
      { _id: 't4', name: 'A deliberately long tag name that has to wrap onto the next line', slug: 'long' },
    ],
  },
}

export const Snapshot = snapshotStory(meta, { Default, Small, EdgeCases })
