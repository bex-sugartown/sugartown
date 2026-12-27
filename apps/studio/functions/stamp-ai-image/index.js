/**
 * ST-204: stamp AI-generated images when an editor confirms in Studio.
 *
 * Trigger (sanity.blueprint.ts): a draft update where an image's stampRequestedAt is newer than its
 * stampedAt. For each such image flagged aiGenerated, this makes the sized JPEG copies (baked mark
 * plus IPTC/XMP, stamp-core.js), uploads them as file assets, and patches that image on the draft:
 * provenanceFiles and stampedAt set, stampError cleared. On failure it sets stampError and stampedAt.
 *
 * It never writes asset, alt, caption, credit, hotspot, crop or link, never writes a published
 * document, and never publishes. It also records what each copy was made from on the copy's own file
 * asset (stampedFrom, stamp-record.js, #302). Setting stampedAt on every attempt stops its own write from
 * matching the trigger again.
 */
import {createHash} from 'node:crypto'
import {createClient} from '@sanity/client'
import {createImageUrlBuilder} from '@sanity/image-url'
import {documentEventHandler} from '@sanity/functions'
import {loadAssets} from './assets.js'
import {renderRendition, renditionWidths} from './stamp-core.js'
import {pictureOf, stampKey} from './stamp-record.js'

const API_VERSION = '2025-05-01'
// Image paths rendered as the social share image: one 1200 x 630 copy (ST-181).
const SHARE_PATHS = [/^seo\.openGraph\.image$/, /^defaultOgImage$/]

/**
 * stampedAt is never earlier than the request it answers. The request time comes from the editor's
 * clock and stampedAt from the Function's; a fast editor clock would otherwise leave a finished
 * request looking pending and re-trigger the Function (seen in the Phase 4 test, 2026-12-02).
 */
export const finishedAt = (now, requestedAt) => (requestedAt && requestedAt > now ? requestedAt : now)

const isPending = (img) => img.stampRequestedAt && (!img.stampedAt || img.stampRequestedAt > img.stampedAt)

/**
 * Every image object in the document flagged aiGenerated with a pending request, with its patch
 * path built from _key segments (arrays) and field names (objects).
 */
export function findPendingImages(doc) {
  const found = []
  const walk = (node, path, label) => {
    if (Array.isArray(node)) {
      node.forEach((item, i) => {
        const seg = item && typeof item === 'object' && item._key ? `[_key=="${item._key}"]` : `[${i}]`
        walk(item, path + seg, `${label}[${i}]`)
      })
      return
    }
    if (!node || typeof node !== 'object') return
    if (node.aiGenerated === true && pictureOf(node) && isPending(node)) {
      found.push({path, label, image: node, share: SHARE_PATHS.some((re) => re.test(label))})
    }
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('_') || k === 'provenanceFiles') continue
      walk(v, path ? `${path}.${k}` : k, label ? `${label}.${k}` : k)
    }
  }
  walk(doc, '', '')
  return found
}

/**
 * Fetch, retrying once after a 5xx. The image CDN can answer 502 the first time it builds a new size
 * (seen once in the Phase 5 backfill, 2026-12-02; the same URL answered 200 a minute later).
 */
export async function fetchWithRetry(fetchImpl, url, waitMs = 3000) {
  const res = await fetchImpl(url)
  if (res.ok || res.status < 500) return res
  await new Promise((r) => setTimeout(r, waitMs))
  return fetchImpl(url)
}

const sourceName = (asset) => (asset?.originalFilename || asset?._id || 'image').replace(/\.[^.]+$/, '')

/**
 * Sanity limits how fast one asset may change (429), and one live image failed this way (found
 * 2026-12-27, #302). Waits 2s, then 4s.
 */
export async function retryRateLimit(write, waitMs = 2000) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await write()
    } catch (err) {
      if (err?.statusCode !== 429 || attempt === 3) throw err
      await new Promise((r) => setTimeout(r, waitMs * attempt))
    }
  }
}

/**
 * Upload one copy, unless Sanity already holds these bytes, and add its source to the copy's stampedFrom
 * list (#302). Uploading the same bytes again replaces the whole asset document and erases stampedFrom
 * (seen live 2026-12-27), so an existing asset is reused. Its id is the SHA-1 of the bytes. The list is
 * appended to in one atomic patch because the same bytes can come from two sources. getDocument, not
 * fetch: a query can lag a write made a moment earlier.
 */
async function storeCopy(client, jpeg, filename, key) {
  const fileId = `file-${createHash('sha1').update(jpeg).digest('hex')}-jpg`
  const existing = await client.getDocument(fileId)
  if (!existing) {
    const uploaded = await retryRateLimit(() =>
      client.assets.upload('file', jpeg, {filename, contentType: 'image/jpeg'}))
    if (uploaded._id !== fileId) throw new Error(`unexpected asset id ${uploaded._id}`)
  }
  if (existing?.stampedFrom?.includes(key)) return fileId
  await retryRateLimit(() =>
    client.patch(fileId).setIfMissing({stampedFrom: []}).insert('after', 'stampedFrom[-1]', [key]).commit())
  return fileId
}

/** Make and upload the copies for one image. Returns the provenanceFiles array. */
export async function stampImage({client, imageUrlBuilder, fetchImpl = fetch}, entry) {
  const {spec, sfnt, metrics} = await loadAssets()
  const picture = pictureOf(entry.image)
  const asset = await client.fetch('*[_id == $id][0]{_id, originalFilename, "w": metadata.dimensions.width}', {
    id: picture.asset._ref,
  })
  if (!asset?.w) throw new Error(`image asset ${picture.asset._ref} not found`)
  const base = sourceName(asset)
  const jobs = entry.share
    ? [{key: `pf${spec.shareSize[0]}`, name: `${base}-share-${spec.shareSize[0]}`,
        url: imageUrlBuilder.image(picture).width(spec.shareSize[0]).height(spec.shareSize[1]).fit('crop').format('png').url()}]
    : renditionWidths(asset.w, spec).map((w) => ({key: `pf${w}`, name: `${base}-${w}`,
        url: imageUrlBuilder.image(picture.asset).width(w).format('png').url()}))
  const files = []
  for (const job of jobs) {
    const res = await fetchWithRetry(fetchImpl, job.url)
    if (!res.ok) throw new Error(`image could not be downloaded (${res.status})`)
    const out = renderRendition(Buffer.from(await res.arrayBuffer()), {
      spec, sfnt, metrics, tool: entry.image.aiTool, toolVersion: entry.image.aiToolVersion || '',
    })
    const fileId = await storeCopy(client, out.jpeg, `${job.name}.jpg`, stampKey(entry.image))
    files.push({_key: job.key, _type: 'provenanceFile', width: out.width,
      file: {_type: 'file', asset: {_type: 'reference', _ref: fileId}}})
  }
  return files
}

/** The whole run for one draft. Exported for tests with a stubbed client. */
export async function run({client, imageUrlBuilder, fetchImpl, documentId, now = () => new Date().toISOString()}) {
  if (!documentId?.startsWith('drafts.')) return {skipped: 'not a draft'}
  const doc = await client.getDocument(documentId)
  if (!doc) return {skipped: 'draft not found'}
  const results = []
  for (const entry of findPendingImages(doc)) {
    try {
      const files = await stampImage({client, imageUrlBuilder, fetchImpl}, entry)
      await client.patch(documentId)
        .set({[`${entry.path}.provenanceFiles`]: files, [`${entry.path}.stampedAt`]: finishedAt(now(), entry.image.stampRequestedAt)})
        .unset([`${entry.path}.stampError`])
        .commit()
      results.push({path: entry.path, ok: true, widths: files.map((f) => f.width)})
    } catch (err) {
      const message = String(err?.message || err).slice(0, 200)
      await client.patch(documentId)
        .set({[`${entry.path}.stampError`]: message, [`${entry.path}.stampedAt`]: finishedAt(now(), entry.image.stampRequestedAt)})
        .commit()
      results.push({path: entry.path, ok: false, error: message})
    }
  }
  return {results}
}

export const handler = documentEventHandler(async ({context, event}) => {
  const client = createClient({...context.clientOptions, apiVersion: API_VERSION, useCdn: false, perspective: 'raw'})
  const out = await run({client, imageUrlBuilder: createImageUrlBuilder(client), documentId: event.data._id})
  console.log(JSON.stringify(out))
})
