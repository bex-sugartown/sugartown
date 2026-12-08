import { Maximize2 } from 'lucide-react'
import { useState, useRef, useEffect, useCallback, useId, Children, lazy, Suspense } from 'react'
import { preload } from 'react-dom'
import { Link } from 'react-router-dom'
import { urlFor } from '../lib/sanity'
import { getLinkProps } from '../lib/linkUtils'
import { trackCtaClick } from '../lib/trackCtaClick'
import { useReleaseNoteHref } from '../lib/useReleaseNoteHref'
import { formatDate } from '../lib/formatDate'
import { PortableText } from '@portabletext/react'
import { Button, ButtonGroup, Media, Inset, CodeBlock, Table, TableWrap, Callout, CitationMarker, Accordion, Grid, SectionLabel, MediaLabel } from '../design-system'
import { getOverlayStyles, parseOverlay } from '@sugartown/design-system'
import { aiLabelProps, aiMediaProps } from '../lib/provenance'
import { heroImageUrl } from '../lib/heroImage'
import StatCard from './StatCard'
// #317: stats.json loads on demand (useStats), never in the entry chunk.
import { formatMeasuredDate, statsMeasuredAt, useStats } from '../lib/stats'
import { TRUST_LINKS, getCanonicalPath } from '../lib/routes'
import RichText from './RichText'
import CardBuilderSection from './CardBuilderSection'
import ImageLightbox from './ImageLightbox'
import { LinkAnnotation, DividerBlock } from './portableTextComponents'
import GlossaryTermAnnotation from './GlossaryTermAnnotation'
import { preprocessPortableText, hasStatsTokens } from '../lib/portableTextStatsVars'
import { citedText } from '../lib/citedText'
import styles from './PageSections.module.css'

// #317: TrustReportSection imports stats.json statically, so it loads as its own chunk.
const TrustReportSection = lazy(() => import('./TrustReportSection'))

// Hero fine print: "November 14, 2025"
const LONG_DATE = { year: 'numeric', month: 'long', day: 'numeric' }

/**
 * InlineImage — richImage block in PortableText with lightbox support.
 * Clicks open a full-size lightbox view (no link on the image).
 */
function InlineImage({ value }) {
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (!value?.asset) return null
  const imgSrc = urlFor(value.asset).width(900).auto('format').url()

  // Pass intrinsic dimensions to Media so the browser can reserve space
  // before the image loads (SUG-63 Phase 1b — prevents CLS from unsized images).
  // GROQ projects asset.asset->metadata.dimensions as `value.dimensions`.
  const { width, height } = value.dimensions ?? {}

  return (
    <>
      <figure
        className={`${styles.inlineImage} ${styles.inlineImageClickable}`}
        onClick={() => setLightboxOpen(true)}
      >
        <Media
          src={imgSrc}
          alt={value.alt ?? ''}
          overlay={value.overlay}
          {...aiMediaProps(value)}
          className={styles.inlineImageImg}
          width={width}
          height={height}
        />
        <button
          type="button"
          className={styles.imageExpand}
          aria-label="Expand image"
          onClick={(e) => { e.stopPropagation(); setLightboxOpen(true) }}
        ><Maximize2 size={20} aria-hidden="true" /></button>
        {value.caption && (
          <figcaption className={styles.inlineImageCaption}>{value.caption}</figcaption>
        )}
      </figure>
      {lightboxOpen && (
        <ImageLightbox
          images={[value]}
          initialIndex={0}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  )
}

/** Extract text from React children tree for anchor ID generation. */
function extractTextFromChildren(node) {
  if (node == null || node === false) return ''
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractTextFromChildren).join('')
  if (node.props?.children) return extractTextFromChildren(node.props.children)
  return ''
}

/** Generate a slug-style anchor ID from heading text (matches PageSidebar extractToc). */
function headingAnchor(children) {
  const text = extractTextFromChildren(Children.toArray(children))
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

// Portable Text components for text sections
const portableTextComponents = {
  block: {
    h1: ({ children }) => <h2 className={styles.h2} id={headingAnchor(children)}>{children}</h2>,
    h2: ({ children }) => <h2 className={styles.h2} id={headingAnchor(children)}>{children}</h2>,
    h3: ({ children }) => <h3 className={styles.h3} id={headingAnchor(children)}>{children}</h3>,
    h4: ({ children }) => <h4 className={styles.h4} id={headingAnchor(children)}>{children}</h4>,
    blockquote: ({ children }) => <Inset>{children}</Inset>,
    subtle: ({ children }) => <p className={styles.textSectionSubtle}>{children}</p>,
    subtleCentered: ({ children }) => <p className={[styles.textSectionSubtle, styles.textSectionCenter].join(' ')}>{children}</p>,
  },
  marks: {
    link: ({ value, children }) => (
      <LinkAnnotation value={value} className={styles.link}>{children}</LinkAnnotation>
    ),
    strong: ({ children }) => <strong className={styles.strong}>{children}</strong>,
    em: ({ children }) => <em className={styles.em}>{children}</em>,
    code: ({ children }) => <code>{children}</code>,
    citationRef: ({ value, children }) => (
      <>{children}<CitationMarker index={value?.index || 1} /></>
    ),
    glossaryTermRef: ({ value, children }) => (
      <GlossaryTermAnnotation value={value}>{children}</GlossaryTermAnnotation>
    ),
  },
  types: {
    // richImage blocks inline in textSection.content — clickable lightbox for full-size view
    richImage: ({ value }) => <InlineImage value={value} />,
    // Code blocks from Sanity's code input plugin — DS CodeBlock with Prism highlighting
    code: ({ value }) => {
      if (!value?.code) return null
      return (
        <CodeBlock
          code={value.code}
          language={value.language ?? undefined}
          filename={value.filename ?? undefined}
        />
      )
    },
    // Divider — horizontal rule between content blocks
    divider: ({ value }) => <DividerBlock value={value} />,
    // Table blocks (EPIC-0163) — DS Table component with semantic HTML
    tableBlock: ({ value }) => {
      if (!value?.rows?.length) return null
      const { variant = 'default', tone = 'accent', hasHeaderRow = true, rows } = value
      const headerRow = hasHeaderRow ? rows[0] : null
      const bodyRows = hasHeaderRow ? rows.slice(1) : rows
      return (
        <TableWrap variant={variant}>
          <Table variant={variant} tone={tone}>
            {headerRow && (
              <thead>
                <tr>
                  {headerRow.cells?.map((cell, i) => (
                    <th key={i}>{citedText(cell)}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={row._key ?? ri}>
                  {row.cells?.map((cell, ci) => (
                    // data-label: column name shown on each card cell by the responsive variant (ST-175); the first cell is the card title
                    <td key={ci} data-label={ci > 0 ? headerRow?.cells?.[ci] || undefined : undefined}>{citedText(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )
    },
  },
}

// Map Sanity CTA style values to DS Button variant props
// 'ghost' kept for backward compat with existing Sanity docs not yet re-saved
const CTA_STYLE_TO_VARIANT = { primary: 'primary', secondary: 'secondary', tertiary: 'tertiary', ghost: 'tertiary' }
const mapCtaStyle = (style, fallback = 'primary') =>
  CTA_STYLE_TO_VARIANT[style] || fallback

// Trust stat rail — build-time metrics, rendered inside hero when showStatRail is true
function StatRail() {
  // Null until stats.json has loaded; the '—' fallbacks hold the rail's layout meanwhile.
  const stats = useStats()
  const currentReleaseHref = useReleaseNoteHref(stats?.release?.current?.version)
  const items = [
    { value: `v${stats?.release?.current?.version ?? '—'}`, label: 'Current release', href: currentReleaseHref },
    { value: stats?.repo?.epicsShipped ?? '—',              label: 'Epics shipped',   href: TRUST_LINKS.changelog },
    { value: stats?.repo?.commits ?? '—',                   label: 'Commits',          href: TRUST_LINKS.commits },
    { value: stats?.security?.vulnerabilities?.total ?? '—', label: 'Vulnerabilities',  href: TRUST_LINKS.security },
  ]
  const measured = formatMeasuredDate(statsMeasuredAt(stats, ['security']))
  return (
    <>
      <div className={styles.heroStatRail}>
        {items.map(({ value, label, href }) => {
          const { isExternal, linkProps } = getLinkProps(href)
          const content = (
            <>
              <span className={styles.heroStatValue}>{value}</span>
              <span className={styles.heroStatLabel}>{label}</span>
            </>
          )
          return isExternal
            ? <a key={label} className={styles.heroStatItem} {...linkProps}>{content}</a>
            : <Link key={label} to={href} className={styles.heroStatItem}>{content}</Link>
        })}
      </div>
      {/* #309: every published stat carries its measurement date. Reuses .heroMeta. */}
      {measured && <p className={styles.heroMeta}>Measured {measured} · vulnerabilities in the site&apos;s production dependencies</p>}
    </>
  )
}

// Hero Section Component — exported for Storybook
export function HeroSection({ section }) {
  const { heading, subheading, eyebrow, imageTreatment, backgroundImage, ctas, imageWidth, showStatRail, showMetaFinePrint } = section
  const backgroundStyles = {}
  const hasImage = backgroundImage?.asset

  if (hasImage) {
    const x = backgroundImage.hotspot?.x ?? 0.5
    const y = backgroundImage.hotspot?.y ?? 0.5
    // #213: phones get a smaller image (sizes in lib/heroImage.js), preloaded at high priority
    // because a CSS background is invisible to the browser's preload scanner.
    const heroUrl = heroImageUrl(backgroundImage)
    preload(heroUrl, { as: 'image', fetchPriority: 'high' })
    const bgUrl = `url(${heroUrl})`

    backgroundStyles.backgroundPosition = `${Math.round(x * 100)}% ${Math.round(y * 100)}%`
    // CSS variable consumed by ::after pseudo-element (all hero treatments)
    backgroundStyles['--st-hero-bg-image'] = bgUrl
  }

  // Apply image treatment overlay styles (duotone, scrim, color)
  const { parsedType: treatmentType, preset: treatmentPreset, showPanel } = parseOverlay(imageTreatment)
  const hasTreatment = treatmentType && treatmentType !== 'none'
  const isExtremeHero = treatmentType === 'duotone' && treatmentPreset === 'extreme'

  if (hasTreatment && hasImage) {
    const overlayStyles = getOverlayStyles(imageTreatment)
    Object.assign(backgroundStyles, overlayStyles)
  }

  // For extreme duotone, inject the SVG filter element
  if (isExtremeHero && typeof window !== 'undefined') {
    // Lazy-inject the SVG filter (same as Media component)
    if (!document.getElementById('st-duotone-extreme')) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('width', '0')
      svg.setAttribute('height', '0')
      svg.setAttribute('aria-hidden', 'true')
      svg.style.position = 'absolute'
      svg.innerHTML = `
        <filter id="st-duotone-extreme" color-interpolation-filters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="1.0 0.17" />
            <feFuncG type="table" tableValues="0.14 0.83" />
            <feFuncB type="table" tableValues="0.49 0.67" />
          </feComponentTransfer>
        </filter>
      `
      document.body.appendChild(svg)
    }
  }

  const primary = ctas?.[0]
  const secondary = ctas?.[1]
  const tertiary = ctas?.[2]

  const widthClass = imageWidth === 'full-width'
    ? styles.heroFullWidth
    : imageWidth === 'content-width'
      ? styles.heroContentWidth
      : ''

  const isGreyscale = treatmentType === 'greyscale'

  // Text glow class — panel suppresses glow regardless of treatment type
  // (the frosted panel provides contrast instead of glow)
  let glowClass = ''
  if (hasImage) {
    if (showPanel) glowClass = styles.heroGlowNone
    else if (isExtremeHero) glowClass = styles.heroGlowExtreme
    else if (treatmentType === 'duotone') glowClass = styles.heroGlowDuotone
    else if (treatmentType === 'dark-scrim') glowClass = styles.heroGlowScrim
    else if (treatmentType === 'color') glowClass = styles.heroGlowColor
    else glowClass = styles.heroGlowDefault
  }

  const sectionClasses = [
    styles.heroSection,
    widthClass,
    hasImage ? styles.heroWithImage : styles.heroImageless,
    hasTreatment ? styles.heroWithTreatment : '',
    treatmentType === 'duotone' ? styles.heroTreatmentDuotone : '',
    isExtremeHero ? styles.heroTreatmentExtreme : '',
    treatmentType === 'dark-scrim' ? styles.heroTreatmentScrim : '',
    treatmentType === 'color' ? styles.heroTreatmentColor : '',
    isGreyscale ? styles.heroTreatmentGreyscale : '',
    glowClass,
  ].filter(Boolean).join(' ')

  // Hero content elements — shared between panel and non-panel rendering
  const heroElements = (
    <>
      {eyebrow && <span className={styles.heroEyebrow}>{eyebrow}</span>}
      {heading && <h1 className={styles.heroHeading}>{heading}</h1>}
      {subheading && <p className={styles.heroSubheading}>{subheading}</p>}
      {showMetaFinePrint && section._meta && (() => {
        const meta = section._meta
        const published = meta.date ? new Date(meta.date) : null
        const updated = meta.updatedAt ? new Date(meta.updatedAt) : null
        const showUpdated = updated && published && (updated - published) > 86400000
        return (
          <p className={styles.heroMeta}>
            {published && `Published ${formatDate(published, LONG_DATE, 'en-US')}`}
            {showUpdated && ` · Updated ${formatDate(updated, LONG_DATE, 'en-US')}`}
            {meta.status && ` · ${meta.status}`}
            {meta.readingTime && ` · ${meta.readingTime} min read`}
          </p>
        )
      })()}
      {(primary || secondary || tertiary) && (
        <ButtonGroup align="center" className={styles.heroActions}>
          {primary && (
            <Button
              variant={mapCtaStyle(primary.style, 'primary')}
              href={primary.url}
              openInNewTab={primary.openInNewTab}
              onClickCapture={() => trackCtaClick({ label: primary.label, style: primary.style, section: 'hero', url: primary.url })}
            >
              {primary.label}
            </Button>
          )}
          {secondary && (
            <Button
              variant={mapCtaStyle(secondary.style, 'secondary')}
              href={secondary.url}
              openInNewTab={secondary.openInNewTab}
              onClickCapture={() => trackCtaClick({ label: secondary.label, style: secondary.style, section: 'hero', url: secondary.url })}
            >
              {secondary.label}
            </Button>
          )}
          {tertiary && (
            <Button
              variant={mapCtaStyle(tertiary.style, 'tertiary')}
              href={tertiary.url}
              openInNewTab={tertiary.openInNewTab}
              onClickCapture={() => trackCtaClick({ label: tertiary.label, style: tertiary.style, section: 'hero', url: tertiary.url })}
            >
              {tertiary.label}
            </Button>
          )}
        </ButtonGroup>
      )}
      {showStatRail && <StatRail />}
    </>
  )

  return (
    <section className={sectionClasses} style={backgroundStyles} id={section._sectionId}>
      <div className={[styles.heroContainer, showPanel && hasImage ? styles.heroPanelLayout : ''].filter(Boolean).join(' ')}>
        {showPanel && hasImage ? (
          <div className={styles.heroPanel}>
            {heroElements}
          </div>
        ) : (
          <div className={styles.heroContent}>
            {heroElements}
          </div>
        )}
      </div>
      {hasImage && backgroundImage.aiGenerated && <MediaLabel frame {...aiLabelProps(backgroundImage)} />}
    </section>
  )
}

// Text Section Component
function TextSection({ section }) {
  const { heading, content } = section
  const stats = useStats(hasStatsTokens(content))

  return (
    <section className={styles.textSection} id={section._sectionId}>
      {heading && <h2 className={styles.sectionHeading}>{heading}</h2>}
      {content && (
        <div className={styles.textContent}>
          <RichText content={preprocessPortableText(content, stats)} components={portableTextComponents} />
        </div>
      )}
    </section>
  )
}

/**
 * GalleryImage — renders a single image in the gallery.
 * Opens the lightbox on click. A linked image shows its link there, in every layout (ST-205, #208).
 * In a carousel the slide wrapper owns the click (peek slide advances, active slide opens the
 * lightbox) and a slide's link is shown in the lightbox, so the image is rendered unwrapped (ST-205).
 */
function GalleryImage({ image, index, onLightbox, treatment, layout, inCarousel }) {
  if (!image.asset) return null

  const imgSrc = urlFor(image.asset).width(800).auto('format').url()
  // Uniform aspect ratio per layout; hotspot controls crop focus point
  const aspectRatio = layout === 'carousel' ? '16/9' : '4/3'

  const mediaEl = (
    <Media
      src={imgSrc}
      alt={image.alt || ''}
      overlay={treatment}
      aspectRatio={aspectRatio}
      hotspot={image.hotspot}
      className={styles.galleryImage}
      {...aiMediaProps(image)}
    />
  )

  const captionOverlay = (image.caption || image.credit) ? (
    <div className={styles.galleryCaptionOverlay}>
      <span className={styles.galleryCaptionText}>
        {image.caption}
        {image.caption && image.credit && ' — '}
        {image.credit && <span className={styles.galleryCreditText}>{image.credit}</span>}
      </span>
    </div>
  ) : null

  if (inCarousel) {
    return (
      <figure className={styles.galleryItem}>
        {mediaEl}
        {captionOverlay}
      </figure>
    )
  }

  // Lightbox on click. A linked image shows its link inside the lightbox (ST-205, #208).
  return (
    <figure
      className={`${styles.galleryItem} ${styles.galleryLightbox}`}
      onClick={() => onLightbox(index)}
    >
      {mediaEl}
      {captionOverlay}
      <button
        type="button"
        className={styles.imageExpand}
        aria-label="Expand image"
        onClick={(e) => { e.stopPropagation(); onLightbox(index) }}
      ><Maximize2 size={20} aria-hidden="true" /></button>
    </figure>
  )
}

/**
 * CarouselDots — dot indicators tracking the active slide via IntersectionObserver.
 */
function CarouselDots({ count, activeIndex, onDotClick }) {
  return (
    <div className={styles.carouselDots} role="tablist" aria-label="Gallery slides">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          className={`${styles.carouselDot} ${i === activeIndex ? styles.carouselDotActive : ''}`}
          onClick={() => onDotClick(i)}
          role="tab"
          aria-selected={i === activeIndex}
          aria-label={`Slide ${i + 1}`}
        />
      ))}
    </div>
  )
}

// Image Gallery Section Component
function ImageGallerySection({ section }) {
  const { heading, layout, images, treatment } = section
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const scrollRef = useRef(null)
  const slideRefs = useRef([])
  const lightboxCurrentRef = useRef(0) // image showing in the lightbox, so the carousel can follow it on close (ST-205)

  const isCarousel = layout === 'carousel'

  // IntersectionObserver for carousel dot tracking
  // Hook must be declared before early returns (rules of hooks)
  useEffect(() => {
    if (!images?.length || !isCarousel || !scrollRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = slideRefs.current.indexOf(entry.target)
            if (idx >= 0) setActiveSlide(idx)
          }
        })
      },
      { root: scrollRef.current, threshold: 0.6 }
    )

    slideRefs.current.forEach((el) => { if (el) observer.observe(el) })
    return () => observer.disconnect()
  }, [isCarousel, images?.length])

  if (!images || images.length === 0) return null

  function scrollToSlide(index) {
    const target = slideRefs.current[index]
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }

  function scrollPrev() {
    const next = (activeSlide - 1 + images.length) % images.length
    scrollToSlide(next)
  }

  function scrollNext() {
    const next = (activeSlide + 1) % images.length
    scrollToSlide(next)
  }

  // Peek slide: a click advances to it (ST-201). Active slide: a click anywhere on it, or on its
  // expand button, opens the lightbox on that slide, linked or not (ST-205).
  function handleSlideClickCapture(e, index) {
    e.preventDefault()
    e.stopPropagation()
    if (index === activeSlide) {
      lightboxCurrentRef.current = index
      setLightboxIndex(index)
    } else {
      scrollToSlide(index)
    }
  }

  function handleCarouselKeyDown(e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollPrev() }
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollNext() }
  }

  const galleryClassName = `${styles.imageGallery} ${styles[`gallery-${layout}`] || ''}`

  // Every layout: the lightbox holds every image, in order; a linked image shows its Read link there.
  // ST-205 (carousel), #208 (grid and masonry).
  const lightboxImages = images

  return (
    <>
      <section className={galleryClassName} id={section._sectionId}>
        {heading && <h2 className={styles.sectionHeading}>{heading}</h2>}
        {isCarousel ? (
          <div className={styles.carouselViewport} onKeyDown={handleCarouselKeyDown}>
            {images.length > 1 && (
              <button className={`${styles.carouselArrow} ${styles.carouselPrev}`} onClick={scrollPrev} aria-label="Previous slide">‹</button>
            )}
            <div className={styles.carouselTrack} ref={scrollRef}>
              {images.map((image, index) => (
                <div
                  key={index}
                  ref={(el) => (slideRefs.current[index] = el)}
                  className={styles.carouselSlide}
                  data-active={index === activeSlide}
                  onClickCapture={(e) => handleSlideClickCapture(e, index)}
                >
                  <GalleryImage
                    image={image}
                    index={index}
                    onLightbox={setLightboxIndex}
                    treatment={treatment}
                    layout={layout}
                    inCarousel
                  />
                  {image.asset && (
                    <button type="button" className={styles.imageExpand} aria-label="Expand image"><Maximize2 size={20} aria-hidden="true" /></button>
                  )}
                </div>
              ))}
            </div>
            {images.length > 1 && (
              <button className={`${styles.carouselArrow} ${styles.carouselNext}`} onClick={scrollNext} aria-label="Next slide">›</button>
            )}
          </div>
        ) : (
          images.map((image, index) => (
            <GalleryImage
              key={index}
              image={image}
              index={index}
              onLightbox={setLightboxIndex}
              treatment={treatment}
              layout={layout}
            />
          ))
        )}

        {isCarousel && images.length > 1 && (
          <CarouselDots count={images.length} activeIndex={activeSlide} onDotClick={scrollToSlide} />
        )}
      </section>

      {lightboxIndex !== null && (
        <ImageLightbox
          images={lightboxImages}
          initialIndex={lightboxIndex}
          onIndexChange={(i) => { lightboxCurrentRef.current = i }}
          onClose={() => {
            setLightboxIndex(null)
            if (isCarousel) scrollToSlide(lightboxCurrentRef.current) // carousel follows the lightbox (ST-205)
          }}
        />
      )}
    </>
  )
}

// Mermaid Diagram Section Component (SUG-13)
// mermaidSection — renders Mermaid markup as themed SVG via dynamic import
//
// Renderer config (locked SUG-70 Phase 0):
//   layout: 'elk' — only renderer that supports true orthogonal edge routing.
//     Global: it applies to every diagram type on the unified renderer
//     (state, class, ER too), not only flowcharts. All diagrams were
//     flowcharts when this was set (2026-12-08); review a new type in both.
//     Mermaid 11 ships ELK separately: @mermaid-js/layout-elk (0.2.x, the
//     Mermaid 11 line) is lazy-loaded and registered below (#274). Without
//     it, Mermaid silently falls back to dagre with diagonal edges.
//   ELK layered routes edges ORTHOGONAL by default — perpendicular gridded
//     arrows per Pink Moon "honest structure" aesthetic. layout-elk does not
//     pass an edgeRouting option through, so none is set here.
//   flowchart.curve: 'linear' — combined with ORTHOGONAL routing, produces
//     clean 90° joins; 'step' added visible step bumps.
//   flowchart.htmlLabels: true — better text wrapping + token font inheritance.
// If you change any of these, retest against the 3 /platform diagrams
// (architecture flow, release process, token architecture) at column +
// wide width before merging.
let mermaidPromise = null
function loadMermaid() {
  // One shared load per page: imports Mermaid and the ELK layout together and
  // registers ELK once, before any diagram renders.
  if (!mermaidPromise) {
    mermaidPromise = Promise.all([import('mermaid'), import('@mermaid-js/layout-elk')])
      .then(([{ default: mermaid }, { default: elkLayouts }]) => {
        mermaid.registerLayoutLoaders(elkLayouts)
        return mermaid
      })
      .catch((err) => {
        mermaidPromise = null // allow a retry on the next render
        throw err
      })
  }
  return mermaidPromise
}

function MermaidDiagram({ code, direction, caption, sectionId, className, _key }) {
  // Patch the layout direction into the first flowchart/graph line if specified
  const resolvedCode = direction && code
    ? code.replace(/^(flowchart|graph)\s+\w+/m, `$1 ${direction === 'horizontal' ? 'LR' : 'TD'}`)
    : code

  const containerRef = useRef(null)
  const [error, setError] = useState(null)
  // useId is stable and pure; strip its punctuation so the id is a valid
  // CSS selector, which Mermaid needs for the SVG's scoped <style>.
  const fallbackId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const renderIdRef = useRef(`mermaid-${_key || fallbackId}`)

  const renderDiagram = useCallback(async () => {
    if (!resolvedCode || !containerRef.current) return
    setError(null)
    try {
      const mermaid = await loadMermaid()
      const theme = document.documentElement.getAttribute('data-theme') || ''
      const isDark = !theme.includes('light')

      // Read theme palette from CSS custom properties so Mermaid stays in sync
      // with the token layer. Fallbacks cover first-paint before tokens resolve.
      const rootStyles = getComputedStyle(document.documentElement)
      const token = (name, fallback) => rootStyles.getPropertyValue(name).trim() || fallback

      // WCAG AA palette (≥ 4.5:1 text on node, ≥ 3:1 node on canvas)
      const palette = isDark
        ? {
            nodeBg:      token('--st-color-midnight-800',  '#141830'),
            nodeBorder:  token('--st-color-pink-500',      '#FF247D'),
            nodeText:    token('--st-color-softgrey-50',   '#f8f8fa'),
            edge:        token('--st-color-pink-400',      '#ff4d99'),
            clusterBg:   token('--st-color-midnight-900',  '#0D1226'),
            clusterText: token('--st-color-softgrey-200',  '#e1e3e6'),
          }
        : {
            nodeBg:      token('--st-color-softgrey-50',   '#f8f8fa'),
            nodeBorder:  token('--st-color-maroon-600',    '#b91c68'),
            nodeText:    token('--st-color-charcoal-900',  '#1e1e1e'),
            edge:        token('--st-color-maroon-600',    '#b91c68'),
            clusterBg:   token('--st-color-softgrey-100',  '#f1f2f4'),
            clusterText: token('--st-color-charcoal-700',  '#333333'),
          }

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        layout: 'elk',
        flowchart: {
          curve: 'linear',
          htmlLabels: true,
          useMaxWidth: true,
        },
        themeVariables: {
          fontFamily: token('--st-font-family-ui', 'DM Sans, system-ui, sans-serif'),
          primaryColor:       palette.nodeBg,
          primaryBorderColor: palette.nodeBorder,
          primaryTextColor:   palette.nodeText,
          secondaryColor:     palette.nodeBg,
          secondaryBorderColor: palette.nodeBorder,
          secondaryTextColor: palette.nodeText,
          tertiaryColor:      palette.clusterBg,
          tertiaryBorderColor: palette.nodeBorder,
          tertiaryTextColor:  palette.clusterText,
          lineColor:          palette.edge,
          textColor:          palette.nodeText,
          mainBkg:            palette.nodeBg,
          nodeBorder:         palette.nodeBorder,
          clusterBkg:         palette.clusterBg,
          clusterBorder:      palette.nodeBorder,
          edgeLabelBackground: palette.clusterBg,
        },
      })
      // Strip inline style/classDef directives so the themed palette isn't
      // overridden by hardcoded fills/strokes stored in Sanity content.
      // Also strip `:::className` inline class markers referenced by those
      // stripped classDefs so Mermaid doesn't error on unknown classes.
      const themedCode = resolvedCode
        .split('\n')
        .filter((line) => !/^\s*(style|classDef|class)\s/.test(line))
        .join('\n')
        .replace(/:::\w+/g, '')

      // Generate unique ID for each render to avoid collisions
      const renderId = `${renderIdRef.current}-${Date.now()}`
      const { svg } = await mermaid.render(renderId, themedCode)
      if (containerRef.current) {
        containerRef.current.innerHTML = svg
      }
    } catch (err) {
      setError(err.message || 'Failed to render diagram')
    }
  }, [resolvedCode])

  useEffect(() => {
    renderDiagram()
    // Re-render on theme change
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === 'data-theme') {
          renderDiagram()
          break
        }
      }
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [renderDiagram])

  if (!code) return null

  return (
    <section
      className={[styles.mermaidSection, className].filter(Boolean).join(' ')}
      id={sectionId}
    >
      {error ? (
        <pre className={styles.mermaidError}>{error}</pre>
      ) : (
        <div
          ref={containerRef}
          className={styles.mermaidContainer}
          aria-label={caption || 'Diagram'}
          role="img"
        />
      )}
      {caption && (
        <p className={styles.mermaidCaption}>{caption}</p>
      )}
    </section>
  )
}

// HTML Section Component
// htmlSection — renders raw HTML as-is; no sanitization applied
// dangerouslySetInnerHTML does not execute <script> tags, so we re-append them
// as real DOM script elements after mount so embedded charts/widgets initialise.
//
// ACCEPTED RISK (ST-16, decided 2026-08-21): documented rather than sanitized.
// Audited every published htmlSection use (query in ST-16's epic doc) — 6
// documents, 11 section instances, exactly one <script> tag in the entire
// corpus (an external player.vimeo.com API script). Everything else is an
// <iframe> embed or static SVG/CSS, neither of which needs this re-execution
// path at all — iframes render and execute independently of it.
//
// This stays acceptable only while ALL of the following hold. If any stops
// being true, revisit (schema-conventions.md #htmlSection):
//   - Bex is the only author of htmlSection content (single trusted author)
//   - No user-submitted or third-party-authored HTML reaches this field
//   - No embed source outside a small set of known providers (Figma, Lucid,
//     Vimeo, YouTube today) — a new provider is a re-audit trigger, not an
//     automatic addition
function HtmlSection({ section }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const scripts = Array.from(container.querySelectorAll('script'))
    scripts.forEach((oldScript) => {
      const newScript = document.createElement('script')
      if (oldScript.src) {
        newScript.src = oldScript.src
        newScript.async = true
      } else {
        newScript.textContent = oldScript.textContent
      }
      oldScript.replaceWith(newScript)
    })
  }, [section.html])

  if (!section.html) return null
  return (
    <div
      ref={containerRef}
      className="st-html-section"
      id={section._sectionId}
      dangerouslySetInnerHTML={{ __html: section.html }}
    />
  )
}

// Callout Section Component (EPIC-0164, upgraded to Portable Text in EPIC-0173)
function CalloutSection({ section }) {
  const stats = useStats(hasStatsTokens(section.body))
  if (!section.body) return null
  // body can be Portable Text (array) or legacy plain text (string)
  const isPortableText = Array.isArray(section.body)
  return (
    <div className={styles.calloutSection} id={section._sectionId}>
      <Callout variant={section.variant} number={section.number} title={section.title}>
        {isPortableText ? (
          <PortableText value={preprocessPortableText(section.body, stats)} components={portableTextComponents} />
        ) : (
          <p style={{ whiteSpace: 'pre-line' }}>{section.body}</p>
        )}
      </Callout>
    </div>
  )
}

// TL;DR (ST-292) — the document's `tldr` field, inserted as a synthetic section by
// lib/tldr.js withTldr(). Inset `summary` variant: a <section> region named "TL;DR".
// No anchor id: it is not a heading and stays out of On this page.
function TldrSection({ section }) {
  const stats = useStats(hasStatsTokens(section.body))
  return (
    <Inset variant="summary">
      <PortableText value={preprocessPortableText(section.body, stats)} components={portableTextComponents} />
    </Inset>
  )
}

// CTA Section Component
function CTASection({ section }) {
  const { heading, description, buttons } = section

  return (
    <section className={styles.ctaSection} id={section._sectionId}>
      {heading && <h2 className={styles.ctaHeading}>{heading}</h2>}
      {description && <p className={styles.ctaDescription}>{description}</p>}
      {buttons && buttons.length > 0 && (
        <ButtonGroup align="center">
          {buttons.map((button, index) => (
            <Button
              key={index}
              variant={mapCtaStyle(button.style)}
              href={button.url}
              openInNewTab={button.openInNewTab}
              onClickCapture={() => trackCtaClick({ label: button.text, style: button.style, section: 'cta_section', url: button.url })}
            >
              {button.text}
            </Button>
          ))}
        </ButtonGroup>
      )}
    </section>
  )
}

// Accordion Section Component (SUG-44)
function AccordionSection({ section }) {
  const stats = useStats(hasStatsTokens(...(section.items ?? []).map((item) => item.content)))
  if (!section.items || section.items.length === 0) return null
  const accordionItems = section.items.map((item) => ({
    id: item._key,
    trigger: item.title,
    content: item.content ? (
      <PortableText value={preprocessPortableText(item.content, stats)} components={portableTextComponents} />
    ) : null,
  }))
  return (
    <div className={styles.accordionSection} id={section._sectionId}>
      {section.heading && (
        <h2 className={styles.sectionHeading}>{section.heading}</h2>
      )}
      <Accordion
        items={accordionItems}
        multi={section.multi ?? false}
        numbered={section.numbered ?? false}
        numberPrefix={section.numberPrefix ?? 'Q'}
      />
    </div>
  )
}

// Cited Block Section Component (SUG-96)
// citedBlock — callout-style box (top/bottom rules + bg tint) with heading + body prose,
// and an optional "Further reading" reference strip below the box.
function CitedBlockSection({ section }) {
  const stats = useStats(hasStatsTokens(section.body))
  if (!section.heading && !section.body) return null
  return (
    <div className={styles.citedBlockSection} id={section._sectionId}>
      <div className={styles.citedBlockBox}>
        {section.heading && <h3 className={styles.citedBlockHeading}>{section.heading}</h3>}
        {section.body && (
          <div className={styles.citedBlockBody}>
            <PortableText value={preprocessPortableText(section.body, stats)} components={portableTextComponents} />
          </div>
        )}
        {section.references?.length > 0 && (
          <div className={styles.citedBlockRefs}>
            <ul className={styles.citedBlockRefsList}>
              {section.references.map((ref, i) => (
                <li key={ref._id ?? i}>
                  <Link to={getCanonicalPath({ docType: ref._type, slug: ref.slug })}>
                    {ref.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

// cardSection — optional label + grid of StatCard primitives.
function StatCardSectionRenderer({ section }) {
  if (!section.items?.length) return null
  return (
    <div className={styles.statCardSection} id={section._sectionId}>
      {(section.number || section.name || section.title || section.kicker) && (
        <SectionLabel
          number={section.number}
          name={section.name}
          title={section.title}
          kicker={section.kicker}
        />
      )}
      <Grid spacing="0" accentTop accentColor="ink" columns={4} tabletColumns={2}>
        {section.items.map((item, i) => (
          <StatCard
            key={item._key ?? i}
            label={item.metric}
            value={item.valueAfter}
            sub={item.valueBefore || undefined}
            body={item.impactStatement || undefined}
            foot={item.evidenceType || undefined}
          />
        ))}
      </Grid>
    </div>
  )
}

// Named export — allows hub pages to render a single Mermaid diagram without
// the full PageSections section-builder machinery.
export { MermaidDiagram }

// Main Section Renderer
// context="detail" — sections inherit containment from parent .detailPage (no own max-width / padding-inline)
// context="full"   — sections self-contain (default, used on standalone pages)
export default function PageSections({ sections, context = 'full', docMeta }) {
  if (!sections || sections.length === 0) return null

  const content = sections.map((section) => {
    const key = section._key
    // Anchor ID for TOC links (SUG-69 page sidebar)
    const sectionId = key ? `section-${key}` : undefined

    switch (section._type) {
      case 'heroSection':
      case 'hero':
        // Thread document metadata (date, status, readingTime) to hero for the metadata line
        return <HeroSection key={key} section={docMeta ? { ...section, _meta: docMeta, _sectionId: sectionId } : { ...section, _sectionId: sectionId }} />
      case 'textSection':
        return <TextSection key={key} section={{ ...section, _sectionId: sectionId }} />
      case 'imageGallery':
        return <ImageGallerySection key={key} section={{ ...section, _sectionId: sectionId }} />
      case 'ctaSection':
        return <CTASection key={key} section={{ ...section, _sectionId: sectionId }} />
      case 'htmlSection':
        return <HtmlSection key={key} section={{ ...section, _sectionId: sectionId }} />
      case 'cardBuilderSection':
        return <CardBuilderSection key={key} section={{ ...section, _sectionId: sectionId }} />
      case 'calloutSection':
        return <CalloutSection key={key} section={{ ...section, _sectionId: sectionId }} />
      case 'tldr':
        return <TldrSection key={key} section={section} />
      case 'mermaidSection': {
        const mermaidWidthClass = section.width === 'full' ? styles.mermaidSectionFull : section.width === 'wide' ? styles.mermaidSectionWide : undefined
        return <MermaidDiagram key={key} _key={key} code={section.code} caption={section.caption} sectionId={sectionId} className={mermaidWidthClass} />
      }
      case 'accordionSection':
        return <AccordionSection key={key} section={{ ...section, _sectionId: sectionId }} />
      case 'trustReportSection':
        return (
          // The fallback carries the section id so an #anchor resolves before the chunk lands.
          <Suspense key={key} fallback={<div id={sectionId} />}>
            <TrustReportSection section={{ ...section, _sectionId: sectionId }} />
          </Suspense>
        )
      case 'citedBlock':
        return <CitedBlockSection key={key} section={{ ...section, _sectionId: sectionId }} />
      case 'cardSection':
        return <StatCardSectionRenderer key={key} section={{ ...section, _sectionId: sectionId }} />
      default:
        console.warn(`Unknown section type: ${section._type}`)
        return null
    }
  })

  if (context === 'detail') {
    return <div className={styles.detailContext}>{content}</div>
  }

  return <div className={styles.fullContext}>{content}</div>
}
