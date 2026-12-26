/**
 * SidebarNav stories — shared anchor-link list (SUG-112 Phase 2).
 *
 * Scrollspy requires a real scroll context; active state is shown via
 * the activeId prop override rather than live observation.
 *
 * Components, by question 4 of the variant test (.claude/rules/storybook.md): its own look, one job (#484).
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import SidebarNav from './SidebarNav';

import { ContractPage, example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
import sidebarNavContract from './SidebarNav.contract.md?raw'
const ITEMS = [
  { id: 'overview',           label: 'Overview',           href: '#overview' },
  { id: 'architecture',       label: 'Architecture',       href: '#architecture' },
  { id: 'workspace-topology', label: 'Workspace topology', href: '#workspace-topology', level: 3 },
  { id: 'build-pipeline',     label: 'Build pipeline',     href: '#build-pipeline',     level: 3 },
  { id: 'artifacts',          label: 'Artifacts',          href: '#artifacts' },
  { id: 'results',            label: 'Results',            href: '#results' },
];

const meta: Meta<typeof SidebarNav> = {
  title: 'Components/SidebarNav',
  component: SidebarNav,
  argTypes: {
    items: examples({ 'Two levels': ITEMS, 'One level': ITEMS.filter((item) => !item.level) }, 'The links: id, label, href, and level 3 for an indented one.'),
    ariaLabel: noControl('Accessible name of the navigation region, when it differs from label.'),
  },
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          '**Use for:** a list of navigation links, to sections of a page or to other pages, with the current one marked. **Not for:** the side column that holds it; that is Sidebar. On small screens the same list goes inside Drawer.',
      },
    },
  },
  decorators: [
    (Story, context) => context.name === 'Contract' ? <Story /> : (
      <div style={{ maxWidth: '240px' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SidebarNav>;

/** The list in its own named navigation region. */
export const Default: Story = {
  args: {
    label: 'On this page',
    items: example('Two levels'),
    activeId: 'workspace-topology',
  },
};

/** Inside the caller's own named `<nav>`: the list draws none, so regions do not nest (#509). */
export const Nested: Story = {
  args: { items: ITEMS, activeId: 'workspace-topology', nested: true },
  render: (args) => <nav aria-label="Platform"><SidebarNav {...args} /></nav>,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('navigation')).toHaveLength(1);
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Nested })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="SidebarNav" contract={sidebarNavContract} />,
};
