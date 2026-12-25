/**
 * Sidebar stories — layout primitive (sticky shell + mobile disclosure).
 * SUG-224 Phase 5 (promoted from apps/web)
 *
 * Note: sticky positioning only activates in a tall scroll context.
 * Stories show the disclosure/rail structure; use the platform or detail
 * page in the browser to verify sticky behaviour end-to-end.
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Sidebar } from './Sidebar';
import { ContractPage } from '@sugartown/storybook-docs';
import sidebarContract from './Sidebar.contract.md?raw';

const meta: Meta<typeof Sidebar> = {
  title: 'Components/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    side: { control: 'radio', options: ['left', 'right'] },
    breakpoint: { control: 'radio', options: ['md', 'lg'] },
    mobileStyle: { control: 'radio', options: ['appendix', 'strip', 'drawer'] },
    children: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof Sidebar>;

const Placeholder = ({ label }: { label: string }) => (
  <div style={{ padding: '0.5rem 0', color: 'var(--st-color-text-muted)', fontSize: '0.8125rem' }}>
    {label}
  </div>
);

// ── Default ─────────────────────────────────────────────────

/** Default, one sidebar driven by the Controls: try side, breakpoint, mobileStyle and label. */
export const Default: Story = {
  args: {
    label: 'On this page',
    side: 'right',
    breakpoint: 'lg',
    mobileStyle: 'appendix',
    'aria-label': 'Page details',
    children: [
      <Placeholder key="toc" label="TOC — SidebarNav goes here" />,
      <Placeholder key="related" label="Related content" />,
      <Placeholder key="ai" label="AI Disclosure" />,
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '240px' }}>
        <Story />
      </div>
    ),
  ],
};

/** Dark theme — border and toggle chevron on dark-pink-moon. */
export const DarkMode: Story = {
  name: 'DarkMode',
  globals: { theme: 'dark-pink-moon' },
  args: {
    label: 'On this page',
    side: 'right',
    breakpoint: 'lg',
    mobileStyle: 'appendix',
    'aria-label': 'Page details',
  },
  render: (args) => (
    <div style={{ maxWidth: '240px' }}>
      <Sidebar {...args}>
        <Placeholder label="TOC — SidebarNav goes here" />
        <Placeholder label="Related content" />
      </Sidebar>
    </div>
  ),
};

// ── Left nav rail (platform sidebar) ────────────────────────

export const LeftRail: Story = {
  name: 'Left rail (nav)',
  args: {
    label: 'Platform',
    side: 'left',
    breakpoint: 'md',
    mobileStyle: 'strip',
    'aria-label': 'Platform navigation',
  },
  render: (args) => (
    <div style={{ width: '220px' }}>
      <Sidebar {...args}>
        <Placeholder label="Nav sections — SidebarNav goes here" />
        <Placeholder label="Section B" />
        <Placeholder label="Section C" />
      </Sidebar>
    </div>
  ),
};

// ── Mobile appendix (open disclosure) ───────────────────────

export const MobileAppendix: Story = {
  name: 'Mobile — appendix',
  render: () => (
    <Sidebar label="More from this page" mobileStyle="appendix" aria-label="Page details">
      <Placeholder label="TOC links" />
      <Placeholder label="Related content" />
    </Sidebar>
  ),
  globals: { viewport: { value: 'mobile' } },
};

// ── Mobile strip (nav disclosure) ───────────────────────────

export const MobileStrip: Story = {
  name: 'Mobile — strip',
  render: () => (
    <Sidebar label="Platform" mobileStyle="strip" side="left" breakpoint="md" aria-label="Platform navigation">
      <Placeholder label="Nav sections" />
    </Sidebar>
  ),
  globals: { viewport: { value: 'mobile' } },
};

// ── Snapshot (Chromatic) ─────────────────────────────────────

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false }, layout: 'padded', controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: '2rem' }}>
      <div style={{ maxWidth: '240px' }}>
        <Sidebar label="On this page" side="right" breakpoint="lg" mobileStyle="appendix" aria-label="Page details">
          <Placeholder label="TOC links" />
          <Placeholder label="Related content" />
        </Sidebar>
      </div>
      <div style={{ width: '220px' }}>
        <Sidebar label="Platform" side="left" breakpoint="md" mobileStyle="strip" aria-label="Platform navigation">
          <Placeholder label="Nav sections" />
        </Sidebar>
      </div>
    </div>
  ),
};

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Sidebar" contract={sidebarContract} />,
};
