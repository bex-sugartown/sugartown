/**
 * #302: what each stamped copy was made from, and whether that still matches the image.
 *
 * The record is `stampedFrom` on the copy's file asset: a list of "picture id|tool|version" strings.
 * It is on the asset, not the page, so no page is republished to add one. It is a list because two
 * sources can produce byte-identical copies, which Sanity stores as one asset.
 *
 * Pure, with no imports: shared by the Function (index.js), the Studio input (AiGeneratedInput.tsx)
 * and check M (apps/web/scripts/validate-content.js), so the three cannot disagree.
 */

/**
 * The image object that holds the picture. A plain image has asset._ref; richImage and galleryImage
 * wrap an image one level down (asset.asset._ref), with the AI fields on the wrapper.
 */
export const pictureOf = (node) =>
  node?.asset?._ref ? node : node?.asset?.asset?._ref ? node.asset : null

/** The record for an image as it is now. An unset tool or version is an empty part. */
export const stampKey = (image) =>
  [pictureOf(image)?.asset._ref ?? '', image?.aiTool || '', image?.aiToolVersion || ''].join('|')

/** Asset ids of an image's stamped copies. */
export const copyIds = (image) => (image?.provenanceFiles ?? []).map((f) => f?.file?.asset?._ref).filter(Boolean)

/**
 * Null when every copy was made from the current picture, tool and version (or there is nothing to
 * judge: not flagged, no copies, no picture). Otherwise what changed since a copy was made.
 *
 * @param {any} image the image object
 * @param {Record<string, string[] | null | undefined>} records stampedFrom by file asset id
 * @returns {null | {unknown: boolean, picture: boolean, tool: boolean, version: boolean, was: {tool: string, version: string}}}
 */
export function staleStamp(image, records) {
  const ids = copyIds(image)
  if (image?.aiGenerated !== true || ids.length === 0 || !pictureOf(image)) return null
  const key = stampKey(image)
  const stale = ids.filter((id) => !records[id]?.includes(key))
  if (stale.length === 0) return null
  const from = records[stale[0]] ?? []
  // The entry for this picture, if there is one: the list can also hold another picture's.
  const last = from.findLast((k) => k.startsWith(`${pictureOf(image).asset._ref}|`)) ?? from.at(-1)
  if (!last) return {unknown: true, picture: false, tool: false, version: false, was: {tool: '', version: ''}}
  const [picture, tool, ...rest] = last.split('|')
  const version = rest.join('|')
  return {
    unknown: false,
    picture: picture !== pictureOf(image).asset._ref,
    tool: tool !== (image.aiTool || ''),
    version: version !== (image.aiToolVersion || ''),
    was: {tool, version},
  }
}
