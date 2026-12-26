import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import Form from './Form'

import { example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
/** @type {import('./Form').FieldSchema[]} */
const contactFields = [
  { name: 'name',    label: 'Name',    type: 'text',  required: true,  autoComplete: 'name' },
  { name: 'email',   label: 'Email',   type: 'email', required: true,  autoComplete: 'email' },
  { name: 'message', label: 'Message', type: 'textarea', required: true },
]

/** @type {import('./Form').FieldSchema[]} */
const singleEmailField = [
  { name: 'email', label: 'Email address', type: 'email', required: true, autoComplete: 'email' },
]

const meta = {
  title: 'Patterns/Form',
  component: Form,
  tags: ['autodocs'],
  args: { onSubmit: fn(async () => {}) },
  argTypes: {
    fields: examples({ 'One field': singleEmailField, 'Several fields': contactFields }, 'The fields, in order: name, label, type and whether each is required'),
    onSubmit: noControl('Called with the values once every required field is filled'),
  },
}
export default meta

/** Default, one form driven by the Controls: change `fields` and `submitLabel`. */
export const Default = { args: { fields: example('One field'), submitLabel: 'Subscribe' } }

/** Several fields: text, email and textarea, each marked as required. */
// #508: every required field says so in its label and on its control before anything is submitted.
export const SeveralFields = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const name of ['Name', 'Email', 'Message']) {
      await expect(canvas.getByRole('textbox', { name })).toBeRequired()
      await expect(canvas.getByText(name, { selector: 'label' })).toHaveTextContent(`${name} *`)
    }
  },
  args: {
    fields: example('Several fields'),
    submitLabel: 'Send message',
  },
}

/** Submitted: an empty required field shows an error, then a filled form shows the success message. */
// #50 Phase 1: submitting an empty required field shows an error and does not call onSubmit;
// a filled form calls onSubmit with its values and shows the success message.
export const Submitted = {
  args: {
    fields: example('One field'),
    submitLabel: 'Subscribe',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Subscribe' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent('Email address is required')
    await expect(args.onSubmit).not.toHaveBeenCalled()

    await userEvent.type(canvas.getByLabelText(/Email address/), 'bex@sugartown.io')
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: 'Subscribe' }))
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledWith({ email: 'bex@sugartown.io' }))
    await expect(await canvas.findByRole('status')).toHaveTextContent('Message sent')
  },
}

// #353: the file's one Chromatic snapshot, built from the stories above.
// Submitted needs its play function, so SubmitStates below captures it.
export const Snapshot = snapshotStory(meta, { Default, SeveralFields })

// Form holds its error and success states internally, so only a play function reaches them, and
// snapshotStory does not run play. This second snapshot (allowlisted) shows both after submitting.
export const SubmitStates = {
  name: 'Submit states (Chromatic)',
  tags: ['!autodocs'],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <section data-testid="error-state">
        <Form fields={singleEmailField} submitLabel="Subscribe" onSubmit={async () => {}} />
      </section>
      <section data-testid="success-state">
        {/* Its own field name, so the two forms' input ids do not collide. */}
        <Form fields={[{ ...singleEmailField[0], name: 'subscribeEmail' }]} submitLabel="Subscribe" onSubmit={async () => {}} />
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const errorForm = within(canvasElement.querySelector('[data-testid="error-state"]'))
    await userEvent.click(errorForm.getByRole('button', { name: 'Subscribe' }))
    await expect(errorForm.getByRole('alert')).toHaveTextContent('Email address is required')

    const okForm = within(canvasElement.querySelector('[data-testid="success-state"]'))
    await userEvent.type(okForm.getByLabelText(/Email address/), 'bex@sugartown.io')
    await userEvent.click(okForm.getByRole('button', { name: 'Subscribe' }))
    await expect(await okForm.findByRole('status')).toHaveTextContent('Message sent')
  },
}
