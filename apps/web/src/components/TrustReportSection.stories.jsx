import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import TrustReportSection from './TrustReportSection'
import { __setClientFetch, __resetClientFetch } from '../lib/sanity'
import { snapshotStory } from '@sugartown/storybook-docs'

/**
 * ## TrustReportSection
 *
 * Page section that renders one or more trust reports: recently shipped, recent releases,
 * mini-releases, design system stats and the CWV snapshot. Release and DS figures come from the
 * fixed Storybook stats fixture; the latest article and node come from a mocked Sanity fetch.
 */
function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const LATEST = {
  article: { _type: 'article', title: 'Badges, chips and tags', slug: 'badges-chips-tags', publishedAt: '2026-01-01', category: { title: 'Design Systems' } },
  node: { _type: 'node', title: 'Tokens all the way down', slug: 'tokens', publishedAt: '2026-01-01', category: { title: 'Engineering & DX' } },
}

const meta = {
  title: 'Patterns/TrustReportSection',
  component: TrustReportSection,
  tags: ['autodocs'],
  // ScoreRing counts up when it scrolls into view; rings below the fold never do in a
  // full-page capture. Reduced motion shows the final score at once.
  // #364: pink link text fails AA contrast; axe reports it as todo until that lands.
  parameters: { layout: 'padded', chromatic: { prefersReducedMotion: 'reduce' }, a11y: { test: 'todo' } },
  decorators: [withRouter],
  beforeEach: () => {
    __setClientFetch((query) => {
      if (query.includes('"releaseNote"')) return Promise.resolve([])
      if (query.includes('"article"')) return Promise.resolve(LATEST.article)
      if (query.includes('"node"')) return Promise.resolve(LATEST.node)
      return Promise.resolve(null)
    })
    return __resetClientFetch
  },
}
export default meta

/** Several reports in one section, each under its own label; recently shipped always first. */
export const MultipleReports = {
  args: { section: { heading: 'Trust report', reports: ['recent-releases', 'recently-shipped', 'mini-releases', 'design-system-stats'] } },
}

/** A single CWV report: SectionLabel with the "Lab · measured" kicker. */
export const CwvOnly = { args: { section: { heading: 'Site performance', reports: ['cwv-snapshot'] } } }

/** A single report of another kind: plain h2 heading. */
export const DesignSystemOnly = { args: { section: { heading: 'Design system', reports: ['design-system-stats'] } } }

export const Snapshot = snapshotStory(meta, { MultipleReports, CwvOnly, DesignSystemOnly }, { gap: 64 })
