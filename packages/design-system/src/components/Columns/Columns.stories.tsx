import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Columns } from './Columns';

import { noControl, snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof Columns> = {
  title: 'Foundations/Layout/Columns',
  component: Columns,
  parameters: { layout: 'padded' },
  argTypes: {
    count: { control: 'inline-radio', options: [2, 3, 4], description: 'Number of columns.' },
    gap: { control: 'select', options: ['0', '1', '2', '3', '4', '5', '6'], description: 'Gap between columns, `--st-space-{n}`.' },
    collapse: { control: 'inline-radio', options: ['sm', 'md', 'lg'], description: 'Breakpoint below which the columns stack to one.' },
    children: noControl('The items to lay out in columns.'),
    className: noControl('Extra class on the outermost element.'),
  },
};
export default meta;
type Story = StoryObj<typeof Columns>;

const Cell = ({ children }: { children: React.ReactNode }) => (
  <div style={{ background: 'var(--st-color-pink-600)', color: '#fff', padding: '24px 16px', fontFamily: 'var(--st-font-family-mono)', fontSize: '12px', textAlign: 'center' }}>
    {children}
  </div>
);

/** Default, one set of columns driven by the Controls: try `count`, `gap` and `collapse`. */
export const Default: Story = {
  args: {
    count: 2,
    gap: '5',
    collapse: 'md',
    children: [<Cell key="1">Column 1</Cell>, <Cell key="2">Column 2</Cell>, <Cell key="3">Column 3</Cell>, <Cell key="4">Column 4</Cell>],
  },
};

export const TwoColumn: Story = {
  render: () => (
    <Columns count={2} gap="5">
      <Cell>Column 1</Cell>
      <Cell>Column 2</Cell>
    </Columns>
  ),
};

export const ThreeColumn: Story = {
  render: () => (
    <Columns count={3} gap="4">
      <Cell>Column 1</Cell>
      <Cell>Column 2</Cell>
      <Cell>Column 3</Cell>
    </Columns>
  ),
};

export const FourColumn: Story = {
  render: () => (
    <Columns count={4} gap="3">
      <Cell>Col 1</Cell>
      <Cell>Col 2</Cell>
      <Cell>Col 3</Cell>
      <Cell>Col 4</Cell>
    </Columns>
  ),
};

export const WithCollapseAtMd: Story = {
  name: 'Collapses at md (resize to see)',
  render: () => (
    <Columns count={3} gap="4" collapse="md">
      <Cell>Stacks below 768px</Cell>
      <Cell>Column 2</Cell>
      <Cell>Column 3</Cell>
    </Columns>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, TwoColumn, ThreeColumn, FourColumn, WithCollapseAtMd })
