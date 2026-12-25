import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { ScoreRing } from './ScoreRing';

import { ContractPage, snapshotStory } from '@sugartown/storybook-docs'
import scoreRingContract from './ScoreRing.contract.md?raw'
const meta: Meta<typeof ScoreRing> = {
  title: 'Components/ScoreRing',
  component: ScoreRing,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    score:       { control: { type: 'range', min: 0, max: 100 } },
    size:        { control: { type: 'range', min: 48, max: 160, step: 8 } },
    label:       { control: 'text' },
  },
  args: { score: 96, label: 'Performance' },
};

export default meta;
type Story = StoryObj<typeof ScoreRing>;

export const Default: Story = {};

/** The three ratings, and a score that was not measured (#510). */
export const AllThree: Story = {
  name: 'All three categories',
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('no data')).toBeInTheDocument();
  },
  render: () => (
    <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
      <ScoreRing score={96} label="Performance" />
      <ScoreRing score={67} label="SEO" />
      <ScoreRing score={34} label="Best Practices" />
      <ScoreRing score={null} label="Accessibility" />
    </div>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, AllThree })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="ScoreRing" contract={scoreRingContract} />,
};
