import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from './Skeleton';
import { ContractPage, noControl, snapshotStory } from '@sugartown/storybook-docs';
import skeletonContract from './Skeleton.contract.md?raw';

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['text', 'block', 'circle'], description: 'The shape of what is loading.' },
    width: { control: 'text', description: 'Any CSS length.' },
    height: { control: 'text', description: 'Any CSS length.' },
    className: noControl('Extra class on the outermost element.'),
  },
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

/** Default, one Skeleton driven by the Controls: try variant, width and height. */
export const Default: Story = {
  args: { variant: 'text' },
};

/** Text: one line high, across the full width. */
export const TextLine: Story = {
  args: { variant: 'text' },
};

/** Block: a panel or a picture. */
export const Block: Story = {
  args: { variant: 'block' },
};

/** Circle: a round picture. */
export const Circle: Story = {
  args: { variant: 'circle' },
};

/** Custom size: width and height set to the size of the content to come. */
export const CustomSize: Story = {
  args: { variant: 'block', width: '200px', height: '120px' },
};

/** Combined shapes: one block and four text lines of different widths. */
export const CombinedShapes: Story = {
  name: 'Combined shapes',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '400px' }}>
      <Skeleton variant="block" height="180px" />
      <Skeleton variant="text" width="40%" />
      <Skeleton variant="text" />
      <Skeleton variant="text" width="85%" />
      <Skeleton variant="text" width="70%" />
    </div>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, TextLine, Block, Circle, CustomSize, CombinedShapes })

/** The contract, rendered from Skeleton.contract.md. Not a snapshot. */
export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Skeleton" contract={skeletonContract} />,
};
