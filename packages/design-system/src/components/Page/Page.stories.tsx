import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Page } from './Page';

import { noControl, snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof Page> = {
  title: 'Foundations/Layout/Page',
  component: Page,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    size: { control: 'select', options: ['reading', 'detail', 'archive', 'site', 'bleed'], description: 'Container size for the main content region.' },
    header: noControl('Full-width region above the container.'),
    footer: noControl('Full-width region below the container.'),
    children: noControl('The main content.'),
    className: noControl('Extra class on the outermost element.'),
  },
};
export default meta;
type Story = StoryObj<typeof Page>;

const Strip = ({ children, bg }: { children: React.ReactNode; bg?: string }) => (
  <div style={{ background: bg ?? 'var(--st-color-pink-600)', color: '#fff', padding: '12px 16px', fontFamily: 'var(--st-font-family-mono)', fontSize: '12px' }}>
    {children}
  </div>
);

/** Default, one page driven by the Controls: try `size` to change the width of the main content region. */
export const Default: Story = {
  args: {
    size: 'reading',
    header: <Strip>header slot</Strip>,
    footer: <Strip bg="var(--st-color-ink)">footer slot</Strip>,
    children: (
      <Strip bg="var(--st-color-bg-surface)">
        <span style={{ color: 'var(--st-color-text-default)' }}>main content</span>
      </Strip>
    ),
  },
};

export const ReadingWidth: Story = {
  render: () => (
    <Page
      size="reading"
      header={<Strip>header slot</Strip>}
      footer={<Strip bg="var(--st-color-ink)">footer slot</Strip>}
    >
      <Strip bg="var(--st-color-bg-surface)">
        <span style={{ color: 'var(--st-color-text-default)' }}>main content — reading (760px)</span>
      </Strip>
    </Page>
  ),
};

export const DetailWidth: Story = {
  render: () => (
    <Page
      size="detail"
      header={<Strip>header slot</Strip>}
      footer={<Strip bg="var(--st-color-ink)">footer slot</Strip>}
    >
      <Strip bg="var(--st-color-bg-surface)">
        <span style={{ color: 'var(--st-color-text-default)' }}>main content — detail (1080px)</span>
      </Strip>
    </Page>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, ReadingWidth, DetailWidth })
