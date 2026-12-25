import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Swatch } from './Swatch';

import { ContractPage, snapshotStory } from '@sugartown/storybook-docs'
import swatchContract from './Swatch.contract.md?raw'
const PRIORITY = {
  high:   { color: 'var(--st-pri-high)',  label: 'High' },
  medium: { color: 'var(--st-pri-med)',   label: 'Medium' },
  low:    { color: 'var(--st-pri-low)',   label: 'Low' },
  none:   { color: null,                  label: 'No priority' },
}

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
export const Default: Story = { args: PRIORITY.high };

export const High:   Story = { args: PRIORITY.high };
export const Medium: Story = { args: PRIORITY.medium };
export const Low:    Story = { args: PRIORITY.low };
export const None:   Story = { args: PRIORITY.none };

export const AllPriorityLevels: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
      {Object.values(PRIORITY).map((p) => (
        <Swatch key={p.label} color={p.color} label={p.label} />
      ))}
    </div>
  ),
  parameters: { layout: 'padded' },
};

export const InTable: Story = {
  render: () => (
    <table style={{ borderCollapse: 'collapse', fontFamily: 'monospace', fontSize: '12px' }}>
      <thead>
        <tr>
          <th style={{ textAlign: 'left', padding: '6px 12px', borderBottom: '1px solid #ddd' }}>Epic</th>
          <th style={{ textAlign: 'left', padding: '6px 12px', borderBottom: '1px solid #ddd' }}>Priority</th>
        </tr>
      </thead>
      <tbody>
        {(['SUG-118', 'SUG-117', 'SUG-116', 'SUG-115'] as const).map((id, i) => {
          const p = Object.values(PRIORITY)[i]
          return (
            <tr key={id}>
              <td style={{ padding: '6px 12px', borderBottom: '1px solid #eee' }}>{id}</td>
              <td style={{ padding: '6px 12px', borderBottom: '1px solid #eee' }}>
                <Swatch color={p.color} label={p.label} />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  ),
  parameters: { layout: 'padded' },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, High, Medium, Low, None, AllPriorityLevels, InTable })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Swatch" contract={swatchContract} />,
};
