import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { Field } from './Field';
import { Input } from '../Input/Input';
import { Textarea } from '../Textarea/Textarea';

import { ContractPage, snapshotStory } from '@sugartown/storybook-docs'
import fieldContract from './Field.contract.md?raw'
const meta: Meta<typeof Field> = {
  title: 'Components/Form/Field',
  component: Field,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    label: { control: 'text', description: 'Label text.' },
    htmlFor: { control: 'text', description: "Must match the control's id." },
    helperText: { control: 'text', description: 'Guidance text below the control.' },
    errorMessage: { control: 'text', description: 'Validation error, shown below the helper text.' },
    required: { control: 'boolean' },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
};
export default meta;
type Story = StoryObj<typeof Field>;

/** Default, one field driven by the Controls: try `label`, `helperText`, `errorMessage` and `required`. */
export const Default: Story = {
  args: {
    label: 'Email address',
    htmlFor: 'email',
    children: <Input id="email" type="email" placeholder="bex@sugartown.io" />,
  },
};

// #508: `required` marks the control as well as the label, and the star stays out of the control's name.
export const Required: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email address' });
    await expect(input).toBeRequired();
  },
  render: () => (
    <Field label="Email address" htmlFor="email" required>
      <Input id="email" type="email" placeholder="bex@sugartown.io" />
    </Field>
  ),
};

// #50 Phase 1: the label names the control, and helper and error text are announced through aria-describedby.
export const WithHelper: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Email address');
    await userEvent.click(canvas.getByText('Email address'));
    await expect(input).toHaveFocus();
    await expect(input).toHaveAccessibleDescription('We will never share your email.');
  },
  render: () => (
    <Field label="Email address" htmlFor="email" helperText="We will never share your email.">
      <Input id="email" type="email" placeholder="bex@sugartown.io" />
    </Field>
  ),
};

export const WithError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toHaveTextContent('Please enter a valid email address.');
    await expect(canvas.getByLabelText('Email address')).toHaveAttribute('aria-invalid', 'true');
  },
  render: () => (
    <Field label="Email address" htmlFor="email" errorMessage="Please enter a valid email address.">
      <Input id="email" type="email" defaultValue="not-valid" />
    </Field>
  ),
};

// #508: the control's own aria-describedby (a hidden note here) is kept, ahead of the help and the error.
export const WithHelperAndError: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText('Email address')).toHaveAccessibleDescription(
      'Work or personal. We will never share your email. Please enter a valid email address.',
    );
  },
  render: () => (
    <>
      <Field
        label="Email address"
        htmlFor="email"
        helperText="We will never share your email."
        errorMessage="Please enter a valid email address."
      >
        <Input id="email" type="email" defaultValue="not-valid" aria-describedby="email-note" />
      </Field>
      <span id="email-note" hidden>Work or personal.</span>
    </>
  ),
};

export const TextareaField: Story = {
  render: () => (
    <Field label="Message" htmlFor="message" helperText="Max 500 characters.">
      <Textarea id="message" placeholder="Write your message…" rows={4} />
    </Field>
  ),
};

export const DisabledField: Story = {
  render: () => (
    <Field label="Username" htmlFor="username">
      <Input id="username" disabled defaultValue="bex" />
    </Field>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Required, WithHelper, WithError, WithHelperAndError, TextareaField, DisabledField })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Field" contract={fieldContract} />,
};
