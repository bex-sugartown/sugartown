import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Swatch } from './Swatch';

import { ContractPage, snapshotStory } from '@sugartown/storybook-docs'
import swatchContract from './Swatch.contract.md?raw'
const COLOURS = [
  { color: 'var(--st-pri-high)', label: 'High' },
  { color: 'var(--st-pri-med)',  label: 'Medium' },
  { color: 'var(--st-pri-low)',  label: 'Low' },
]

const meta: Meta<typeof Swatch> = {
  title: 'Components/Swatch',
  component: Swatch,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    color: { control: 'color', description: 'A CSS colour, or null for an outlined empty square (set it in a story arg; the picker cannot produce null)' },
    label: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<typeof Swatch>;

/** Default, one Swatch driven by the Controls: try color and label. */
export const Default: Story = { args: COLOURS[0] };

/** Filled, `color` set to a CSS colour: three colours side by side. */
export const Filled: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
      {COLOURS.map((c) => <Swatch key={c.label} {...c} />)}
    </div>
  ),
};

/** Empty, `color` set to null: an outlined square. */
export const Empty: Story = { args: { color: null, label: 'None' } };

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Filled, Empty })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Swatch" contract={swatchContract} />,
};
