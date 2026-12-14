import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import FilterStrip from './FilterStrip'

import { snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof FilterStrip> = {
  title: 'Patterns/FilterStrip',
  component: FilterStrip,
  parameters: { layout: 'padded' },
}
export default meta
type Story = StoryObj<typeof FilterStrip>

const GRAPH_FILTERS = [
  { key: 'all', label: 'All' },
  {
    key: 'article', label: 'Articles',
    dotToken: '--st-kg-node-article',
  },
  {
    key: 'caseStudy', label: 'Case Studies',
    dotToken: '--st-kg-node-case',
  },
  {
    key: 'node', label: 'Nodes',
    dotToken: '--st-kg-node-node',
  },
]

function Controlled({ filters = GRAPH_FILTERS, defaultKey = 'all', count }: { filters?: typeof GRAPH_FILTERS, defaultKey?: string, count?: string }) {
  const [active, setActive] = useState(defaultKey)
  const liveCount = count ?? (active === 'all' ? '45 items visible' : `18 ${filters.find(f => f.key === active)?.label?.toLowerCase() ?? active} visible`)
  return <FilterStrip filters={filters} activeKey={active} onChange={setActive} count={liveCount} />
}

export const Default: Story = {
  render: () => <Controlled />,
  name: 'All active — default state',
}

export const ArticleActive: Story = {
  render: () => <Controlled defaultKey="article" />,
  name: 'Article chip active',
}

export const CaseStudyActive: Story = {
  render: () => <Controlled defaultKey="caseStudy" />,
  name: 'Case Study chip active',
}

export const NodeActive: Story = {
  render: () => <Controlled defaultKey="node" />,
  name: 'Node chip active — dark ledger pill',
}

export const NoChipTokens: Story = {
  render: () => (
    <Controlled
      filters={[
        { key: 'all',    label: 'All' },
        { key: 'open',   label: 'Open' },
        { key: 'closed', label: 'Closed' },
      ]}
      count="12 items visible"
    />
  ),
  name: 'No chip tokens — neutral active fallback',
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, ArticleActive, CaseStudyActive, NodeActive, NoChipTokens })
