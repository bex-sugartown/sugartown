/**
 * cardModel — the two adapters that turn Sanity data into the one shape ContentCard draws (#472).
 *
 *   fromContentItem(item, options)  article, node, caseStudy or releaseNote document
 *   fromBuilderItem(card)           cardBuilderItem from a cardBuilderSection
 *
 * The model:
 *   href, title, eyebrow, showFolio, status, excerpt
 *   image       { url, alt, label, overlay, hotspot }
 *   tools, tags [{ label, href }]
 *   category    links, drawn at the left of the footer
 *   date, dateLabel
 *   body        Portable Text blocks
 *   notes       [{ text, label, href, external }], numbered from 1
 */
import { Link } from 'react-router-dom'
import { urlFor } from './sanity'
import { stampedCopies, imageUrlFor, aiLabelProps } from './provenance'
import { getCanonicalPath, TYPE_LABELS, TYPE_NAMESPACES } from './routes'
import { decodeHtml } from './htmlUtils'
import { isPreviewMode } from './contentState'

// Grid cards cap the chips in each group, to keep card height manageable.
const MAX_CHIPS_GRID = 3

function limitChips(chips, max) {
  if (chips.length <= max) return chips
  return [...chips.slice(0, max), { label: `+${chips.length - max}` }]
}

/** An in-card link that does not also trigger the whole-card link. */
const inCardLink = (to, label) => (
  <Link to={to} onClick={(e) => e.stopPropagation()}>
    {label}
  </Link>
)

/**
 * A content document as a card.
 * First project goes in the eyebrow, later ones lead the tag chips; every category goes in the footer.
 *
 * @param {any} item
 * @param {{ docType?: any, showExcerpt?: boolean, showHeroImage?: boolean, imageOverride?: any, draftIds?: Set<string>,
 *   suppressStatus?: boolean, dateField?: string, dateLabel?: string, maxChips?: number }} [options]
 */
export function fromContentItem(item, {
  docType = item._type,
  showExcerpt = true,
  showHeroImage = true,
  imageOverride = null,
  draftIds,
  suppressStatus = false,
  dateField = 'publishedAt',
  dateLabel,
  maxChips = MAX_CHIPS_GRID,
} = {}) {
  const [firstProject, ...otherProjects] = item.projects ?? []
  // previewDrafts strips "drafts." from _id, so drafts are matched against a Set of ids (useDraftIds).
  const isDraftOnly = isPreviewMode() && draftIds?.has(item._id)
  const imageUrl = showHeroImage
    ? (item.cardImageUrl ?? imageOverride?.asset?.url)
    : null
  const heroImage = showHeroImage ? heroThumbnail(item.heroImage) : undefined
  const chip = (type) => (ref) => ({ label: ref.name, href: getCanonicalPath({ docType: type, slug: ref.slug }) })

  return {
    href: getCanonicalPath({ docType, slug: item.slug }),
    title: item.title,
    eyebrow: (
      <>
        {inCardLink(`/${TYPE_NAMESPACES[docType] ?? docType}`, TYPE_LABELS[docType])}
        {firstProject && (
          <>
            {' · '}
            {inCardLink(getCanonicalPath({ docType: 'project', slug: firstProject.slug }), firstProject.name)}
          </>
        )}
      </>
    ),
    showFolio: true,
    status: suppressStatus ? undefined : isDraftOnly ? 'draft' : item.status?.toLowerCase(),
    excerpt: showExcerpt && item.excerpt?.trim() ? decodeHtml(item.excerpt) : undefined,
    image: imageUrl ? { url: imageUrl, alt: (item.cardImageUrl && item.cardImageAlt) || '' } : heroImage,
    tools: limitChips((item.tools ?? []).filter((t) => t?.name).map(chip('tool')), maxChips),
    tags: limitChips([...otherProjects.map(chip('project')), ...(item.tags ?? []).map(chip('tag'))], maxChips),
    category: item.categories?.length
      ? item.categories.map((c, i) => (
          <span key={c.slug ?? i}>
            {i > 0 && ' · '}
            {inCardLink(getCanonicalPath({ docType: 'category', slug: c.slug }), c.name)}
          </span>
        ))
      : undefined,
    date: item[dateField],
    dateLabel,
  }
}

/** Resolve a linkItem-shaped object (titleLink or a citation's link) to an href. */
function resolveLinkHref(link) {
  if (link?.type === 'internal' && link.internalUrl && link.internalType) {
    return getCanonicalPath({ docType: link.internalType, slug: link.internalUrl })
  }
  if (link?.type === 'external' && link.externalUrl) return link.externalUrl
  return undefined
}

function builderImage(image, overlay) {
  if (!image) return undefined
  // ST-179: a flagged image with stamped copies is served from them (the Sanity CDN strips metadata)
  const url = stampedCopies(image)
    ? imageUrlFor(image, 600)
    : image.asset && urlFor(image.asset).width(600).quality(75).url() // #213: was 85; Lighthouse flagged compression
  if (!url) return undefined
  return {
    url,
    alt: image.alt || '',
    label: aiLabelProps(image, { interactive: false }),
    overlay,
    hotspot: image.hotspot,
  }
}

/**
 * A piece's hero image as its card thumbnail (#40): plain, with the editor's crop and focal point.
 * A flagged AI image is served from its stamped copy, which the crop cannot apply to.
 */
function heroThumbnail(image) {
  if (!image?.asset) return undefined
  const card = builderImage(image)
  if (!card || stampedCopies(image)) return card
  const { left = 0, right = 0, top = 0, bottom = 0 } = image.crop ?? {}
  const within = (value, start, end) => Math.min(1, Math.max(0, (value - start) / (1 - start - end || 1)))
  return {
    ...card,
    url: urlFor(image).width(600).quality(75).url(),
    // The focal point is stored against the whole image, and the URL above serves the cropped one
    hotspot: image.hotspot && { x: within(image.hotspot.x, left, right), y: within(image.hotspot.y, top, bottom) },
  }
}

/** An editor-built card. Shows every chip. */
export function fromBuilderItem(card) {
  const chips = (refs, docType) =>
    (refs ?? [])
      .filter((r) => r && r.title && r.slug)
      .map((r) => ({ label: r.title, href: getCanonicalPath({ docType, slug: r.slug }) }))

  return {
    href: resolveLinkHref(card.titleLink),
    title: card.title,
    eyebrow: card.eyebrow || undefined,
    showFolio: false,
    excerpt: card.subtitle || undefined,
    image: builderImage(card.image, card.overlay),
    tools: chips(card.tools, 'tool'),
    tags: chips(card.tags, 'tag'),
    body: card.body,
    notes: card.citations?.map((cite) => ({
      text: cite.text,
      label: cite.linkLabel || cite.link?.internalTitle || cite.text,
      href: resolveLinkHref(cite.link),
      external: cite.link?.type === 'external',
    })),
  }
}
