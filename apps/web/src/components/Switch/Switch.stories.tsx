import React, { Fragment } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { ContractPage, noControl } from '@sugartown/storybook-docs'
import Switch from './Switch'
import switchContract from './Switch.contract.md?raw'

const meta: Meta = {
  title: 'Components/Form/Switch',
  component: Switch,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pink Moon toggle switch. Sharp track (34×18px), square knob. Layout: label left, switch right. Optional mono hint line.',
      },
    },
  },
  // defaultChecked only applies on mount, so remount when the Control changes it.
  decorators: [(Story, ctx) => <Fragment key={String(ctx.args.defaultChecked)}><Story /></Fragment>],
  argTypes: {
    label: { control: 'text', description: 'Text on the left.' },
    hint: { control: 'text', description: 'Optional mono hint line under the label.' },
    className: noControl('Extra class on the outermost element.'),
    disabled: { control: 'boolean' },
    defaultChecked: { control: 'boolean', description: 'On at the start (uncontrolled).' },
  },
}
export default meta
type Story = StoryObj

/** Default, one Switch driven by the Controls: try the label, hint, disabled and defaultChecked. */
export const Default: Story = {
  args: { label: 'Dark mode' },
}

/** On: the track is filled and the knob is on the right. */
export const On: Story = {
  render: () => <Switch label="Notifications" defaultChecked />,
}

/** With a hint: a smaller line under the label. */
export const WithHint: Story = {
  name: 'With hint',
  render: () => <Switch label="Auto-save" hint="Saves every 30 seconds" />,
}

/** Disabled: the track is at half opacity and cannot be turned. */
export const Disabled: Story = {
  render: () => <Switch label="Disabled off" disabled />,
}

/** Disabled and on: half opacity over the filled track. */
export const DisabledOn: Story = {
  name: 'Disabled + on',
  render: () => <Switch label="Disabled on" disabled defaultChecked />,
}

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '280px' }}>
      <Switch label="Off" />
      <Switch label="On" defaultChecked />
      <Switch label="With hint" hint="Saves every 30s" defaultChecked />
      <Switch label="Disabled" disabled />
      <Switch label="Disabled on" disabled defaultChecked />
    </div>
  ),
}

/** The contract, rendered from Switch.contract.md. Not a snapshot. */
export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Switch" contract={switchContract} />,
}
