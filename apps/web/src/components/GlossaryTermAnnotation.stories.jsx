import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import { expect, userEvent, within, waitFor } from 'storybook/test'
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
    React.createElement('div', { style: { maxWidth: 560, paddingTop: 180 } }, React.createElement(StoryFn)))
}

const TERM = {
  term: 'Design token',
  abbreviation: 'token',
  slug: 'design-token',
  definitionPreview: [{ _type: 'block', children: [{ _type: 'span', text: 'A named value, such as a colour or a spacing step, that components read instead of a raw number.' }] }],
}

const Paragraph = ({ value, label = 'design tokens' }) => (
  <p>
    Every colour on the site comes from{' '}
    <GlossaryTermAnnotation value={value}>{label}</GlossaryTermAnnotation>
    , so a theme is one file.
  </p>
)

const meta = {
  title: 'Patterns/GlossaryTermAnnotation',
  component: GlossaryTermAnnotation,
  tags: ['autodocs'],
  // #364: pink link text fails AA contrast; axe reports it as todo until that lands.
  parameters: { layout: 'padded', a11y: { test: 'todo' } },
  decorators: [withRouter],
  render: (args) => <Paragraph value={args.value} />,
}
export default meta

/** First occurrence on the page: renders as `<dfn>`. */
export const FirstOccurrence = { args: { value: { term: TERM, _firstOccurrence: true } } }

/** A later occurrence: a plain linked span. */
export const LaterOccurrence = { args: { value: { term: TERM } } }

/** Edge case: no slug, so plain text with no link or popover. */
export const NoSlug = { args: { value: { term: { ...TERM, slug: undefined } } } }

/** Snapshot: hover opens the popover, which is what VRT needs to see. */
export const Snapshot = {
  name: 'Snapshot (Chromatic)',
  tags: ['!autodocs'],
  args: FirstOccurrence.args,
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /design tokens/i })
    await userEvent.hover(link)
    await waitFor(() => expect(document.body.textContent).toContain('A named value'))
  },
}
