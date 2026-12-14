import DraftBadge from './DraftBadge'
import { snapshotStory } from '@sugartown/storybook-docs'

/**
 * ## DraftBadge
 *
 * Amber "Draft" chip shown in preview mode on a draft-only document, or on a published one with
 * pending draft changes. Outside preview mode, and on a document with no draft, it renders nothing.
 * These stories switch the Storybook contentState mock into preview mode and back.
 */
const meta = {
  title: 'Patterns/DraftBadge',
  component: DraftBadge,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  beforeEach: () => {
    window.__STORYBOOK_PREVIEW_MODE__ = true
    return () => { delete window.__STORYBOOK_PREVIEW_MODE__ }
  },
}
export default meta

/** A document that exists only as a draft (`drafts.` id). */
export const DraftOnly = { args: { docId: 'drafts.article-1' } }

/** A published document with unpublished changes (`_hasDraft`). */
export const PendingChanges = { args: { docId: 'article-1', hasDraft: true } }

/** Edge case: published with no pending changes renders nothing. */
export const Published = { args: { docId: 'article-1', hasDraft: false } }

export const Snapshot = snapshotStory(meta, { DraftOnly, PendingChanges, Published })
