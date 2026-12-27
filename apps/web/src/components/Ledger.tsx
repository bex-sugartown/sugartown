/**
 * Ledger: the record of one piece of content, at the top of its detail page. Contract: Ledger.contract.md.
 * Fields first, then linked chips, in two DescriptionList layouts. An empty field draws nothing.
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { DescriptionItem } from '@sugartown/design-system'
import { Chip, DescriptionList } from '../design-system'
import { getAuthorByline, getPrimaryAuthor } from '../lib/person'
import { getCanonicalPath, GLOSSARY_ROUTES, TAXONOMY_NAMESPACES } from '../lib/routes'
import { formatDate } from '../lib/formatDate'
import styles from './Ledger.module.css'

interface DateRange {
  startDate?: string
  endDate?: string
}

interface Named {
  _id: string
  name: string
  slug?: string
}

interface Person extends Named {
  shortName?: string
}

interface Project extends Named {
  projectId?: string
  colorHex?: string
}

interface Term {
  _id: string
  term: string
  abbreviation?: string
  slug?: string
}

export interface LedgerProps {
  /** The first author is shown, linked when the person has a slug. */
  authors?: Person[]
  /** Display name of the document type, such as "Case Study". */
  contentType?: string
  /** Links the type to its archive. */
  contentTypeHref?: string
  /** ISO date. Labelled "Released" when `version` is set, "Published" otherwise. */
  publishedAt?: string
  /** Release version. */
  version?: string
  /** Schema value, shown as its display label. */
  status?: string
  client?: string
  employer?: string
  /** Schema value, shown as its display label. */
  contractType?: string
  industry?: string[]
  /** Schema value, shown as its display label. */
  companySize?: string
  region?: string
  role?: string
  /** A person's job titles, in order. */
  titles?: string[]
  /** The categories a person works in, labelled "Skills". */
  expertise?: Named[]
  /** A range with no end date reads "Present". */
  dateRange?: DateRange
  tools?: Named[]
  /** Minutes. */
  readingTime?: number
  /** Shown as the first field, in place of the first project's own ID. */
  projectId?: string
  categories?: Named[]
  tags?: Named[]
  /** Glossary terms linked in the body. A term given twice is shown once. */
  inlineTerms?: Term[]
  /** The first project is a field when it has an ID. With no ID, every project is a chip. */
  projects?: Project[]
  /** Drawn over the upper-right corner. */
  draftBadge?: ReactNode
}

// ─── Display label maps (mirror Sanity schema option lists) ───────────────────

// Node evolution values (node.ts status field)
// Project lifecycle values (project.ts status field)
const STATUS_LABELS: Record<string, string> = {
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

const CONTRACT_TYPE_LABELS: Record<string, string> = {
  'full-time':  'Full-time',
  'contract':   'Contract',
  'freelance':  'Freelance',
  'advisory':   'Advisory',
}

const COMPANY_SIZE_LABELS: Record<string, string> = {
  startup:    'Startup',
  smb:        'SMB',
  enterprise: 'Enterprise',
  agency:     'Agency',
  internal:   'Internal',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Short mono-friendly date: "Feb 28 2026" */
function formatDateShort(dateStr?: string) {
  if (!dateStr) return null
  const month = formatDate(dateStr, { month: 'short' }, 'en-US')
  if (!month) return null
  const d = new Date(dateStr)
  return `${month} ${d.getUTCDate()} ${d.getUTCFullYear()}`
}

/** Format date range: "Jan 2024 – Mar 2026" or "Jan 2024 – Present" */
function formatDateRange(dateRange?: DateRange) {
  if (!dateRange?.startDate) return null
  const fmt = (d: string) => formatDate(d, { month: 'short', year: 'numeric' }, 'en-US')
  const start = fmt(dateRange.startDate)
  const end = dateRange.endDate ? fmt(dateRange.endDate) : 'Present'
  return `${start} – ${end}`
}

// ─── Component ────────────────────────────────────────────────────────────────

/** One chip row, or nothing when there are no chips. */
function chipRow(
  id: string,
  label: string,
  archivePath: string | null,
  docType: string,
  entries: { _id: string; name: string; slug?: string; color?: string }[],
): DescriptionItem | null {
  if (entries.length === 0) return null
  return {
    id,
    label: archivePath ? <Link to={archivePath} className={styles.labelLink}>{label}</Link> : label,
    value: (
      <ul className={styles.chipList}>
        {entries.map(({ _id, name, slug, color }) => (
          <li key={_id}>
            <Chip
              variant="tag"
              size="sm"
              label={name}
              color={color}
              href={slug ? getCanonicalPath({ docType, slug }) : undefined}
            />
          </li>
        ))}
      </ul>
    ),
  }
}

/** Drops the fields and rows that have no value. */
function present(items: (DescriptionItem | null | undefined | false | '' | 0)[]): DescriptionItem[] {
  return items.filter((item): item is DescriptionItem => Boolean(item))
}

export default function Ledger({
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
  titles,
  expertise,
  dateRange,
  tools,
  readingTime,
  projectId,
  categories,
  tags,
  inlineTerms,
  projects,
  draftBadge,
}: LedgerProps) {
  const valueLink = (href: string | null | undefined, text: string) =>
    href ? <Link to={href} className={styles.valueLink}>{text}</Link> : text

  const statusKey = status?.toLowerCase().replace(/[\s_]+/g, '-')
  const byline = getAuthorByline(authors)
  const authorSlug = (getPrimaryAuthor(authors) as Person | null)?.slug
  const dateRangeDisplay = formatDateRange(dateRange)
  const publishedDisplay = formatDateShort(publishedAt)

  const project = projects?.[0]
  const callNumber = projectId || project?.projectId

  const fields = present([
    callNumber && {
      label: 'Project',
      value: valueLink(
        project?.slug && getCanonicalPath({ docType: 'project', slug: project.slug }),
        project?.name ? `${callNumber} ${project.name}` : callNumber,
      ),
    },
    byline && {
      label: 'Author',
      value: valueLink(authorSlug && getCanonicalPath({ docType: 'person', slug: authorSlug }), byline),
    },
    contentType && { label: 'Type', value: valueLink(contentTypeHref, contentType) },
    version && { label: 'Version', value: version },
    statusKey && { label: 'Status', value: STATUS_LABELS[statusKey] ?? status },
    client && { label: 'Client', value: client },
    employer && { label: 'Employer', value: employer },
    contractType && { label: 'Contract', value: CONTRACT_TYPE_LABELS[contractType] ?? contractType },
    companySize && { label: 'Company Size', value: COMPANY_SIZE_LABELS[companySize] ?? companySize },
    industry?.length && { label: 'Industry', value: industry.join(', ') },
    region && { label: 'Region', value: region },
    role && { label: 'Role', value: role },
    dateRangeDisplay && { label: 'Date Range', value: dateRangeDisplay },
    readingTime && { label: 'Reading Time', value: `${readingTime} min` },
    publishedDisplay && { label: version ? 'Released' : 'Published', value: publishedDisplay },
  ])

  // Only terms linked in the body: an unlinked term is not evidence the text engages with it (#136).
  const terms = [...new Map((inlineTerms ?? []).filter((t) => t?._id).map((t) => [t._id, t])).values()]

  const rowSections = [
    [titles?.length && { id: 'titles', label: 'Titles', value: titles.join(', ') }],
    [chipRow('expertise', 'Skills', null, 'category', (expertise ?? []).filter((e) => e?.name))],
    [
      chipRow('tools', 'Tools', `/${TAXONOMY_NAMESPACES.tool}`, 'tool', (tools ?? []).filter((t) => t?.name)),
      chipRow('categories', 'Category', `/${TAXONOMY_NAMESPACES.category}`, 'category', categories ?? []),
    ],
    [
      !callNumber && chipRow('projects', 'Project', null, 'project',
        (projects ?? []).map((p) => ({ ...p, color: p.colorHex }))),
    ],
    [
      chipRow('terms', 'Terms', GLOSSARY_ROUTES.root, 'glossaryTerm',
        terms.map((t) => ({ ...t, name: t.abbreviation ?? t.term }))),
      chipRow('tags', 'Tags', `/${TAXONOMY_NAMESPACES.tag}`, 'tag', tags ?? []),
    ],
  ]
    .map(present)
    .filter((section) => section.length > 0)

  if (fields.length === 0 && rowSections.length === 0 && !draftBadge) return null

  return (
    <aside className={styles.ledger}>
      {draftBadge && <div className={styles.draftSlot}>{draftBadge}</div>}
      {fields.length > 0 && <DescriptionList layout="cells" items={fields} className={styles.section} />}
      {rowSections.map((items) => (
        <DescriptionList key={items[0].id} layout="rows" items={items} className={styles.section} />
      ))}
    </aside>
  )
}
