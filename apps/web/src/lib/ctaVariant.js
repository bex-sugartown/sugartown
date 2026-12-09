/**
 * ctaVariant — maps a Sanity CTA `style` value to a DS Button variant.
 * Shared by Header (header CTA) and PageSections (hero and CTA sections).
 * 'ghost' is kept for Sanity docs saved before the tertiary rename.
 */
const CTA_STYLE_TO_VARIANT = { primary: 'primary', secondary: 'secondary', tertiary: 'tertiary', ghost: 'tertiary' }

export function mapCtaStyle(style, fallback = 'primary') {
  return CTA_STYLE_TO_VARIANT[style] || fallback
}
