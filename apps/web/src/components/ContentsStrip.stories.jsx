import React from 'react'
import ContentsStrip from './ContentsStrip'
import { snapshotStory, captureWidth } from '@sugartown/storybook-docs'

/**
 * ## ContentsStrip
 *
 * Sticky chip that opens the sidebar drawer below the sidebar's breakpoint (PageSidebar,
 * PlatformSidebar). It is fixed under the header and hidden at and above the breakpoint, so these
 * stories render at 375px. Each story contains the fixed strip in its own frame (a transformed
 * box), so the open and closed states can sit in one snapshot.
 *
 * On the Docs page each story renders in its own iframe (`docs.story.inline: false`). Inline, the
 * story shares the docs page's viewport, which is wider than 1024px on a desktop, so the
 * breakpoint media query hides the strip and the frame looks empty. The iframe is as wide as
 * the docs column, which is below the breakpoint.
 */
function inFrame(StoryFn) {
  return React.createElement('div', { style: { transform: 'translateZ(0)', height: 150 } }, React.createElement(StoryFn))
}

const meta = {
  title: 'Patterns/ContentsStrip',
  component: ContentsStrip,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    chromatic: { viewports: [captureWidth('mobile375')] },
    docs: { story: { inline: false, iframeHeight: 200 } },
  },
  globals: { viewport: { value: 'mobile375' } },
  args: { label: 'Contents', onOpen: () => {} },
}
export default meta

export const Closed = { args: { open: false }, decorators: [inFrame] }

/** Open: the chip shows its active state while the drawer is up. */
export const Open = { args: { open: true }, decorators: [inFrame] }

/** Edge case: a long label. */
export const LongLabel = { args: { open: false, label: 'On this page: governance and trust signals' }, decorators: [inFrame] }

export const Snapshot = snapshotStory(meta, { Closed, Open, LongLabel })
