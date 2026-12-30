import { repoFileUrl } from '../../lib/routes'
import stats from '../../generated/stats.json'
import { formatMeasuredDate, statsMeasuredAt } from '../../lib/stats'
import SeoHead from '../../components/SeoHead'
import usePlatformHero from '../../components/PlatformLayout/PlatformHero'
import { CodeBlock, Grid, SectionLabel, StatTile } from '@sugartown/design-system'
import { MermaidDiagram } from '../../components/PageSections'
import styles from './PlatformHubPage.module.css'
import pageSectionStyles from '../../components/PageSections.module.css'
import architectureDiagram from '../../../../../docs/diagrams/diagram-platform-architecture-flow.mmd?raw'

const ARTIFACTS = [
  {
    eyebrow: 'PRD',
    title: 'Monorepo PRD',
    body: 'Monorepo architecture — pnpm workspaces, Turbo pipeline, package boundaries, and build conventions.',
    href: repoFileUrl('docs/briefs/PROJ-005-monorepo-prd.md'),
  },
  {
    eyebrow: 'Architecture',
    title: 'Monorepo Overview',
    body: 'Package topology, workspace structure, and dependency graph for the sugartown monorepo.',
    href: repoFileUrl('docs/architecture/monorepo-overview.md'),
  },
  {
    eyebrow: 'Architecture',
    title: 'Architecture Diagram',
    body: 'System-level diagram of app, studio, design system, and tooling layers.',
    href: repoFileUrl('docs/architecture/architecture-diagram.md'),
  },
]

// Claim table: docs/diagrams/redpen-platform-architecture-flow.md (#574).
const ARCHITECTURE_DIAGRAM = {
  _key: 'mono-architecture-flow',
  code: architectureDiagram,
  caption: 'Architecture flow',
}

// Counted from the workspaces at build time (scripts/stats/repo.js, #38).
const { apps, packages, sharedPackages } = /** @type {Partial<Record<string, number>>} */ (stats.repo ?? {})
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const word = (n) => WORDS[n] ?? String(n)
const sentence = (text) => text.charAt(0).toUpperCase() + text.slice(1)
const counted = apps != null && packages != null
const WHO = counted ? sentence(`${word(apps)} apps and ${word(packages)} packages`) : 'Apps and packages'
const measuredLabel = formatMeasuredDate(statsMeasuredAt(stats, []))

export default function MonorepoPage() {
  usePlatformHero({
    title: 'Monorepo',
    subtitle: `pnpm workspaces + Turborepo. ${WHO} share a single dependency graph with cached builds, enforced boundaries, and a gated release process.`,
  })
  return (
    <>
      <SeoHead
        title="Monorepo — Platform"
        description="Workspace topology, build pipeline, and dependency structure for sugartown.io."
      />
      <div className={styles.hub}>

        <div className={styles.statsSection}>
          <Grid spacing="0" accentTop accentColor="ink" tabletColumns={2}>
            <StatTile label="Packages" value={packages ?? '—'} />
            <StatTile label="Apps" value={apps ?? '—'} />
            <StatTile label="Shared packages" value={sharedPackages ?? '—'} />
            <StatTile label="Apps + packages" value={counted ? apps + packages : '—'} />
          </Grid>
          {measuredLabel && <p className={styles.sectionLede}>Measured {measuredLabel}</p>}
        </div>

        <section id="workspace-topology" className={styles.section}>
          <SectionLabel level="h2" number="§01" name="ARCHITECTURE" title="Workspace topology" kicker={counted ? `${apps} apps, ${packages} packages` : 'Apps and packages'} />
          <MermaidDiagram
            _key={ARCHITECTURE_DIAGRAM._key}
            code={ARCHITECTURE_DIAGRAM.code}
            caption={ARCHITECTURE_DIAGRAM.caption}
            className={pageSectionStyles.mermaidSectionWide}
          />
        </section>

        <section id="build-pipeline" className={styles.section}>
          <SectionLabel level="h2" number="§02" name="BUILD PIPELINE" title="How turbo moves work" />
          <CodeBlock
            code={`tokens:build  →  validate:tokens  →  type-check\n      ↓\n  storybook (chromatic VRT)\n      ↓\n  web build  →  validate:urls  →  validate:content\n      ↓\n  Netlify deploy  →  LHCI audit  →  CWV snapshot`}
            language="text"
            filename="build-pipeline.txt"
          />
        </section>

        <section id="monorepo-artifacts" className={styles.section}>
          <SectionLabel level="h2" number="§03" name="ARTIFACTS" title="Docs and configs" kicker={`${ARTIFACTS.length} documents`} className={styles.labelFlush} />
          <Grid spacing="0" accentTop accentColor="ink" columns={3}>
            {ARTIFACTS.map((a) => (
              <StatTile key={a.title} label={a.eyebrow} value={a.title} body={a.body} href={a.href} valueSize="xl" />
            ))}
          </Grid>
        </section>
      </div>
    </>
  )
}
