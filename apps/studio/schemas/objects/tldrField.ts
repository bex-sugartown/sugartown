import {defineField} from 'sanity'
import {summaryPortableText} from './portableTextConfig'

/**
 * TL;DR field (ST-292)
 *
 * One definition shared by article, node, caseStudy and page. The web app renders it with the
 * design-system Inset `summary` variant, labelled "TL;DR", after the MetadataCard (or after a
 * leading danger/warn notice), and the prerender maps it to JSON-LD `abstract`.
 * `excerpt` stays the source for cards, meta description and JSON-LD `description`.
 *
 * Reuses the summary Portable Text config (normal style; bold, italic, links, glossary terms,
 * citations) without its divider, so migrated TL;DRs keep their marks verbatim.
 */
const TLDR_SOFT_MAX_CHARS = 400 // #306: was 60 words; every other soft max is in characters

type PtBlock = {_type?: string; children?: {text?: string}[]}

/** Plain-text length, blocks joined the way GROQ `pt::text()` joins them, so Studio and audits agree. */
export function tldrCharCount(blocks: PtBlock[] | undefined): number {
  return (blocks || [])
    .filter((b) => b._type === 'block')
    .map((b) => (b.children || []).map((c) => c.text || '').join(''))
    .join('\n\n')
    .trim().length
}

export const tldrField = defineField({
  name: 'tldr',
  title: 'TL;DR',
  type: 'array',
  description:
    'Reader-facing summary shown at the top of the page, labelled "TL;DR" by the site. Do not type the label. Not used for cards or search snippets: that is Excerpt. (soft max. 400 characters)',
  group: 'content',
  of: summaryPortableText.filter((member) => member.type === 'block'),
  validation: (Rule) =>
    Rule.custom((value: PtBlock[] | undefined) => {
      const chars = tldrCharCount(value)
      return chars > TLDR_SOFT_MAX_CHARS
        ? `TL;DR is ${chars} characters; aim for ${TLDR_SOFT_MAX_CHARS} or fewer.`
        : true
    }).warning(),
})
