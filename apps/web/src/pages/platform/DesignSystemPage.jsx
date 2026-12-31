import { Link } from 'react-router-dom'
import SeoHead from '../../components/SeoHead'
import usePlatformHero from '../../components/PlatformLayout/PlatformHero'
import { Table, TableWrap, Grid, SectionLabel, StatTile, Meter } from '@sugartown/design-system'
import { MermaidDiagram } from '../../components/PageSections'
import { PLATFORM_ROUTES, TRUST_LINKS, FIGJAM_URLS, repoFileUrl } from '../../lib/routes'
import stats from '../../generated/stats.json'
import { formatMeasuredDate, statsMeasuredAt, tokenSegments } from '../../lib/stats'
import { REGISTRY_SECTIONS } from '../../lib/registry'
import { REGISTRY_STORY } from '../../lib/registryStory'
import styles from './PlatformHubPage.module.css'
import tokenDiagram from '../../../../../docs/diagrams/diagram-platform-token-architecture.mmd?raw'

const ds = stats.ds ?? {}
const TOKEN_SEGMENTS = tokenSegments(ds)
const stories = stats.storybook?.stories
const measuredLabel = formatMeasuredDate(statsMeasuredAt(stats, []))

const REGISTRY_ROWS = REGISTRY_SECTIONS.map(({ heading, id, liveCount }) => ({
  id,
  name: heading,
  desc: REGISTRY_STORY[heading],
  count: liveCount,
}))
const REGISTRY_COLUMNS = [
  {
    key: 'name',
    label: 'Section',
    width: '190px',
    render: (name, row) => (
      <Link to={`${PLATFORM_ROUTES.dsRegistry}#${row.id}`} className={styles.schemaObjLink}>{name}</Link>
    ),
  },
  { key: 'desc', label: 'What it holds' },
  { key: 'count', label: 'Count', width: '80px' },
]

const ARTIFACTS = [
  {
    eyebrow: 'PRD',
    title: 'Design System PRD',
    body: 'Pink Moon v3.0: sharp surfaces, hot colour signal, Cormorant Garamond headings, zero radius.',
    href: repoFileUrl('docs/briefs/design-system/PROJ-003-design-system-prd.md'),
  },
  {
    eyebrow: 'Brand',
    title: 'Pink Moon Manifesto',
    body: 'Visual direction, typographic voice, and colour philosophy for the Athenaeum Tradition aesthetic.',
    href: repoFileUrl('docs/briefs/design-system/PROJ-003-pink-moon-manifesto.md'),
  },
  {
    eyebrow: 'Conventions',
    title: 'Token Naming',
    body: 'Concept-not-placement naming rules for --st-* tokens. Covers semantic, primitive, and theme layers.',
    href: repoFileUrl('docs/conventions/token-naming.md'),
  },
]

const TOKEN_DIAGRAM = {
  _key: 'ds-token-architecture',
  code: tokenDiagram,
  width: null,
  caption: 'Token architecture',
}

export default function DesignSystemPage() {
  usePlatformHero({
    title: 'Design System',
    subtitle: 'Pink Moon — sharp neutral surfaces, hot colour signal, and an Athenaeum Tradition typographic identity. Three packages, two themes, one token pipeline.',
  })
  return (
    <>
      <SeoHead
        title="Design System — Platform"
        description="Pink Moon design system — components, tokens, themes, and architecture for sugartown.io."
      />
      <div className={styles.hub}>

        <div className={styles.statsSection}>
          <Grid spacing="0" accentTop accentColor="ink" tabletColumns={2}>
            <StatTile
              label="Design tokens"
              value={ds.tokens?.total ?? '—'}
              bar={TOKEN_SEGMENTS && <Meter label="Tokens by layer" segments={TOKEN_SEGMENTS} />}
              href={TRUST_LINKS.storybook}
            />
            <StatTile
              label="DS components"
              value={ds.dsComponents ?? '—'}
              href={PLATFORM_ROUTES.dsRegistry}
            />
            <StatTile
              label="Story coverage"
              value={ds.dsComponents ? Math.round((ds.dsComponentsWithStories / ds.dsComponents) * 100) : '—'}
              unit={ds.dsComponents ? '%' : undefined}
              sub={ds.dsComponentsWithStories != null && ds.dsComponents != null ? `${ds.dsComponentsWithStories} of ${ds.dsComponents} DS components` : undefined}
              href={TRUST_LINKS.storybook}
            />
            <StatTile
              label="Token compliance"
              value={ds.tokenCompliance ?? '—'}
              unit={ds.tokenCompliance != null ? '%' : undefined}
              sub="CSS var refs using --st-* tokens"
            />
          </Grid>
          {measuredLabel && <p className={styles.sectionLede}>Measured {measuredLabel}</p>}
        </div>

        <section id="token-architecture" className={styles.section}>
          <SectionLabel level="h2" number="§01" name="TOKEN ARCHITECTURE" title="Base → semantic → component" kicker={ds.tokens?.total ? `${ds.tokens.total} tokens` : 'Base → semantic → component'} />
          <MermaidDiagram _key={TOKEN_DIAGRAM._key} code={TOKEN_DIAGRAM.code} caption={TOKEN_DIAGRAM.caption} />
        </section>

        <section id="component-registry" className={styles.section}>
          <SectionLabel level="h2" number="§02" name="COMPONENT REGISTRY" title="From contract to finished page" kicker={`${REGISTRY_ROWS.length} sections`} />
          <TableWrap label="Component registry sections"><Table tone="subdued" variant="responsive" columns={REGISTRY_COLUMNS} rows={REGISTRY_ROWS} /></TableWrap>
          <div className={styles.trustLinks}>
            <a href={PLATFORM_ROUTES.dsRegistry} className={styles.trustLink}>
              Full registry ↗
            </a>
          </div>
        </section>

        <section id="architecture-figjam" className={styles.section}>
          <SectionLabel level="h2" number="§03" name="ARCHITECTURE" title="Six layers, design source to contracts" kicker="FigJam" />
          <iframe
            className={styles.figJam}
            height="450"
            src={FIGJAM_URLS.dsArchitecture}
            allowFullScreen
            loading="lazy"
            title="Sugartown design system: six layers, from design source to component contracts"
          />
        </section>

        <section id="storybook" className={styles.section}>
          <SectionLabel level="h2" number="§04" name="STORYBOOK" title="Live component catalogue" kicker={stories ? `${stories} stories` : 'Live component catalogue'} />
          <div className={styles.trustLinks}>
            <a href={TRUST_LINKS.storybook} className={styles.trustLink} target="_blank" rel="noreferrer">
              pinkmoon.sugartown.io ↗
            </a>
          </div>
        </section>

        <section id="ds-artifacts" className={styles.section}>
          <SectionLabel level="h2" number="§05" name="ARTIFACTS" title="Token pipeline, conventions" kicker={`${ARTIFACTS.length} documents`} className={styles.labelFlush} />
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
