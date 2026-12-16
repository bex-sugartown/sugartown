/**
 * #345: set updatedAt on the published document whenever a timestamped type is published, by any
 * route (Studio, the Sanity MCP publish_documents tool, @sanity/client scripts).
 *
 * Trigger (sanity.blueprint.ts): the `publish` event for node, article, caseStudy and page.
 * It writes only `updatedAt` and, if empty, `publishedAt`, and only to the published document. Sanity
 * fires `publish` on any create or update of that document, so its own write re-triggers it; the
 * handler skips an `updatedAt` set under 30s ago (#378). It never publishes and never writes a draft.
 * Studio's own Publish action also stamps updatedAt on the draft (autoTimestamps.ts); this
 * overwrites it a moment later with the same meaning, so Studio behaviour is unchanged.
 */
import {createClient} from '@sanity/client'
import {documentEventHandler} from '@sanity/functions'

const API_VERSION = '2025-05-01'

export const publishedId = (id) => String(id).replace(/^drafts\./, '')

/**
 * Patch updatedAt onto the published document, and publishedAt when it is empty (#374), the same
 * rule as Studio's Publish action: never overwrite a date an author chose.
 * `client` needs patch(id).set().setIfMissing().commit().
 */
export async function stampUpdatedAt(client, id, now = new Date().toISOString()) {
  const target = publishedId(id)
  await client.patch(target).set({updatedAt: now}).setIfMissing({publishedAt: now}).commit()
  return {id: target, updatedAt: now}
}

// #378: Sanity blocked this Function as recursive, so its own write must not run it again.
// A document stamped within this window was stamped by this Function a moment ago.
export const RECENT_MS = 30_000

export function stampedRecently(updatedAt, now = Date.now()) {
  const t = Date.parse(updatedAt)
  return Number.isFinite(t) && now - t >= 0 && now - t < RECENT_MS
}

export const handler = documentEventHandler(async ({context, event}) => {
  if (stampedRecently(event.data.updatedAt)) {
    console.log(`skipped ${event.data._id}: updatedAt stamped under ${RECENT_MS / 1000}s ago`)
    return
  }
  const client = createClient({...context.clientOptions, apiVersion: API_VERSION})
  const result = await stampUpdatedAt(client, event.data._id)
  console.log(`stamped updatedAt ${result.updatedAt} on ${result.id}`)
})
