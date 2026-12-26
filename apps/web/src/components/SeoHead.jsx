/**
 * SeoHead — injects SEO meta tags into document.head for the current page.
 *
 * This is a client-side SPA (Vite + React, no SSR), so we use useEffect to
 * imperatively set document.head tags. Each tag is cleaned up when the
 * component unmounts (navigating away), preventing stale tags from leaking
 * between routes.
 *
 * Usage:
 *   import SeoHead from '../components/SeoHead'
 *   import { resolveSeo } from '../lib/seo'
 *   import { useSiteSettings } from '../lib/SiteSettingsContext'
 *
 *   const siteSettings = useSiteSettings()
 *   const seo = resolveSeo(doc, siteSettings)
 *   return <><SeoHead seo={seo} /><main>...</main></>
 *
 * Props:
 *   seo {object} — SeoResolved object from resolveSeo(). Canonical usage.
 *     .title         {string|null}
 *     .description   {string|null}
 *     .canonicalUrl  {string|null}
 *     .robots        { index: bool, follow: bool }
 *     .openGraph     { title, description, image: { asset: { url } }, type }
 *   title {string} — shorthand for static pages with no Sanity doc. Ignored when seo is provided.
 *   description {string} — shorthand for static pages with no Sanity doc. Ignored when seo is provided.
 *   heroImageUrl {string|null} — resolved URL for a hero/LCP image to preload
 *   jsonLd {object|null} — JSON-LD @graph object from generateJsonLd(). Injected
 *     as <script type="application/ld+json"> and removed on route change.
 */
import { useEffect, useMemo } from 'react'
import { urlFor } from '../lib/sanity'
import { shareImageTags } from '../lib/shareImage.js'

// ─── helpers ──────────────────────────────────────────────────────────────────

function setMeta(name, content, attr = 'name') {
  if (!content) return null
  let el = document.querySelector(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
  return el
}

function setLink(rel, href) {
  if (!href) return null
  let el = document.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
  return el
}

function removeEl(el) {
  if (el && el.parentNode) el.parentNode.removeChild(el)
}

// ─── component ────────────────────────────────────────────────────────────────

/** Pass `seo`, or the `title` and `description` shorthand.
 * @param {{ seo?: any, title?: string, description?: string, heroImageUrl?: string, jsonLd?: any }} props */
export default function SeoHead({ seo: seoProp, title: titleProp, description: descProp, heroImageUrl, jsonLd }) {
  // Shorthand: if no seo object, build a stable minimal one from title/description props.
  // useMemo prevents a new object reference on every render, keeping the useEffect dependency stable.
  const seo = useMemo(
    () => seoProp ?? (titleProp || descProp ? { title: titleProp, description: descProp } : null),
    [seoProp, titleProp, descProp]
  )

  useEffect(() => {
    if (!seo) return

    // ── <title> ──────────────────────────────────────────────────────────────
    const prevTitle = document.title
    if (seo.title) document.title = seo.title

    // ── <meta name="description"> ────────────────────────────────────────────
    const descEl = setMeta('description', seo.description)

    // ── <link rel="canonical"> ───────────────────────────────────────────────
    const canonEl = setLink('canonical', seo.canonicalUrl)

    // ── <meta name="robots"> ─────────────────────────────────────────────────
    const robotsContent =
      seo.robots
        ? [
            seo.robots.index ? 'index' : 'noindex',
            seo.robots.follow ? 'follow' : 'nofollow',
          ].join(', ')
        : null
    const robotsEl = setMeta('robots', robotsContent)

    // ── Open Graph ───────────────────────────────────────────────────────────
    const ogTitleEl = setMeta('og:title', seo.openGraph?.title, 'property')
    const ogDescEl = setMeta('og:description', seo.openGraph?.description, 'property')
    const ogTypeEl = setMeta('og:type', seo.openGraph?.type || 'website', 'property')
    const ogUrlEl = setMeta('og:url', seo.canonicalUrl, 'property')

    // og:image — shareImageTags() is shared with scripts/prerender-content.mjs (#239): a flagged
    // image's stamped copy (ST-181), else a 1200x630 crop. setMeta updates the prerendered tags.
    let ogImageEl = null
    let ogImageExtraEls = []
    const ogImageAsset = seo.openGraph?.image
    if (ogImageAsset) {
      try {
        const share = shareImageTags(ogImageAsset, urlFor)
        if (share) {
          ogImageEl = setMeta('og:image', share.url, 'property')
          ogImageExtraEls = [
            setMeta('og:image:width', share.width && String(share.width), 'property'),
            setMeta('og:image:height', share.height && String(share.height), 'property'),
            setMeta('og:image:alt', share.alt, 'property'),
          ]
        }
      } catch {
        // the URL builder may throw if the asset ref is malformed — fail silently
      }
    }

    // ── Hero image preload (LCP optimisation — EPIC-0182) ────────────────────
    let heroPreloadEl = null
    if (heroImageUrl) {
      heroPreloadEl = document.createElement('link')
      heroPreloadEl.setAttribute('rel', 'preload')
      heroPreloadEl.setAttribute('as', 'image')
      heroPreloadEl.setAttribute('href', heroImageUrl)
      document.head.appendChild(heroPreloadEl)
    }

    // ── JSON-LD structured data ───────────────────────────────────────────────
    // #82: scripts/prerender-content.mjs bakes the same JSON-LD into the static HTML (marked
    // data-prerendered). Drop it before adding ours so the page never carries two blocks.
    document.querySelectorAll('script[type="application/ld+json"][data-prerendered]').forEach(removeEl)
    let jsonLdEl = null
    if (jsonLd) {
      jsonLdEl = document.createElement('script')
      jsonLdEl.setAttribute('type', 'application/ld+json')
      jsonLdEl.textContent = JSON.stringify(jsonLd)
      document.head.appendChild(jsonLdEl)
    }

    // ── Twitter Card ─────────────────────────────────────────────────────────
    const twitterCardEl = setMeta('twitter:card', 'summary_large_image')
    const twitterTitleEl = setMeta('twitter:title', seo.openGraph?.title || seo.title)
    const twitterDescEl = setMeta('twitter:description', seo.openGraph?.description || seo.description)

    // ── Cleanup on unmount / seo change ──────────────────────────────────────
    return () => {
      document.title = prevTitle

      // Only remove elements this effect created (not pre-existing ones from
      // the static HTML template). We can't reliably tell the difference, so
      // we reset to empty content rather than removing the node — this avoids
      // flickering 404 pages from briefly showing the previous doc's title.
      if (descEl) descEl.setAttribute('content', '')
      removeEl(canonEl)
      if (robotsEl) robotsEl.setAttribute('content', '')
      if (ogTitleEl) ogTitleEl.setAttribute('content', '')
      if (ogDescEl) ogDescEl.setAttribute('content', '')
      if (ogTypeEl) ogTypeEl.setAttribute('content', '')
      if (ogUrlEl) ogUrlEl.setAttribute('content', '')
      removeEl(ogImageEl)
      ogImageExtraEls.forEach(removeEl)
      removeEl(jsonLdEl)
      if (twitterCardEl) twitterCardEl.setAttribute('content', '')
      if (twitterTitleEl) twitterTitleEl.setAttribute('content', '')
      if (twitterDescEl) twitterDescEl.setAttribute('content', '')
      removeEl(heroPreloadEl)
    }
  }, [seo, heroImageUrl, jsonLd])

  // Renders nothing — side-effects only
  return null
}
