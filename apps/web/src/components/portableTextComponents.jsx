/**
 * portableTextComponents.jsx — Shared PortableText serializer components
 *
 * Canonical link annotation and table block renderers used across all
 * PortableText rendering contexts (PageSections, ContentBlock, CardBuilderSection).
 *
 * Link resolution uses linkUtils.js for internal/external detection and
 * routes.js getCanonicalPath() for internal reference URL building.
 */
import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { getCanonicalPath } from '../lib/routes'
import { getLinkProps } from '../lib/linkUtils'
import { AnchorContext } from '../lib/AnchorContext'
import { Table, TableWrap } from '../design-system'
import { citedText } from '../lib/citedText'
import styles from './portableTextComponents.module.css'

/**
 * LinkAnnotation — shared PT link mark renderer.
 *
 * Handles three cases:
 * 1. Internal reference (type === 'internal') — uses getCanonicalPath + React Router <Link>
 * 2. External URL (type === 'external' or legacy href-only) — uses <a> with target/rel
 * 3. Missing/broken ref — renders children as plain text (no broken link)
 *
 * Backward compatible: existing link marks with only `href` (no `type` field)
 * are treated as external links (legacy behaviour).
 */
/** @param {{ value: any, children: any, className?: string }} props */
export function LinkAnnotation({ value, children, className }) {
  // An outer mark on the same span already drew an anchor: no nested <a> (#143).
  const insideAnchor = useContext(AnchorContext)

  // Resolve href: internal ref → canonical path, external → href/externalUrl
  let href
  if (value?.type === 'internal' && value?.internalSlug) {
    href = getCanonicalPath({
      docType: value.internalType,
      slug: value.internalSlug,
    })
  } else {
    href = value?.href || value?.externalUrl
  }

  // No href = broken/missing reference — render as plain text
  if (!href || insideAnchor) return <>{children}</>

  const { isExternal, linkProps } = getLinkProps(href, value?.openInNewTab)
  const linkClass = className || styles.link

  if (isExternal) {
    return (
      <AnchorContext.Provider value={true}>
        <a {...linkProps} className={linkClass}>
          {children}
        </a>
      </AnchorContext.Provider>
    )
  }

  return (
    <AnchorContext.Provider value={true}>
      <Link {...linkProps} className={linkClass}>
        {children}
      </Link>
    </AnchorContext.Provider>
  )
}

/**
 * TableBlock — shared PT `tableBlock` renderer (EPIC-0163, #337).
 *
 * The one table renderer for every PortableText context: page sections and
 * detail pages (Article, GlossaryTerm, PersonProfile, Archive, SiteGraph).
 * The editor's `variant` is one field for two components: `wide` goes to TableWrap, `responsive` to Table.
 */
export function TableBlock({ value }) {
  if (!value?.rows?.length) return null
  const { variant = 'default', tone = 'accent', hasHeaderRow = true, rows } = value
  const headerRow = hasHeaderRow ? rows[0] : null
  const bodyRows = hasHeaderRow ? rows.slice(1) : rows
  return (
    <TableWrap variant={variant === 'wide' ? 'wide' : 'default'}>
      <Table variant={variant === 'responsive' ? 'responsive' : 'default'} tone={tone}>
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
}
