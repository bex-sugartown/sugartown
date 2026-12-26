import React, { Fragment } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { ContractPage, noControl } from '@sugartown/storybook-docs'
import Radio from './Radio'
import radioContract from './Radio.contract.md?raw'

const meta: Meta = {
  title: 'Components/Form/Radio',
  component: Radio,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pink Moon radio button. Circular, focus-ring border + dot on checked. Group via shared `name` prop.',
      },
    },
  },
  // defaultChecked only applies on mount, so remount when the Control changes it.
  decorators: [(Story, ctx) => <Fragment key={String(ctx.args.defaultChecked)}><Story /></Fragment>],
  argTypes: {
    label: { control: 'text', description: 'Text beside the radio.' },
    id: noControl('Links the control to its label. Made up when left out.'),
    name: { control: 'text', description: 'Radios sharing a name form a group.' },
    className: noControl('Extra class on the outermost element.'),
    disabled: { control: 'boolean' },
    defaultChecked: { control: 'boolean', description: 'Checked at the start (uncontrolled).' },
  },
}
export default meta
type Story = StoryObj

/** Default, one Radio driven by the Controls: try the label, name, disabled and defaultChecked. */
export const Default: Story = {
  args: { label: 'Option A', name: 'demo' },
}

/** Chosen: a dot in the middle, with a border to match. */
export const Checked: Story = {
  render: () => <Radio label="Selected" name="checked-demo" defaultChecked />,
}

/** Disabled: the button is at half opacity and cannot be chosen. */
export const Disabled: Story = {
  render: () => <Radio label="Disabled" name="disabled-demo" disabled />,
}

/** Group: radios with one name, where choosing one clears the others. */
export const Group: Story = {
  name: 'Radio group',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Radio label="Light" name="theme" defaultChecked />
      <Radio label="Dark" name="theme" />
      <Radio label="System" name="theme" />
    </div>
  ),
}

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Radio label="Unchecked" name="snap" />
      <Radio label="Checked" name="snap-b" defaultChecked />
      <Radio label="Disabled" name="snap-c" disabled />
    </div>
  ),
}

/** The contract, rendered from Radio.contract.md. Not a snapshot. */
export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Radio" contract={radioContract} />,
}
