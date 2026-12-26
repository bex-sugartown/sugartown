import React, { Fragment } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { ContractPage, noControl } from '@sugartown/storybook-docs'
import Checkbox from './Checkbox'
import checkboxContract from './Checkbox.contract.md?raw'

const meta: Meta = {
  title: 'Components/Form/Checkbox',
  component: Checkbox,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pink Moon checkbox. Matches FilterBar .optionCheckbox contract. Sharp corners, brand-primary fill on checked.',
      },
    },
  },
  // defaultChecked only applies on mount, so remount when the Control changes it.
  decorators: [(Story, ctx) => <Fragment key={String(ctx.args.defaultChecked)}><Story /></Fragment>],
  argTypes: {
    label: { control: 'text', description: 'Text beside the box.' },
    id: noControl('Links the control to its label. Made up when left out.'),
    className: noControl('Extra class on the outermost element.'),
    disabled: { control: 'boolean' },
    defaultChecked: { control: 'boolean', description: 'Checked at the start (uncontrolled).' },
  },
}
export default meta
type Story = StoryObj

/** Default, one Checkbox driven by the Controls: try the label, disabled and defaultChecked. */
export const Default: Story = {
  args: { label: 'Enable notifications' },
}

/** Ticked: the box is filled pink with a white tick. */
export const Checked: Story = {
  render: () => <Checkbox label="Checked by default" defaultChecked />,
}

/** Disabled: the box is at half opacity and cannot be ticked. */
export const Disabled: Story = {
  render: () => <Checkbox label="Disabled unchecked" disabled />,
}

/** Disabled and ticked: half opacity over the filled box. */
export const DisabledChecked: Story = {
  name: 'Disabled + checked',
  render: () => <Checkbox label="Disabled checked" disabled defaultChecked />,
}

/** Group: several boxes, any number of them ticked. */
export const Group: Story = {
  name: 'Checkbox group',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Checkbox label="Articles" defaultChecked />
      <Checkbox label="Case studies" />
      <Checkbox label="Knowledge graph nodes" />
    </div>
  ),
}

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Checkbox label="Default" />
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Disabled" disabled />
      <Checkbox label="Disabled checked" disabled defaultChecked />
    </div>
  ),
}

/** The contract, rendered from Checkbox.contract.md. Not a snapshot. */
export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Checkbox" contract={checkboxContract} />,
}
