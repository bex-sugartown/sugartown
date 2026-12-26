import type { Meta, StoryObj } from '@storybook/react'
import KnowledgeGraph from './KnowledgeGraph'

import { example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
const COLOR_TOKENS = {
  article:   '--st-kg-node-article',
  caseStudy: '--st-kg-node-case',
  node:      '--st-kg-node-node',
}

// Static fixture — representative cross-type graph with hub + item nodes
const FIXTURE_GRAPH = {
  generatedAt: '2026-05-09T00:00:00.000Z',
  nodes: [
    { id: 'project:design-system', type: 'project', label: 'Design System', href: '/projects/design-system', size: 'large' },
    { id: 'category:accessibility', type: 'category', label: 'Accessibility', href: '/categories/accessibility', size: 'medium' },
    { id: 'item:article:color-tokens', _id: 'art-001', type: 'item', docType: 'article', slug: 'color-tokens', label: 'Color Tokens Explained', href: '/articles/color-tokens', size: 'small', tags: [] },
    { id: 'item:caseStudy:figma-handoff', _id: 'cs-001', type: 'item', docType: 'caseStudy', slug: 'figma-handoff', label: 'Figma Handoff Process', href: '/case-studies/figma-handoff', size: 'small', tags: [] },
    { id: 'item:node:aria-live', _id: 'nd-001', type: 'item', docType: 'node', slug: 'aria-live', label: 'ARIA Live Regions', href: '/nodes/aria-live', size: 'small', tags: [] },
  ],
  edges: [
    { source: 'item:article:color-tokens', target: 'project:design-system', kind: 'membership' },
    { source: 'item:caseStudy:figma-handoff', target: 'project:design-system', kind: 'membership' },
    { source: 'item:node:aria-live', target: 'category:accessibility', kind: 'membership' },
    { source: 'item:article:color-tokens', target: 'item:node:aria-live', kind: 'sharedTag', weight: 2 },
  ],
}

const FIXTURE_FILTERED = {
  ...FIXTURE_GRAPH,
  nodes: [
    { id: 'project:design-system', type: 'project', label: 'Design System', href: '/projects/design-system', size: 'large' },
    { id: 'item:article:color-tokens', _id: 'art-001', type: 'item', docType: 'article', slug: 'color-tokens', label: 'Color Tokens Explained', href: '/articles/color-tokens', size: 'small', tags: [{ slug: 'css', label: 'CSS' }] },
    { id: 'tag:css', type: 'tag', label: 'CSS', href: '/tags/css', size: 'small' },
  ],
  edges: [
    { source: 'item:article:color-tokens', target: 'project:design-system', kind: 'membership' },
    { source: 'item:article:color-tokens', target: 'tag:css', kind: 'tag-membership' },
  ],
}

const meta: Meta<typeof KnowledgeGraph> = {
  title: 'Patterns/KnowledgeGraph',
  component: KnowledgeGraph,
  argTypes: {
    graphData: examples({ 'Content types': FIXTURE_GRAPH, 'With tag nodes': FIXTURE_FILTERED }, 'The graph: nodes (id, type, label, href, size) and edges (source, target, kind).'),
    colorTokens: noControl('Maps a content type to the CSS custom property that colours its nodes.'),
    onNodeClick: noControl('Called with the node when one is selected, and with null when it is cleared.'),
    onEmbiggen: noControl('Called by the Fullscreen button, which is drawn only when this is set.'),
    className: noControl('Extra class on the outermost element.'),
  },
  parameters: { layout: 'padded' },
}
export default meta
type Story = StoryObj<typeof KnowledgeGraph>

export const Default: Story = {
  args: { graphData: example('Content types'), colorTokens: COLOR_TOKENS, showLegend: true },
  name: 'All types — cross-type graph',
}

export const WithTagNodes: Story = {
  args: { graphData: example('With tag nodes'), colorTokens: COLOR_TOKENS, showLegend: true },
  name: 'Filtered view — with tag nodes',
}

export const NoLegend: Story = {
  args: { graphData: example('Content types'), colorTokens: COLOR_TOKENS, showLegend: false },
  name: 'No legend',
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, WithTagNodes, NoLegend })
