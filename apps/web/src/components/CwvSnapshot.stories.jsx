import CwvSnapshot from './CwvSnapshot'
import { snapshotStory } from '@sugartown/storybook-docs'

/**
 * ## CwvSnapshot
 *
 * §04 Site performance on /platform/governance: a Lab row (four Lighthouse score rings and LCP,
 * CLS, TBT) and a Field row (LCP, CLS, INP at p75 from real visitors), with a mobile/desktop
 * toggle. Data comes from `stats.perfSnapshot`; in Storybook that is the fixed fixture in
 * apps/storybook/.storybook/mocks/stats.json, dated 2026-01-01 so the out-of-date label is
 * always shown and the snapshot never drifts with the calendar.
 */
const meta = {
  title: 'Patterns/CwvSnapshot',
  component: CwvSnapshot,
  tags: ['autodocs'],
  // ScoreRing counts up when it scrolls into view; rings below the fold never do in a
  // full-page capture. Reduced motion shows the final score at once.
  parameters: { layout: 'padded', chromatic: { prefersReducedMotion: 'reduce' } },
  argTypes: {
    section: {
      control: 'object',
      description: 'The section block: defaultFormFactor ("mobile" or "desktop") and cwvUrl, the page the figures belong to.',
    },
  },
}
export default meta

/** Default, one CwvSnapshot driven by the Controls: try defaultFormFactor and cwvUrl in the section object. */
export const Default = { args: { section: { defaultFormFactor: 'desktop', cwvUrl: 'https://sugartown.io' } } }

/** Mobile: field sample under the minimum, so the low-sample note shows. */
export const Mobile = { args: { section: { defaultFormFactor: 'mobile', cwvUrl: 'https://sugartown.io' } } }

/** Edge case: a URL with no Lighthouse run shows the data-unavailable state. */
export const NoLabRun = { args: { section: { defaultFormFactor: 'desktop', cwvUrl: 'https://sugartown.io/not-measured' } } }

export const Snapshot = snapshotStory(meta, { Default, Mobile, NoLabRun }, { gap: 56 })
