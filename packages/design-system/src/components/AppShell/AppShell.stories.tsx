import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AppShell } from './AppShell';

import { noControl, snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof AppShell> = {
  title: 'Foundations/Layout/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    sidebarWidth: { control: 'inline-radio', options: ['sm', 'md', 'lg'], description: 'Sidebar width token key. Only applies when a sidebar is present.' },
    header: noControl('Full-width region at the top.'),
    sidebar: noControl('Region beside main. Left out, main takes the full width.'),
    main: noControl('The main content.'),
    footer: noControl('Full-width region at the bottom.'),
    className: noControl('Extra class on the outermost element.'),
  },
};
export default meta;
type Story = StoryObj<typeof AppShell>;

const Strip = ({ children, bg, h }: { children: React.ReactNode; bg?: string; h?: string }) => (
  <div style={{ background: bg ?? 'var(--st-color-pink-600)', color: '#fff', padding: '12px 16px', height: h, fontFamily: 'var(--st-font-family-mono)', fontSize: '12px', boxSizing: 'border-box' }}>
    {children}
  </div>
);

/** Default, one app shell driven by the Controls: try `sidebarWidth`. The stories below show it with and without a sidebar. */
export const Default: Story = {
  args: {
    sidebarWidth: 'sm',
    header: <Strip>header</Strip>,
    sidebar: <Strip bg="var(--st-color-ink)" h="400px">sidebar</Strip>,
    main: <Strip bg="var(--st-color-bg-surface)" h="400px"><span style={{ color: 'var(--st-color-text-default)' }}>main</span></Strip>,
    footer: <Strip bg="var(--st-color-ink)">footer</Strip>,
  },
};

export const WithSidebar: Story = {
  render: () => (
    <AppShell
      header={<Strip>header</Strip>}
      sidebar={<Strip bg="var(--st-color-ink)" h="400px">sidebar</Strip>}
      main={<Strip bg="var(--st-color-bg-surface)" h="400px"><span style={{ color: 'var(--st-color-text-default)' }}>main</span></Strip>}
      footer={<Strip bg="var(--st-color-ink)">footer</Strip>}
    />
  ),
};

export const WithoutSidebar: Story = {
  render: () => (
    <AppShell
      header={<Strip>header</Strip>}
      main={<Strip bg="var(--st-color-bg-surface)" h="400px"><span style={{ color: 'var(--st-color-text-default)' }}>main — full width, no sidebar</span></Strip>}
      footer={<Strip bg="var(--st-color-ink)">footer</Strip>}
    />
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, WithSidebar, WithoutSidebar })
