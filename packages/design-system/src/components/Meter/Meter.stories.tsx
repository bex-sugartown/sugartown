import type { Meta, StoryObj } from '@storybook/react';
import { ContractPage, example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs';
import { Meter } from './Meter';
import meterContract from './Meter.contract.md?raw';

const LAYERS = [
  { label: 'Primitive', value: 131, color: 'var(--st-color-accent)' },
  { label: 'Semantic', value: 29, color: 'var(--st-color-seafoam)' },
  { label: 'Component', value: 472, color: 'var(--st-color-violet)' },
];

const meta: Meta<typeof Meter> = {
  title: 'Components/Meter',
  component: Meter,
  argTypes: {
    segments: examples({ None: undefined, 'Three parts': LAYERS }, 'Splits a total into named parts: label, value and color each. Used in place of value.'),
    className: noControl('Extra class on the outermost element.'),
  },
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof Meter>;

/** Default, one single-value meter driven by the Controls: try `value`, `min`, `max` and `showValue`. */
export const Default: Story = {
  args: {
    value: 65,
    label: 'Completion',
  },
};

/** With value, the percentage drawn as text under the bar. */
export const WithValue: Story = {
  args: {
    value: 42,
    label: 'Progress',
    showValue: true,
  },
};

/** Full, a value at the top of its range. */
export const Full: Story = {
  args: {
    value: 100,
    label: 'Complete',
    showValue: true,
  },
};

/** Empty, a value at the bottom of its range. */
export const Empty: Story = {
  args: {
    value: 0,
    label: 'Not started',
    showValue: true,
  },
};

/** Custom range, a value read against its own `min` and `max`. */
export const CustomRange: Story = {
  args: {
    value: 7,
    min: 0,
    max: 10,
    label: 'Score',
    showValue: true,
  },
};

/** Segmented, a total split into named parts with `segments`; the legend is always drawn. */
export const Segmented: Story = {
  args: {
    label: 'Tokens by layer',
    segments: example('Three parts'),
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, WithValue, Full, Empty, CustomRange, Segmented });

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Meter" contract={meterContract} />,
};
