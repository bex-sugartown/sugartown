import type { Meta, StoryObj } from '@storybook/react';
import { ErrorMessage } from './ErrorMessage';
import { ContractPage, noControl, snapshotStory } from '@sugartown/storybook-docs';
import errorMessageContract from './ErrorMessage.contract.md?raw';

const meta: Meta<typeof ErrorMessage> = {
  title: 'Components/Form/ErrorMessage',
  component: ErrorMessage,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    children: { control: 'text', description: 'The text.' },
    className: noControl('Extra class on the outermost element.'),
    id: noControl('The control points at this id with aria-describedby.'),
  },
};
export default meta;
type Story = StoryObj<typeof ErrorMessage>;

/** Default, one ErrorMessage driven by the Controls: edit children. */
export const Default: Story = {
  args: { id: 'email-error', children: 'Please enter a valid email address.' },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default })

/** The contract, rendered from ErrorMessage.contract.md. Not a snapshot. */
export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="ErrorMessage" contract={errorMessageContract} />,
};
