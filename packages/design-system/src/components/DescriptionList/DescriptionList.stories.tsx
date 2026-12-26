import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DescriptionList } from './DescriptionList';
import { Chip } from '../Chip/Chip';

import { ContractPage, example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
import descriptionListContract from './DescriptionList.contract.md?raw'
const FACTS = [
  { label: 'Status', value: 'Published' },
  { label: 'Author', value: 'Bex' },
  { label: 'Date', value: '4 June 2026' },
  { label: 'Reading time', value: '5 min' },
];

const meta: Meta<typeof DescriptionList> = {
  title: 'Components/DescriptionList',
  component: DescriptionList,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    layout: { control: 'select', options: ['stacked', 'cells', 'rows'] },
    columns: { control: 'select', options: [1, 2] },
    ruled: { control: 'boolean' },
    className: noControl('Extra class on the outermost element.'),
    items: examples({ 'Four items': FACTS, 'Two items': FACTS.slice(0, 2) }, 'The pairs: label and value each. A value can be text or components.'),
  },
};

export default meta;
type Story = StoryObj<typeof DescriptionList>;

export const Default: Story = {
  args: {
    items: example('Four items'),
    columns: 1,
  },
};

/** Ruled, two columns: chips, chip and text, and an odd last item across the full width. */
export const Ruled: Story = {
  render: () => (
    <DescriptionList
      columns={2}
      ruled
      items={[
        {
          label: 'Status',
          value: <Chip variant="badge" color="pink" label="Evergreen" />,
        },
        {
          label: 'Related Terms',
          value: (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <Chip variant="tag" label="knowledge graph" />
              <Chip variant="tag" label="counterfactual" />
            </div>
          ),
        },
        {
          label: 'Used In',
          value: (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <Chip variant="tag" size="sm" label="Page" />
              <span>About</span>
            </div>
          ),
        },
        {
          label: 'Related Content',
          value: (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <Chip variant="tag" size="sm" label="Node" />
              <span>Visualizing the Knowledge Graph</span>
            </div>
          ),
        },
        {
          label: 'Sources',
          value: 'Merriam-Webster, "node"; Oxford English Dictionary, "node, n."',
        },
      ]}
    />
  ),
};

/** Cells: a label header over each value, in a grid that wraps. */
export const Cells: Story = {
  args: {
    layout: 'cells',
    items: [
      { label: 'Author', value: 'Bex' },
      { label: 'Type', value: <a href="#type" style={{ color: 'inherit' }}>Article</a> },
      { label: 'Status', value: 'Evergreen' },
      { label: 'Published', value: 'Feb 28 2026' },
    ],
  },
};

/** Rows: a label column beside each value, two across where they fit; a label can be a link. */
export const Rows: Story = {
  args: {
    layout: 'rows',
    items: [
      { id: 'tools', label: <a href="#tools" style={{ color: 'inherit' }}>Tools</a>, value: <Chip variant="tag" size="sm" label="Figma" /> },
      { label: 'Category', value: <Chip variant="tag" size="sm" label="Design Systems" /> },
    ],
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Ruled, Cells, Rows })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="DescriptionList" contract={descriptionListContract} />,
};
