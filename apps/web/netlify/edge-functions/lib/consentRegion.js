// consentRegion.js — ST-293 Phase 2. Pure helpers for consent-region.js, testable under node.
//
// Opt-in consent (banner before any analytics) applies where GDPR, UK GDPR or the Swiss FADP
// apply: the EU, the rest of the EEA, the UK and Switzerland. Everywhere else analytics is on by
// default and the footer "Cookie settings" is the opt-out. An unknown country is treated as
// opt-in (fail closed).

// EU 27 + EEA (IS, LI, NO) + GB + CH. ISO 3166-1 alpha-2, as Netlify's context.geo reports it.
export const CONSENT_REQUIRED_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
  'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO',
  'GB', 'CH',
])

export const REGION_META_NAME = 'st-consent-region'

/** 'required' (banner first) or 'optional' (analytics on by default). */
export function regionFor(countryCode) {
  const code = typeof countryCode === 'string' ? countryCode.trim().toUpperCase() : ''
  if (!code) return 'required'
  return CONSENT_REQUIRED_COUNTRIES.has(code) ? 'required' : 'optional'
}

/** The HTML with the region meta tag added before </head>; unchanged if there is no </head>. */
export function injectRegionMeta(html, region) {
  const tag = `<meta name="${REGION_META_NAME}" content="${region === 'optional' ? 'optional' : 'required'}">`
  const i = html.indexOf('</head>')
  if (i === -1) return html
  return html.slice(0, i) + tag + html.slice(i)
}
