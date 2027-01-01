import React from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { ContractPage, example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
import { List } from './List'
import listContract from './List.contract.md?raw'

// A status dot is supplied by the caller via `leading` (colour is a content
// concern). In production the app adapter owns this; here we inline it.
const dot = (color: string) => (
  <span
    style={{ width: 6, height: 6, borderRadius: '50%', display: 'inline-block', flex: '0 0 auto', background: color }}
  />
)

const STATUS_DOT: Record<string, string> = {
  validated: 'var(--st-color-maroon)',
  evergreen: 'var(--st-color-lime-700)',
  exploring: 'var(--st-color-amber)',
  deprecated: 'var(--st-color-softgrey-400)',
  operationalized: 'var(--st-color-border-medium)',
}

const ARTICLE_ROWS = [
  { tag: 'Engineering & DX', title: 'The Site That Built Itself', date: '28 Apr 2026', href: '#' },
  { tag: 'Design Systems', title: 'Tokens All the Way Down', date: '14 Apr 2026', href: '#' },
  { tag: 'Content Architecture', title: 'Structured Content for Agentic Search', date: '2 Apr 2026', href: '#' },
]

const NODE_ROWS = [
  { status: 'validated', title: 'Post-Mortems as System Upgrades', date: '2 May 2026' },
  { status: 'evergreen', title: 'The Agentic Caucus', date: '24 Apr 2026' },
  { status: 'exploring', title: 'The Seafoam That Should Have Been Lime', date: '11 Apr 2026' },
  { status: 'deprecated', title: 'A Pattern We Retired', date: '3 Mar 2026' },
].map((n) => ({
  tag: n.status,
  title: n.title,
  date: n.date,
  href: '#',
  leading: dot(STATUS_DOT[n.status]),
}))

const LONG_ROWS = [
  {
    tag: 'Product & Platform Strategy',
    title: 'A Very Long Article Title That Wraps Across Multiple Lines To Verify The Row Height And Date Alignment Hold Up',
    date: '28 Apr 2026',
    href: '#',
  },
  ...ARTICLE_ROWS,
]

const MIXED_ROWS = [
  { tag: 'Design Systems', title: 'Linked row, interactive', date: '14 Apr 2026', href: '#' },
  { tag: 'Draft', title: 'No link: not focusable, no hover tint', date: '12 Apr 2026' },
  { tag: 'Draft', title: 'No link: same layout as a linked row', date: '9 Apr 2026' },
  { tag: 'Content Architecture', title: 'Linked row, interactive', date: '2 Apr 2026', href: '#' },
]

const SUMMARY_ROWS = [
  { tag: 'Term', title: 'Monorepo', summary: 'A single version-controlled repository containing multiple related packages or applications. Sugartown uses a pnpm workspace monorepo with Turborepo: the web app, Sanity Studio, and design…', href: '#' },
  { tag: 'Mini-repo', title: 'The Site That Built Itself', summary: 'How a forced career pivot became a full-stack CMS migration.', date: '29 Apr 2026', href: '#' },
  { tag: 'Tag', title: 'No summary: the title sits alone', href: '#' },
]

const HEADS = { tag: 'Category', title: 'Title', date: 'Published' }

const meta: Meta<typeof List> = {
  title: 'Components/List',
  component: List,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    variant: noControl('`register` is the only variant'),
    items: examples({
      'Three rows': ARTICLE_ROWS,
      'With leading dots': NODE_ROWS,
      'Some without links': MIXED_ROWS,
      'With summaries': SUMMARY_ROWS,
      'Long title and label': LONG_ROWS,
      Empty: [],
    }, 'The rows: a label, a title, a date and a link'),
    columnHeads: examples({ 'Published date': HEADS, 'Updated date': { ...HEADS, date: 'Updated' }, None: undefined }, 'A row of column names above the list'),
  },
}

export default meta
type Story = StoryObj<typeof List>

/** Default, one list of three rows driven by the Controls: change `items`, `title`, `count` and `columnHeads`. */
export const Default: Story = { args: { items: example('Three rows') } }

/** With a head: a title, and a count that defaults to the number of rows. */
export const WithHead: Story = { args: { title: 'Articles', items: example('Three rows') } }

/** With column names: a text row above the list, hidden once the rows stack. */
export const WithColumnHeads: Story = {
  name: 'With column names',
  args: { items: example('Three rows'), columnHeads: example('Published date') },
}

/** With leading dots: `leading` puts a coloured dot before the label. */
export const LeadingDots: Story = { name: 'With leading dots', args: { title: 'Knowledge Nodes', items: example('With leading dots') } }

/** With summaries: one or two lines under the title, for rows found by their text, such as search results. */
export const WithSummaries: Story = { args: { title: 'Glossary', items: example('With summaries') } }

/** Without links: a row with no `href` keeps the layout, takes no hover tint and is skipped by Tab. */
export const WithoutLinks: Story = { args: { title: 'Mixed', items: example('Some without links') } }

/** Long content: the label is cut with an ellipsis and the title wraps. */
export const LongContent: Story = { args: { items: example('Long title and label') } }

/** Empty: the head shows a count of 0. */
export const Empty: Story = { args: { title: 'Articles', items: example('Empty') } }

/** Narrow, at 360px: the column rules and names drop, and each title sits under its label and date. */
export const NarrowColumn: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360 }}>
        <Story />
      </div>
    ),
  ],
  args: { title: 'Related', items: example('With leading dots'), columnHeads: example('Published date') },
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, WithHead, WithColumnHeads, LeadingDots, WithSummaries, WithoutLinks, LongContent, Empty, NarrowColumn })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="List" contract={listContract} />,
}
