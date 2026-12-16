import {defineBlueprint, defineDocumentFunction} from '@sanity/blueprints'
import {TIMESTAMPED_TYPES} from './plugins/timestampedTypes'

/**
 * ST-204: Sanity Functions for this project. Deployed with `npx sanity blueprints deploy` from apps/studio
 * (Phase 4 of #204 is the first deploy, behind Bex's approval of the test run).
 *
 * stamp-ai-image runs only on a draft where an image's stampRequestedAt is newer than its stampedAt.
 * Ordinary edits never match, and the Function's own write sets stampedAt, so it does not re-trigger.
 * The paths are every image type that spreads aiImageFields (count of 2026-12-01). `count()` is nested
 * inside a sections filter on purpose: a flattened `sections[].content[][...]` counts one null per
 * section and matches every document.
 */
const PENDING = 'stampRequestedAt > coalesce(stampedAt, "")'
const pendingAt = (img: string) => `${img}.stampRequestedAt > coalesce(${img}.stampedAt, "")`

const STAMP_FILTER = [
  `_id in path("drafts.**")`,
  `(${[
    `count(sections[${pendingAt('backgroundImage')}]) > 0`,
    `count(sections[count(content[${PENDING}]) > 0]) > 0`,
    `count(sections[count(cards[${pendingAt('image')}]) > 0]) > 0`,
    `count(sections[count(images[${PENDING}]) > 0]) > 0`,
    pendingAt('seo.openGraph.image'),
    pendingAt('defaultOgImage'),
  ].join(' || ')})`,
].join(' && ')

// The types that carry updatedAt: one list, shared with plugins/autoTimestamps.ts.
const UPDATED_AT_FILTER = `_type in [${TIMESTAMPED_TYPES.map((t) => `"${t}"`).join(', ')}]`

export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: 'stamp-ai-image',
      src: 'functions/stamp-ai-image',
      timeout: 60,
      memory: 1,
      event: {
        // 'create' too: confirming on a published document with no draft creates the draft.
        on: ['create', 'update'],
        includeDrafts: true,
        filter: STAMP_FILTER,
        projection: '{_id}',
        resource: {type: 'dataset', id: 'poalmzla.production'},
      },
    }),
    // #345: updatedAt follows the last publish however it happened. A patch is an update, not a
    // publish, so the Function's own write does not trigger it again.
    defineDocumentFunction({
      name: 'stamp-updated-at',
      src: 'functions/stamp-updated-at',
      timeout: 30,
      memory: 1,
      event: {
        on: ['publish'],
        filter: UPDATED_AT_FILTER,
        projection: '{_id}',
        resource: {type: 'dataset', id: 'poalmzla.production'},
      },
    }),
  ],
})

export {STAMP_FILTER, UPDATED_AT_FILTER}
