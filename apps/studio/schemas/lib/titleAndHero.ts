/**
 * Title field label and hero-aware list preview (#306)
 *
 * `title` is public: it sets the browser tab, the search result title (seo.js auto mode) and the
 * slug. The heading readers see is the hero section's. These helpers keep the label honest and
 * put the hero heading in the Studio list wherever it differs from the title.
 *
 * Shared by article, caseStudy, node, page and releaseNote. Every document of those types has its
 * hero at sections[0] (checked 2026-12-03: 118 of 118), so the preview selects that path.
 */
export const TITLE_FIELD_TITLE = 'Title (search and browser tab)'

export const TITLE_FIELD_DESCRIPTION =
  'Shown in the browser tab and search results, and used to generate the slug. Readers see the Hero Section heading on the page, not this. (max. 100 characters)'

/** Spread into a document's `preview.select`. */
export const heroPreviewSelect = {
  heroType: 'sections.0._type',
  heroHeading: 'sections.0.heading',
}

const normalise = (s?: string) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/**
 * Prefixes `subtitle` with the hero heading when it says something other than the title.
 * A hero heading the title already contains (a shortening, or a heading plus subheading split) counts as the same.
 */
export function withHeroSubtitle(
  title: string | undefined,
  heroType: string | undefined,
  heroHeading: string | undefined,
  subtitle?: string,
): string | undefined {
  const heading = heroHeading?.trim()
  const isHero = heroType === 'heroSection' || heroType === 'hero'
  if (!isHero || !heading || normalise(title).includes(normalise(heading))) return subtitle
  return [`Hero: ${heading}`, subtitle].filter(Boolean).join(' · ')
}
