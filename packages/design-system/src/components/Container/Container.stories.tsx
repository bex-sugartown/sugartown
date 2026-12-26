import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Container } from './Container';

import { noControl, snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof Container> = {
  title: 'Foundations/Layout/Container',
  component: Container,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    size: { control: 'select', options: ['reading', 'detail', 'archive', 'site', 'bleed'], description: 'Max-width constraint. reading 760px, detail 1080px, archive 960px, bleed unconstrained.' },
    as: { control: 'select', options: ['div', 'section', 'article', 'main'], description: 'Element the container renders as.' },
    children: noControl('The content.'),
    className: noControl('Extra class on the outermost element.'),
    style: noControl('Inline styles on the outermost element.'),
  },
};
export default meta;
type Story = StoryObj<typeof Container>;

const DemoBlock = ({ label }: { label: string }) => (
  <div style={{ background: 'var(--st-color-pink-600)', color: '#fff', padding: '12px 16px', fontFamily: 'var(--st-font-family-mono)', fontSize: '12px' }}>
    {label}
  </div>
);

/** Default, one container driven by the Controls: try `size` and `as`. */
export const Default: Story = {
  args: { size: 'reading', children: <DemoBlock label="Container" /> },
};

export const Reading: Story = {
  render: () => (
    <Container size="reading">
      <DemoBlock label="reading — 760px max-width" />
    </Container>
  ),
};

export const Detail: Story = {
  render: () => (
    <Container size="detail">
      <DemoBlock label="detail — 1080px max-width" />
    </Container>
  ),
};

export const Archive: Story = {
  render: () => (
    <Container size="archive">
      <DemoBlock label="archive — 960px max-width" />
    </Container>
  ),
};

export const Bleed: Story = {
  render: () => (
    <Container size="bleed">
      <DemoBlock label="bleed — no max-width constraint" />
    </Container>
  ),
};

/**
 * Inline `style` passthrough (SUG-231).
 *
 * The package copy accepted no `style` prop, so a one-off override the `size`
 * prop cannot express was silently dropped. Both copies now apply it.
 *
 * The outline and tinted background below come from `style` — if they are
 * missing, the passthrough regressed.
 */
export const StylePassthrough: Story = {
  name: 'Inline style passthrough',
  render: () => (
    <Container
      size="reading"
      style={{ outline: '2px dashed var(--st-color-brand-primary)', background: 'var(--st-color-lime-100)', paddingBlock: '24px' }}
    >
      <DemoBlock label="style={{ outline, background, paddingBlock }} applied" />
    </Container>
  ),
};

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBlock: '24px' }}>
      {(['reading', 'detail', 'archive', 'bleed'] as const).map((size) => (
        <Container key={size} size={size}>
          <DemoBlock label={`size="${size}"`} />
        </Container>
      ))}
    </div>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Reading, Detail, Archive, Bleed, StylePassthrough, AllSizes })
