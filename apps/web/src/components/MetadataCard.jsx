/**
 * MetadataCard — structured metadata surface for content detail pages.
 * (Colloquially: "MetaCard" throughout the codebase.)
 *
 * SUG-52 card-catalog aesthetic:
 * - Dotted neutral outline (shared --st-margin-* aesthetic tokens)
 * - bg-through-gap interior dividers (zero CSS borders inside)
 * - Scalar fields in a wrapping row
 * - Chip sections span full width below scalar row
 *
 *   PROJ-001
 *   AUTHOR  Bex    STATUS  Operationalized    TYPE  Node
 *   TOOLS   [Claude Code] [Sanity]
 *   CATEGORY [Engineering & DX]
 *   TAGS    [table] [ux] [portable text] ...
 *                                    PUBLISHED  Apr 1 2026
 *
 * All props are optional — a row is suppressed entirely when its value is absent.
 * Returns null when no content would render (guards against empty card in UI).
 *
 * Used by: NodePage, ArticlePage, CaseStudyPage, ProjectDetailPage, RootPage.
 */
import { Link } from 'react-router-dom'
import { Chip } from '../design-system'
import { getAuthorByline, getPrimaryAuthor } from '../lib/person'
import { getCanonicalPath, GLOSSARY_ROUTES, TAXONOMY_NAMESPACES } from '../lib/routes'
import { formatDate } from '../lib/formatDate'
import styles from './MetadataCard.module.css'

// ─── Display label maps (mirror Sanity schema option lists) ───────────────────

// Node evolution values (node.ts status field)
// Project lifecycle values (project.ts status field)
const STATUS_LABELS = {
  // Node evolution
  exploring:      'Exploring',
  validated:      'Validated',
  operationalized:'Operationalized',
  deprecated:     'Deprecated',
  evergreen:      'Evergreen',
  // Project lifecycle
  dreaming:       'Dreaming',
  designing:      'Designing',
  developing:     'Developing',
  testing:        'Testing',
  deploying:      'Deploying',
  iterating:      'Iterating',
}

const CONTRACT_TYPE_LABELS = {
  'full-time':  'Full-time',
  'contract':   'Contract',
  'freelance':  'Freelance',
  'advisory':   'Advisory',
}

const COMPANY_SIZE_LABELS = {
  startup:    'Startup',
  smb:        'SMB',
  enterprise: 'Enterprise',
  agency:     'Agency',
  internal:   'Internal',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Short mono-friendly date: "Feb 28 2026" */
function formatDateShort(dateStr) {
  if (!dateStr) return null
  const month = formatDate(dateStr, { month: 'short' }, 'en-US')
  if (!month) return null
  const d = new Date(dateStr)
  return `${month} ${d.getUTCDate()} ${d.getUTCFullYear()}`
}

/** Format date range: "Jan 2024 – Mar 2026" or "Jan 2024 – Present" */
function formatDateRange(dateRange) {
  if (!dateRange?.startDate) return null
  const fmt = (d) => formatDate(d, { month: 'short', year: 'numeric' }, 'en-US')
  const start = fmt(dateRange.startDate)
  const end = dateRange.endDate ? fmt(dateRange.endDate) : 'Present'
  return `${start} – ${end}`
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function MetadataCard({
  // Content fields
  authors,
  contentType,
  contentTypeHref,
  publishedAt,
  version,
  status,
  client,
  employer,
  contractType,
  industry,
  companySize,
  region,
  role,
  dateRange,
  tools,
  readingTime,
  // Project-specific fields
  projectId,
  // Taxonomy
  categories,
  tags,
  inlineTerms,
  projects,
  // Slots
  draftBadge,
}) {
  const statusKey       = status?.toLowerCase().replace(/[\s_]+/g, '-')
  const authorByline    = getAuthorByline(authors)
  const primaryAuthor   = getPrimaryAuthor(authors)
  const contractDisplay     = contractType ? (CONTRACT_TYPE_LABELS[contractType] ?? contractType) : null
  const companySizeDisplay  = companySize  ? (COMPANY_SIZE_LABELS[companySize]  ?? companySize)  : null
  const industryDisplay     = industry?.length > 0 ? industry.join(', ') : null
  const dateRangeDisplay = formatDateRange(dateRange)
  const publishedDisplay = formatDateShort(publishedAt)

  // Author value — <Link> when person has a slug, plain text otherwise
  let authorValue = null
  if (authorByline) {
    if (primaryAuthor?.slug) {
      const personPath = getCanonicalPath({ docType: 'person', slug: primaryAuthor.slug })
      authorValue = (
        <Link to={personPath} className={styles.authorLink}>
          {authorByline}
        </Link>
      )
    } else {
      authorValue = authorByline
    }
  }

  // ── Call number: project ID + name as catalog-card shelf label ───────────
  const callNumber = projectId || projects?.[0]?.projectId || null
  const callNumberProject = projects?.[0]
  const callNumberName = callNumberProject?.name || null
  const callNumberPath = callNumberProject?.slug
    ? getCanonicalPath({ docType: 'project', slug: callNumberProject.slug })
    : null

  // Type value — <Link> when contentTypeHref is provided, plain text otherwise
  const typeValue = contentType
    ? contentTypeHref
      ? <Link to={contentTypeHref} className={styles.typeLink}>{contentType}</Link>
      : contentType
    : null

  // ── Scalar fields — flat list, rendered in a wrapping flex row ──────────
  const scalarFields = [
    authorValue      && { label: 'Author',        value: authorValue },
    typeValue        && { label: 'Type',           value: typeValue },
    version          && { label: 'Version',        value: version },
    statusKey        && { label: 'Status',         value: STATUS_LABELS[statusKey] ?? status },
    client           && { label: 'Client',         value: client },
    employer         && { label: 'Employer',       value: employer },
    contractDisplay  && { label: 'Contract',       value: contractDisplay },
    companySizeDisplay && { label: 'Company Size', value: companySizeDisplay },
    industryDisplay  && { label: 'Industry',       value: industryDisplay },
    region           && { label: 'Region',         value: region },
    role             && { label: 'Role',           value: role },
    dateRangeDisplay && { label: 'Date Range',     value: dateRangeDisplay },
    readingTime      && { label: 'Reading Time',   value: `${readingTime} min` },
    publishedDisplay && { label: version ? 'Released' : 'Published', value: publishedDisplay },
  ].filter(Boolean)

  // ── Chip / taxonomy guards ──────────────────────────────────────────────
  const validTools    = tools?.filter((t) => t && t.name) ?? []
  const hasTools      = validTools.length > 0
  const hasCategories = categories?.length > 0
  const hasTags       = tags?.length > 0

  // Terms = glossary terms linked inline in the body (extracted from PT markDefs), deduped by _id.
  // The content-level relatedTerms field was retired by #136 (2026-09-25): an unlinked term is not
  // evidence the text engages with it, so it no longer shows here.
  const seenTermIds = new Set()
  const terms = (inlineTerms ?? [])
    .filter((t) => t?._id && !seenTermIds.has(t._id) && seenTermIds.add(t._id))
  const hasTerms = terms.length > 0

  // Project chips only when no call number ID available (fallback)
  const hasProjects      = projects?.length > 0
  const showProjectChips = hasProjects && !callNumber

  const hasScalars = scalarFields.length > 0

  if (
    !callNumber && !hasScalars && !hasTools &&
    !showProjectChips && !hasCategories && !hasTags && !hasTerms && !draftBadge
  ) return null

  // Check if any chip sections exist
  const hasChips = hasTools || showProjectChips || hasCategories || hasTags || hasTerms

  // Archive paths for chip label links
  const toolsArchivePath = `/${TAXONOMY_NAMESPACES.tool}`
  const categoriesArchivePath = `/${TAXONOMY_NAMESPACES.category}`
  const tagsArchivePath = `/${TAXONOMY_NAMESPACES.tag}`
  const termsArchivePath = GLOSSARY_ROUTES.root

  return (
    <aside className={styles.metadataCard}>

        {/* Draft badge — upper-right corner */}
        {draftBadge && (
          <div className={styles.draftBadgeSlot}>
            {draftBadge}
          </div>
        )}

        {/* Scalar fields — wrapping flex row with bg-through-gap dividers */}
        {(callNumber || hasScalars) && (
          <div className={`${styles.scalarRow} ${!hasChips ? styles.noChipsBelow : ''}`.trim()}>

            {/* Call number — project ID + name as catalog shelf label */}
            {callNumber && (
              <div className={styles.scalarField}>
                <p className={styles.scalarLabel}>Project</p>
                <p className={styles.callNumber}>
                  {callNumberPath ? (
                    <Link to={callNumberPath} className={styles.callNumberLink}>
                      {callNumber}{callNumberName ? ` ${callNumberName}` : ''}
                    </Link>
                  ) : (
                    <>{callNumber}{callNumberName ? ` ${callNumberName}` : ''}</>
                  )}
                </p>
              </div>
            )}

            {scalarFields.map((field) => (
              <div key={field.label} className={styles.scalarField}>
                <p className={styles.scalarLabel}>{field.label}</p>
                <p className={styles.scalarValue}>{field.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Chip sections — full-width rows with bg-through-gap */}
        {hasChips && (
          <div className={styles.chipColumns}>

            {/* Tools + Categories — side by side per SUG-52 mock */}
            {(hasTools || hasCategories) && (
              <div className={styles.chipRowPair}>
                {hasTools && (
                  <div className={styles.chipRow}>
                    <p className={styles.chipLabel}>
                      <Link to={toolsArchivePath} className={styles.chipLabelLink}>Tools</Link>
                    </p>
                    <ul className={styles.chipList}>
                      {validTools.map((tool) => (
                        <li key={tool._id}>
                          <Chip
                            variant="tag"
                            label={tool.name}
                            href={tool.slug ? getCanonicalPath({ docType: 'tool', slug: tool.slug }) : undefined}
                            size="sm"
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {hasCategories && (
                  <div className={styles.chipRow}>
                    <p className={styles.chipLabel}>
                      <Link to={categoriesArchivePath} className={styles.chipLabelLink}>Category</Link>
                    </p>
                    <ul className={styles.chipList}>
                      {categories.map((cat) => (
                        <li key={cat._id}>
                          <Chip
                            variant="tag"
                            label={cat.name}
                            href={cat.slug ? getCanonicalPath({ docType: 'category', slug: cat.slug }) : undefined}
                            size="sm"
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {showProjectChips && (
              <div className={styles.chipRow}>
                <p className={styles.chipLabel}>Project</p>
                <ul className={styles.chipList}>
                  {projects.map((project) => (
                    <li key={project._id}>
                      <Chip
                        variant="tag"
                        label={project.name}
                        dotColor={project.colorHex}
                        href={project.slug ? getCanonicalPath({ docType: 'project', slug: project.slug }) : undefined}
                        size="sm"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Terms + Tags — side by side per SUG-193 mock; pair suppressed when both absent */}
            {(hasTerms || hasTags) && (
              <div className={styles.chipRowPair}>
                {hasTerms && (
                  <div className={styles.chipRow}>
                    <p className={styles.chipLabel}>
                      <Link to={termsArchivePath} className={styles.chipLabelLink}>Terms</Link>
                    </p>
                    <ul className={styles.chipList}>
                      {terms.map((t) => (
                        <li key={t._id}>
                          <Chip
                            variant="tag"
                            label={t.abbreviation ?? t.term}
                            href={t.slug ? getCanonicalPath({ docType: 'glossaryTerm', slug: t.slug }) : undefined}
                            size="sm"
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {hasTags && (
                  <div className={styles.chipRow}>
                    <p className={styles.chipLabel}>
                      <Link to={tagsArchivePath} className={styles.chipLabelLink}>Tags</Link>
                    </p>
                    <ul className={styles.chipList}>
                      {tags.map((tag) => (
                        <li key={tag._id}>
                          <Chip
                            variant="tag"
                            label={tag.name}
                            href={tag.slug ? getCanonicalPath({ docType: 'tag', slug: tag.slug }) : undefined}
                            size="sm"
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

    </aside>
  )
}
