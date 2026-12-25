import { Link } from 'react-router-dom'
import { useSanityDoc, useSanityList } from '../lib/useSanityDoc'
import { latestArticleQuery, latestNodeQuery, releaseNoteSlugsQuery } from '../lib/queries'
import { getCanonicalPath } from '../lib/routes'
import { useReleaseNoteHref } from '../lib/useReleaseNoteHref'
import { Chip, Meter } from '../design-system'
import stats from '../generated/stats.json'
import { formatMeasuredDate, tokenSegments } from '../lib/stats'
import { formatDate } from '../lib/formatDate'

// #309: the kicker states when Lighthouse ran, not when the build ran. ST-347: the figures
// come from the monthly snapshot, so the date is the snapshot's run, not today's daily run.
function buildKicker() {
  const measured = formatMeasuredDate(stats.perfSnapshot?.lab?.fetchedAt ?? stats.perf?.fetchedAt)
  return measured ? `Lab · measured ${measured}` : 'Lab'
}
import { TRUST_LINKS } from '../lib/routes'
import { Table, TableWrap, SectionLabel } from '@sugartown/design-system'
import CwvSnapshot from './CwvSnapshot'
import StatTileSection from './StatTileSection'
import { releaseKindChipProps } from '../lib/releaseKindChip'
import styles from './TrustReportSection.module.css'

// ── Recent Releases Report ──────────────────────────────────────────────────

// Version links to the release note when one is published, else to the changelog.
const releaseColumns = (slugByVersion) => [
  {
    key:   'version',
    label: 'Version',
    width: '110px',
    render: (val) => {
      const slug = slugByVersion[val]
      return slug ? (
        <Link className={styles.versionLink} to={getCanonicalPath({ docType: 'releaseNote', slug })}>
          {val}
        </Link>
      ) : (
        <a className={styles.versionLink} href={TRUST_LINKS.changelog} target="_blank" rel="noopener noreferrer">
          {val}
        </a>
      )
    },
  },
  { key: 'date',       label: 'Date',        width: '110px',
    render: (val) => <span style={{ whiteSpace: 'nowrap' }}>{val}</span> },
  {
    key:    'kind',
    label:  'Kind',
    width:  '80px',
    render: (val) => <Chip variant="badge" size="sm" {...releaseKindChipProps(val)} />,
  },
  { key: 'descriptor', label: 'Description' },
]

function useReleaseColumns() {
  const { data } = useSanityList(releaseNoteSlugsQuery)
  return releaseColumns(Object.fromEntries((data ?? []).map((n) => [n.version, n.slug])))
}

function RecentReleasesReport() {
  const columns = useReleaseColumns()
  const releases = (stats.release?.latestN ?? []).filter(r => r.kind !== 'PATCH')

  return (
    <div className={styles.reportWrap}>
      <TableWrap>
        <Table tone="subdued" columns={columns} rows={releases} />
      </TableWrap>
      <div className={styles.reportFooter}>
        <a href={TRUST_LINKS.changelog} target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
          Full changelog
        </a>
      </div>
    </div>
  )
}

// ── Mini-releases Report ────────────────────────────────────────────────────

function MiniReleasesReport() {
  const columns = useReleaseColumns()
  const patches = stats.release?.latestPatches ?? []

  return (
    <div className={styles.reportWrap}>
      <TableWrap>
        <Table tone="subdued" columns={columns} rows={patches} />
      </TableWrap>
      <div className={styles.reportFooter}>
        <a href={TRUST_LINKS.changelog} target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
          Full changelog
        </a>
      </div>
    </div>
  )
}

// ── Recently Shipped Report ─────────────────────────────────────────────────

function formatTileDate(iso) {
  return formatDate(iso, { year: 'numeric', month: 'short', day: 'numeric' }, 'en-US')
}

const latestDocTile = (label, docType, { data, loading }) => ({
  key: docType,
  label,
  labelColor: 'brand',
  valueSize: 'lg',
  loading,
  value: data?.title,
  foot: [data?.category?.title, formatTileDate(data?.publishedAt)].filter(Boolean).join(' · '),
  href: data ? getCanonicalPath({ docType, slug: data.slug }) : undefined,
})

function RecentlyShippedReport({ label, className }) {
  const article = useSanityDoc(latestArticleQuery)
  const node = useSanityDoc(latestNodeQuery)
  const release = stats.release?.current
  const releaseHref = useReleaseNoteHref(release?.version)

  return (
    <StatTileSection
      {...label}
      className={className}
      columns={3}
      tiles={[
        {
          key: 'release',
          label: 'Release',
          labelColor: 'brand',
          valueSize: 'lg',
          value: release ? `v${release.version}` : '—',
          body: release?.descriptor,
          clampBody: true,
          foot: release ? `${release.date} · ${release.issueId ?? 'changelog'}` : undefined,
          href: releaseHref,
        },
        latestDocTile('Article', 'article', article),
        latestDocTile('Node', 'node', node),
      ]}
    />
  )
}

// ── Design System Stats Report ──────────────────────────────────────────────

function DesignSystemStatsReport({ label, className }) {
  const { ds } = stats
  const segments        = tokenSegments(ds)
  const dsComponents    = ds?.dsComponents ?? 0
  const webAdapters     = ds?.webAdapters ?? 0
  const dsWithStories   = ds?.dsComponentsWithStories ?? 0
  const coveragePct     = dsComponents > 0 ? Math.round((dsWithStories / dsComponents) * 100) : null
  const tokenCompliance = ds?.tokenCompliance ?? null
  const percent = (value) => ({ value: value ?? '—', unit: value != null ? '%' : undefined })

  return (
    <StatTileSection
      {...label}
      className={className}
      accentColor="brand"
      tiles={[
        {
          key: 'tokens',
          label: 'Design tokens',
          valueSize: 'display',
          value: ds?.tokens?.total ?? '—',
          bar: segments && <Meter label="Tokens by layer" segments={segments} />,
        },
        {
          key: 'components',
          label: 'Components',
          valueSize: 'display',
          value: dsComponents || '—',
          sub: webAdapters > 0 ? `+ ${webAdapters} web adapters` : undefined,
        },
        {
          key: 'coverage',
          label: 'Story coverage',
          valueSize: 'display',
          ...percent(coveragePct),
          sub: dsComponents > 0 ? `${dsWithStories} of ${dsComponents} DS components` : undefined,
        },
        {
          key: 'compliance',
          label: 'Token compliance',
          valueSize: 'display',
          ...percent(tokenCompliance),
          sub: 'CSS var refs using --st-* tokens',
        },
      ]}
      footer={
        <div className={styles.reportFooter}>
          <a href={TRUST_LINKS.storybook} target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
            Storybook
          </a>
          <a href={TRUST_LINKS.changelog} target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
            Changelog
          </a>
        </div>
      }
    />
  )
}

const REPORT_LABELS = {
  'recent-releases':     'Recent releases',
  'mini-releases':       'Mini-releases',
  'recently-shipped':    'Recently shipped',
  'design-system-stats': 'Design system',
  'cwv-snapshot':        'CWV Performance',
}

// One report under its label. `label` holds SectionLabel props; without it the report draws no label.
/** @param {{ reportKey: string, section: any, label?: any, className?: string }} props */
function ReportBlock({ reportKey, section, label, className }) {
  if (reportKey === 'recently-shipped')    return <RecentlyShippedReport label={label} className={className} />
  if (reportKey === 'design-system-stats') return <DesignSystemStatsReport label={label} className={className} />

  let body = null
  if (reportKey === 'recent-releases') body = <RecentReleasesReport />
  if (reportKey === 'mini-releases')   body = <MiniReleasesReport />
  if (reportKey === 'cwv-snapshot')    body = <CwvSnapshot section={section} />
  return (
    <div className={className}>
      {label && <SectionLabel {...label} />}
      {body}
    </div>
  )
}

// ── TrustReportSection ──────────────────────────────────────────────────────

export default function TrustReportSection({ section }) {
  const { heading, reports, reportType, _sectionId } = section ?? {}

  // Support legacy single-value reportType alongside new reports[] array.
  // recently-shipped is always rendered first regardless of Studio order.
  const rawList = reports?.length ? reports : (reportType ? [reportType] : [])
  const reportList = [
    ...rawList.filter(r => r === 'recently-shipped'),
    ...rawList.filter(r => r !== 'recently-shipped'),
  ]

  const sectionHeading = heading ? <h2 className={styles.sectionHeading}>{heading}</h2> : null

  if (reportList.length === 0) return null

  const kickerFor = (key) => (key === 'cwv-snapshot' ? buildKicker() : undefined)

  // Single report: a SectionLabel for these three, the plain h2 for the others.
  if (reportList.length === 1) {
    const key = reportList[0]
    const useSectionLabel = key === 'recently-shipped' || key === 'mini-releases' || key === 'cwv-snapshot'
    const label = useSectionLabel ? { name: heading || REPORT_LABELS[key], kicker: kickerFor(key) } : undefined
    return (
      <div id={_sectionId} className={styles.root}>
        {!useSectionLabel && sectionHeading}
        <ReportBlock reportKey={key} section={section} label={label} />
      </div>
    )
  }

  // Multiple reports: each under its own numbered SectionLabel.
  return (
    <div id={_sectionId} className={`${styles.root} ${styles.multiReportRoot}`}>
      {sectionHeading}
      {reportList.map((key, idx) => (
        <ReportBlock
          key={key}
          reportKey={key}
          section={section}
          className={styles.multiReportBlock}
          label={{ number: `0${idx + 1}`, name: REPORT_LABELS[key] ?? key, kicker: kickerFor(key) }}
        />
      ))}
    </div>
  )
}
