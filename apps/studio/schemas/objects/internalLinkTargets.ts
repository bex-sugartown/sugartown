/**
 * The document types an internal link can point at: buttons, card and image links (linkItem)
 * and body-text links (portableTextConfig). Add a type here, not at a link field.
 *
 * Every type here needs a URL in apps/web/src/lib/contentTypes.js.
 * scripts/generate-schema-manifest.mjs reads this list by name to draw the schema map.
 */
export const INTERNAL_LINK_TARGETS = [
  {type: 'page'},
  {type: 'article'},
  {type: 'caseStudy'},
  {type: 'node'},
  {type: 'archivePage'},
  {type: 'series'},
  {type: 'tag'},
  {type: 'category'},
  {type: 'person'},
  {type: 'tool'},
  {type: 'project'},
]
