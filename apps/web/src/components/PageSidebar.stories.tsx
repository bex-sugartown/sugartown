/**
 * PageSidebar stories — right-rail at 1024px+, disclosure below content otherwise (SUG-69).
 *
 * Uses MemoryRouter for <Link> support. Boolean controls toggle each slot on/off.
 * Note: sticky positioning and the two-column grid only activate when the sidebar is
 * rendered inside `.detailPage[data-has-margin]`. In Storybook isolation we show the
 * sidebar contents at their natural width (~240px).
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { captureWidth, noControl } from '@sugartown/storybook-docs';
import PageSidebar from './PageSidebar';

// ─── Fixture data ───────────────────────────────────────────────────────────

const SECTIONS = [
  {
    _key: 'sec-1',
    _type: 'textSection',
    heading: 'The Problem Space',
    content: [
      { _type: 'block', _key: 'b1', style: 'h2', children: [{ _type: 'span', text: 'Defining the gap' }] },
      { _type: 'block', _key: 'b2', style: 'normal', children: [{ _type: 'span', text: 'Body text.' }] },
      { _type: 'block', _key: 'b3', style: 'h3', children: [{ _type: 'span', text: 'Sub-problem: context loss' }] },
    ],
  },
  {
    _key: 'sec-2',
    _type: 'textSection',
    heading: 'The Approach',
    content: [
      { _type: 'block', _key: 'b4', style: 'h2', children: [{ _type: 'span', text: 'Structured content' }] },
      { _type: 'block', _key: 'b5', style: 'h3', children: [{ _type: 'span', text: 'Schema-first design' }] },
    ],
  },
  {
    _key: 'sec-3',
    _type: 'textSection',
    heading: 'What We Learned',
    content: [],
  },
];

const RELATED = [
  { _id: 'node-001',    _type: 'node',      title: 'The Great Disconnection',    slug: 'the-great-disconnection' },
  { _id: 'article-001', _type: 'article',   title: 'Building a Knowledge Graph', slug: 'building-a-knowledge-graph' },
  { _id: 'cs-001',      _type: 'caseStudy', title: 'Sugartown CMS Migration',    slug: 'sugartown-cms-migration' },
];

const SERIES   = { title: 'AI Collaboration Patterns', slug: 'ai-collaboration-patterns' };
const AI_TOOLS = [
  { _id: 'tool-claude-code', name: 'Claude Code', slug: 'claude-code' },
  { _id: 'tool-sanity',      name: 'Sanity',      slug: 'sanity' },
];
const AUTHORS = [{ name: 'Rebecca Alice' }];

// ─── Flat arg type ───────────────────────────────────────────────────────────

type SidebarArgs = {
  showSeries:      boolean;
  showToc:         boolean;
  showRelated:     boolean;
  showAiDisclosure: boolean;
};

function buildProps(args: SidebarArgs) {
  return {
    sections:    args.showToc         ? SECTIONS  : undefined,
    related:     args.showRelated     ? RELATED   : undefined,
    series:      args.showSeries      ? SERIES    : undefined,
    partNumber:  args.showSeries      ? 2         : undefined,
    tools:       args.showAiDisclosure ? AI_TOOLS : undefined,
    authors:     args.showAiDisclosure ? AUTHORS  : undefined,
  };
}

// ─── Meta ────────────────────────────────────────────────────────────────────

// The component's own props are listed too, so the Controls table can describe them.
const meta: Meta<SidebarArgs & Partial<React.ComponentProps<typeof PageSidebar>>> = {
  title: 'Patterns/PageSidebar',
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div style={{ maxWidth: '240px' }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
  parameters: { layout: 'padded' },
  argTypes: {
    showSeries:       { control: 'boolean', description: 'Show the series membership block.' },
    showToc:          { control: 'boolean', description: 'Show the on-this-page table of contents.' },
    showRelated:      { control: 'boolean', description: 'Show the related content block.' },
    showAiDisclosure: { control: 'boolean', description: 'Show the AI disclosure block (auto-generated from tools + authors).' },
    sections: noControl('The page sections the contents list is built from. Switched by showToc.'),
    content: noControl('Portable Text body, used for the contents list when a page has no sections.'),
    related: noControl('Related items. Switched by showRelated.'),
    series: noControl('The series the page belongs to. Switched by showSeries.'),
    partNumber: noControl('The position in the series. Switched by showSeries.'),
    tools: noControl('Tools named in the AI disclosure. Switched by showAiDisclosure.'),
    authors: noControl('Authors named in the AI disclosure. Switched by showAiDisclosure.'),
    aiDisclosure: noControl('Custom disclosure text, in place of the one built from tools and authors.'),
  },
  args: {
    showSeries:       true,
    showToc:          true,
    showRelated:      true,
    showAiDisclosure: true,
  },
};

export default meta;
type Story = StoryObj<SidebarArgs>;

/** All four slots active — toggle each with the checkboxes above. */
export const Default: Story = {
  render: (args) => <PageSidebar {...buildProps(args)} />,
};

/**
 * Below 1024px, closed: the rail is gone and a "Contents" chip sits in a fixed bar under the header.
 * The bar is ContentsStrip, which has no story of its own (#482). Click it to open the drawer.
 */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile375' } },
  parameters: {
    // Its own snapshot at 375px (allowlisted): the Snapshot frame renders at desktop width, where the bar is hidden.
    chromatic: { viewports: [captureWidth('mobile375')], disableSnapshot: false },
    // On the Docs page an inline story shares the page's wider viewport, which hides the bar.
    docs: { story: { inline: false, iframeHeight: 200 } },
  },
  render: (args) => (
    <div style={{ minHeight: 160 }}>
      <PageSidebar {...buildProps(args)} />
    </div>
  ),
};

// ─── Chromatic snapshot ─────────────────────────────────────────────────────

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <PageSidebar
      sections={SECTIONS}
      related={RELATED}
      series={SERIES}
      partNumber={2}
      tools={AI_TOOLS}
      authors={AUTHORS}
    />
  ),
};
