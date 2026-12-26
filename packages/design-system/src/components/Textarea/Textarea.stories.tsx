import type React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from 'storybook/test';
import { Textarea } from './Textarea';

import { ContractPage, noControl, snapshotStory } from '@sugartown/storybook-docs'
import textareaContract from './Textarea.contract.md?raw'
// Textarea has no label of its own: in use it sits inside Field, which supplies one. A bare
// Textarea story would fail the axe 'label' rule (#50), so each story gets a visually hidden
// label, which changes nothing on screen.
const visuallyHidden: React.CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
  overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0,
};

const meta: Meta<typeof Textarea> = {
  title: 'Components/Form/Textarea',
  component: Textarea,
  argTypes: {
    id: noControl('Links the control to its label, and to helper or error text.'),
    name: noControl("The field's name when the form is submitted."),
    'aria-describedby': noControl('The ids of the helper and error text.'),
    onChange: noControl('Called on every edit.'),
    onBlur: noControl('Called when focus leaves the control.'),
  },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { onChange: fn(), onBlur: fn() },
  decorators: [
    (Story, context) => context.name === 'Contract' ? <Story /> : (
      <>
        <label htmlFor={context.args.id} style={visuallyHidden}>{context.name}</label>
        <Story />
      </>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  args: { id: 'message', placeholder: 'Write your message…' },
};

export const WithValue: Story = {
  args: { id: 'message', rows: 6, defaultValue: 'Some existing content here.' },
};

export const ErrorState: Story = {
  args: { id: 'message', hasError: true, defaultValue: 'Invalid content' },
};

export const Disabled: Story = {
  args: { id: 'message', disabled: true, defaultValue: 'Cannot edit this' },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, WithValue, ErrorState, Disabled })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Textarea" contract={textareaContract} />,
};
