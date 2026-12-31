import React from 'react'
/**
 * Pages/Search: /search in each of its states (#39, drawn in the #195 vspec).
 * SearchView is the page without its data loading.
 */
import { MemoryRouter } from 'react-router-dom'
import { snapshotStory } from '@sugartown/storybook-docs'
import { SearchView } from '../pages/SearchPage'

function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const meta = {
  title: 'Pages/Search',
  parameters: { layout: 'fullscreen' },
  decorators: [withRouter],
}
export default meta

const nodes = Array.from({ length: 7 }, (_, i) => ({
  key: `n${i}`,
  tag: i % 2 ? 'Mini-repo' : 'AI Collaboration',
  title: `A node about the monorepo, part ${i + 1}`,
  summary: 'What broke, what it cost, and the check that now catches it.',
  date: `${i + 1} May 2026`,
  href: '#',
}))

const RESULTS = {
  total: 9,
  groups: [
    { type: 'glossaryTerm', label: 'Glossary', rows: [{ key: 'g1', tag: 'Term', title: 'Monorepo', summary: 'A single version-controlled repository containing multiple related packages or applications. Sugartown uses a pnpm workspace monorepo with Turborepo: the web app, Sanity Studio, and design…', href: '#' }] },
    { type: 'node', label: 'Nodes', rows: nodes },
    { type: 'tag', label: 'Tags', rows: [{ key: 't1', tag: 'Tag', title: 'Monorepo tooling', href: '#' }] },
  ],
}

/** Results: grouped by type, five rows a group, then a button for the rest. */
export const Results = { render: () => <SearchView value="monorepo" results={RESULTS} /> }

/** No query: what can be searched. */
export const NoQuery = { name: 'No query', render: () => <SearchView value="" results={{ total: 0, groups: [] }} /> }

/** No results. */
export const NoResults = { name: 'No results', render: () => <SearchView value="zzzzqq" results={{ total: 0, groups: [] }} /> }

/** Loading: the index is on its way. */
export const Loading = { render: () => <SearchView value="monorepo" /> }

/** Error: the index did not load. */
export const Failed = { name: 'Error', render: () => <SearchView value="monorepo" failed /> }

export const Snapshot = snapshotStory(meta, { Results, NoQuery, NoResults, Loading, Failed })
