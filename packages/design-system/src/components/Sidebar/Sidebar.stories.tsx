/**
 * Sidebar stories — the side column of a page.
 * SUG-224 Phase 5 (promoted from apps/web)
 *
 * Sidebar draws from 1024px up. Below that it is hidden and the page shows the same content in a
 * Drawer (#511), so these stories need a wide canvas. Sticky positioning only shows in a tall
 * scroll context: check it on a platform or detail page.
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { Sidebar } from './Sidebar';
import { ContractPage, snapshotStory } from '@sugartown/storybook-docs';
import sidebarContract from './Sidebar.contract.md?raw';

const meta: Meta<typeof Sidebar> = {
  title: 'Components/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    side: { control: 'radio', options: ['left', 'right'], description: 'Which side of the content the column is on.' },
    'aria-label': { control: 'text', description: 'Names the column for screen readers.' },
    children: { control: false },
  },
  args: { 'aria-label': 'Page details' },
  decorators: [
    (Story, context) => context.name === 'Contract' ? <Story /> : <div style={{ maxWidth: '240px' }}><Story /></div>,
  ],
};

export default meta;
type Story = StoryObj<typeof Sidebar>;

const Placeholder = ({ label }: { label: string }) => (
  <div style={{ padding: '0.5rem 0', color: 'var(--st-color-text-muted)', fontSize: '0.8125rem' }}>
    {label}
  </div>
);

const BLOCKS = [
  <Placeholder key="nav" label="Contents, a SidebarNav" />,
  <Placeholder key="related" label="Related content" />,
  <Placeholder key="ai" label="AI disclosure" />,
];

/** Default, one Sidebar driven by the Controls: try side and aria-label. */
export const Default: Story = {
  args: { side: 'right', children: BLOCKS },
};

/** Side left: the dividing line is on the right edge, facing the content. */
export const Left: Story = {
  args: { side: 'left', 'aria-label': 'Platform navigation', children: BLOCKS },
};

/** Below 1024px: the column is hidden, and the page's ContentsStrip and Drawer take over. */
export const BelowBreakpoint: Story = {
  name: 'Below 1024px (hidden)',
  args: { side: 'right', children: BLOCKS },
  globals: { viewport: { value: 'mobile' } },
  render: (args) => (
    <>
      <p style={{ margin: 0, fontSize: '0.8125rem' }}>Below 1024px nothing is drawn under this line. Widen the canvas to see the column.</p>
      <Sidebar {...args} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const column = within(canvasElement).getByText('Related content').closest('aside')!;
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    await expect(getComputedStyle(column).display).toBe(wide ? 'block' : 'none');
  },
};

// #353: the file's one Chromatic snapshot. BelowBreakpoint draws nothing, so it has no row.
export const Snapshot = snapshotStory(meta, { Default, Left })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Sidebar" contract={sidebarContract} />,
};
