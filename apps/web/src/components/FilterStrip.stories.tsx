import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import FilterStrip from './FilterStrip'

import { snapshotStory } from '@sugartown/storybook-docs'
type Story = StoryObj<typeof Controlled>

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

// Holds the active key so a click works. It forwards `filters`, `label`, `count` and `className`,
// and takes the starting key as `defaultKey`, so the Controls act on the props the component takes.
function Controlled({ filters = GRAPH_FILTERS, defaultKey = 'all', count, label, className }: { filters?: typeof GRAPH_FILTERS, defaultKey?: string, count?: string, label?: string, className?: string }) {
  const [active, setActive] = useState(defaultKey)
  // A Control change to defaultKey resets the active chip (adjusting state during render, no effect).
  const [seenKey, setSeenKey] = useState(defaultKey)
  if (seenKey !== defaultKey) { setSeenKey(defaultKey); setActive(defaultKey) }
  const liveCount = count ?? (active === 'all' ? '45 items visible' : `18 ${filters.find(f => f.key === active)?.label?.toLowerCase() ?? active} visible`)
  return <FilterStrip filters={filters} activeKey={active} onChange={setActive} count={liveCount} label={label} className={className} />
}

const meta: Meta<typeof Controlled> = {
  title: 'Patterns/FilterStrip',
  component: Controlled,
  parameters: { layout: 'padded' },
  argTypes: {
    filters: { control: 'object', description: 'Chips: key, label, and an optional dotToken (a CSS custom property name) for the colour dot.' },
    defaultKey: { control: 'select', options: ['all', 'article', 'caseStudy', 'node'], description: 'The active chip key at the start.' },
    count: { control: 'text', description: 'The count string after the chips. Empty shows a live count.' },
    label: { control: 'text', description: 'The SHOW label, also the group\'s aria-label.' },
    className: { control: 'text' },
  },
}
export default meta

/** Default, one FilterStrip driven by the Controls: try the filters, the active chip, the label and the count, then click a chip. */
export const Default: Story = {
  args: { filters: GRAPH_FILTERS, defaultKey: 'all' },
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
