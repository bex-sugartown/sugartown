/**
 * #341: when a published, routed document's slug changes, draft a 301 redirect from the old path
 * to the new one. It publishes nothing: Bex publishes the draft in Studio (Human-Publishes rule),
 * and the publish-triggered rebuild (a Sanity webhook to a Netlify build hook) then regenerates
 * `_redirects` through apps/web/scripts/build-redirects.js.
 *
 * Trigger (sanity.blueprint.ts): an `update` of a published document of a routed type where
 * slug.current changed; the projection hands over `oldSlug` and `newSlug`.
 * It never writes the renamed document and the redirect type is not routed, so it cannot loop.
 *
 * The type-to-prefix table is route-prefixes.json; index.test.js fails if it drifts from
 * apps/web/src/lib/routes.js (the URL authority).
 */
import {createClient} from '@sanity/client'
import {documentEventHandler} from '@sanity/functions'
import prefixes from './route-prefixes.json' with {type: 'json'}

const API_VERSION = '2025-05-01'

const trim = (s) => String(s ?? '').replace(/^\/+|\/+$/g, '').trim()

/** Canonical path for a routed type and slug, or null for an unrouted type or empty slug. */
export function pathFor(type, slug) {
  const s = trim(slug)
  if (!s || !(type in prefixes)) return null
  const prefix = prefixes[type]
  return prefix ? `/${prefix}/${s}` : `/${s}`
}

/** Deterministic draft id, so a repeat of the same rename cannot create a second draft. */
export const redirectDraftId = (fromPath) => `drafts.redirect-${fromPath.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`

/**
 * The draft redirect for a slug change, or null when there is nothing to redirect: an unrouted
 * type, a missing old or new slug (a first slug is not a rename), or an unchanged path.
 */
export function planRedirect({_id, _type, oldSlug, newSlug}, today = new Date().toISOString().slice(0, 10)) {
  const fromPath = pathFor(_type, oldSlug)
  const toPath = pathFor(_type, newSlug)
  if (!fromPath || !toPath || fromPath === toPath) return null
  return {
    _id: redirectDraftId(fromPath),
    _type: 'redirect',
    fromPath,
    toPath,
    statusCode: 301,
    isActive: true,
    notes: `Drafted by the slug-change Function on ${today}: ${_type} ${String(_id).replace(/^drafts\./, '')} renamed from "${trim(oldSlug)}" to "${trim(newSlug)}".`,
  }
}

/** Create the draft unless a redirect (draft or published) already has this fromPath. */
export async function draftRedirect(client, change, today) {
  const plan = planRedirect(change, today)
  if (!plan) return {created: false, reason: 'nothing to redirect'}
  const existing = await client.fetch('count(*[_type == "redirect" && fromPath == $from])', {from: plan.fromPath})
  if (existing > 0) return {created: false, reason: 'redirect exists', fromPath: plan.fromPath}
  // A rename back (a to b, then b to a) leaves /a sending visitors to /b. Publishing both is a loop.
  const loops = await client.fetch('count(*[_type == "redirect" && fromPath == $to])', {to: plan.toPath})
  const doc = loops > 0 ? {...plan, notes: `${plan.notes} WARNING: a redirect from ${plan.toPath} already exists. Deactivate it before publishing this one, or the two loop.`} : plan
  await client.createIfNotExists(doc)
  return {created: true, fromPath: plan.fromPath, toPath: plan.toPath, loopWarning: loops > 0}
}

export const handler = documentEventHandler(async ({context, event}) => {
  // perspective 'raw' so the duplicate check sees drafts as well as published redirects; useCdn false
  // so a redirect drafted a moment ago is not missed by a cached read.
  const client = createClient({...context.clientOptions, apiVersion: API_VERSION, perspective: 'raw', useCdn: false})
  const result = await draftRedirect(client, event.data)
  console.log(JSON.stringify(result))
})
