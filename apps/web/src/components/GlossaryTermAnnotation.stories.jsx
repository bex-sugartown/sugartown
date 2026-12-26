import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import { expect, userEvent, within, waitFor } from 'storybook/test'
import { example, examples } from '@sugartown/storybook-docs'
import GlossaryTermAnnotation from './GlossaryTermAnnotation'

/**
 * ## GlossaryTermAnnotation
 *
 * Portable Text mark for a glossary term: the term links to its glossary page, and hovering or
 * focusing it opens a popover with the term, its abbreviation and a short definition. The first
 * occurrence on a page renders as `<dfn>`. A term reference with no slug renders plain text.
 */
function withRouter(StoryFn) {
  return React.createElement(MemoryRouter, null,
    <div style={{ maxWidth: 560, paddingTop: 180 }}>
      <p>Every colour on the site comes from {React.createElement(StoryFn)}, so a theme is one file.</p>
    </div>)
}

const TERM = {
  term: 'Design token',
  abbreviation: 'token',
  slug: 'design-token',
  definitionPreview: [{ _type: 'block', children: [{ _type: 'span', text: 'A named value, such as a colour or a spacing step, that components read instead of a raw number.' }] }],
}

const meta = {
  title: 'Patterns/GlossaryTermAnnotation',
  component: GlossaryTermAnnotation,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [withRouter],
  args: { children: 'design tokens' },
  argTypes: {
    value: examples({
      'First use': { term: TERM, _firstOccurrence: true },
      'Later use': { term: TERM },
      'No slug': { term: { ...TERM, slug: undefined } },
    }, 'The glossary term, and whether this is its first use on the page'),
    children: { control: 'text', description: 'The words the term is attached to' },
  },
}
export default meta

/** Default, one first use of a term, rendered as `<dfn>` and driven by the Controls: change `value` and the words. */
export const Default = { args: { value: example('First use') } }

/** A later occurrence: a plain linked span. */
export const LaterOccurrence = { args: { value: example('Later use') } }

/** Edge case: no slug, so plain text with no link or popover. */
export const NoSlug = { args: { value: example('No slug') } }

/** Snapshot: hover opens the popover, which is what VRT needs to see. */
export const Snapshot = {
  name: 'Snapshot (Chromatic)',
  tags: ['!autodocs'],
  args: Default.args,
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /design tokens/i })
    await userEvent.hover(link)
    await waitFor(() => expect(document.body.textContent).toContain('A named value'))
  },
}
