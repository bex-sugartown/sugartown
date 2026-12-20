import React, { Fragment } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import Checkbox from './Checkbox'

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
    id: { control: 'text' },
    className: { control: 'text' },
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

export const Checked: Story = {
  render: () => <Checkbox label="Checked by default" defaultChecked />,
}

export const Disabled: Story = {
  render: () => <Checkbox label="Disabled unchecked" disabled />,
}

export const DisabledChecked: Story = {
  name: 'Disabled + checked',
  render: () => <Checkbox label="Disabled checked" disabled defaultChecked />,
}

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
