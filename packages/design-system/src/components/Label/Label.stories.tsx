import type { Meta, StoryObj } from '@storybook/react';
import { Label } from './Label';
import { ContractPage, noControl, snapshotStory } from '@sugartown/storybook-docs';
import labelContract from './Label.contract.md?raw';

const meta: Meta<typeof Label> = {
  title: 'Components/Form/Label',
  component: Label,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    children: { control: 'text', description: 'The text.' },
    className: noControl('Extra class on the outermost element.'),
    htmlFor: noControl('The id of the control it names.'),
  },
};
export default meta;
type Story = StoryObj<typeof Label>;

/** Default, one Label driven by the Controls: try required and children. */
export const Default: Story = {
  args: { htmlFor: 'email', children: 'Email address' },
};

/** Required: a pink star after the text. */
export const Required: Story = {
  args: { htmlFor: 'email', required: true, children: 'Email address' },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Required })

/** The contract, rendered from Label.contract.md. Not a snapshot. */
export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Label" contract={labelContract} />,
};
