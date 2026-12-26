import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import TrustReportSection from './TrustReportSection'
// @ts-expect-error -- Storybook aliases lib/sanity to .storybook/mocks/sanity.js, which adds both names
import { __setClientFetch, __resetClientFetch } from '../lib/sanity'
import { example, examples, snapshotStory } from '@sugartown/storybook-docs'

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
  parameters: { layout: 'padded', chromatic: { prefersReducedMotion: 'reduce' } },
  decorators: [withRouter],
  argTypes: {
    section: examples({
      'One report': { heading: 'Design system', reports: ['design-system-stats'] },
      'Several reports': { heading: 'Trust report', reports: ['recent-releases', 'recently-shipped', 'mini-releases', 'design-system-stats'] },
      'CWV report': { heading: 'Site performance', reports: ['cwv-snapshot'] },
    }, 'The heading, and which reports to draw'),
  },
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

/** Default, one report under a plain h2, driven by the Controls: `section` picks the reports. */
export const Default = { args: { section: example('One report') } }

/** Several reports in one section, each under its own label; recently shipped always first. */
export const MultipleReports = { args: { section: example('Several reports') } }

/** A single CWV report: SectionLabel with the "Lab · measured" kicker. */
export const CwvOnly = { args: { section: example('CWV report') } }

export const Snapshot = snapshotStory(meta, { Default, MultipleReports, CwvOnly }, { gap: 64 })
