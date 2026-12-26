/**
 * GlossaryTermPage — /glossary/:slug
 * Individual glossary term definition with related terms, used-in back-refs, and sources.
 * Layout per SUG-162 design handoff: H1 + neutral abbreviation chip, templated
 * pronunciation, Inset (summary, "Definition") lead definition, two-column DescriptionList ledger.
 * JSON-LD: DefinedTerm (schema.org)
 */
import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { PortableText } from '@portabletext/react'
import { detailPTComponents as sharedPTComponents } from '../lib/portableTextComponents'
import { glossaryTermBySlugQuery } from '../lib/queries'
import { getCanonicalPath, AI_ETHICS_PATH } from '../lib/routes'
import { useSanityDoc } from '../lib/useSanityDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { generateDefinedTermJsonLd } from '../lib/jsonLd'
import { Inset, Breadcrumb, Chip, DescriptionList, PageHeader } from '../design-system'
import SeoHead from '../components/SeoHead'
import ContentNav from '../components/ContentNav'
import { setPreviewDoc } from '../lib/previewDoc'
import NotFoundPage from './NotFoundPage'
import pageStyles from './pages.module.css'
import styles from './GlossaryPage.module.css'

const REF_TYPE_LABELS = {
  article: 'Article',
  caseStudy: 'Case Study',
  node: 'Node',
  page: 'Page',
  glossaryTerm: 'Term',
  tag: 'Tag',
  category: 'Category',
  tool: 'Tool',
  person: 'Person',
  project: 'Project',
}

// Sanity values are inconsistent: some carry pre-typed slashes ("/ˌkaʊ…/"),
// some don't ("'nōd"). Strip surrounding slashes; the template adds its own.
function formatPronunciation(value) {
  const bare = value.replace(/^[\s/]+|[\s/]+$/g, '')
  return bare ? `/ ${bare} /` : null
}

// A tag named like the term would read as the term linking to itself, so its chip says what it
// leads to (#73).
function relatedTagLabel(tag, term) {
  const name = tag.name?.toLowerCase()
  const isSameName = name && [term.term, term.abbreviation].some((v) => v?.toLowerCase() === name)
  if (!isSameName || !tag.itemCount) return tag.name
  return `${tag.itemCount} item${tag.itemCount === 1 ? '' : 's'} tagged ${tag.name}`
}

function RefRows({ docs }) {
  return (
    <ul className={styles.refList}>
      {docs.map((doc) => (
        <li key={doc._id} className={styles.refRow}>
          <Chip variant="tag" label={REF_TYPE_LABELS[doc._type] ?? doc._type} size="sm" />
          <Link to={getCanonicalPath({ docType: doc._type, slug: doc.slug })}>
            {doc.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function GlossaryTermPage() {
  const { slug } = useParams()
  const siteSettings = useSiteSettings()
  const { data: term, loading, notFound } = useSanityDoc(glossaryTermBySlugQuery, { slug })

  // Register the current doc so the preview banner can deep-link into Studio (dev-only; no-op in prod).
  useEffect(() => {
    if (term?._id) setPreviewDoc({ id: term._id, type: 'glossaryTerm' })
    return () => setPreviewDoc(null)
  }, [term?._id])

  if (!loading && notFound) return <NotFoundPage />

  const seo = term ? resolveSeo(term, siteSettings) : null

  const jsonLd = term ? generateDefinedTermJsonLd(term, siteSettings) : null

  const pronunciation = term?.pronunciation ? formatPronunciation(term.pronunciation) : null

  const metadataItems = term
    ? [
        term.categories?.length > 0 && {
          label: 'Category',
          value: (
            <div className={styles.chipRow}>
              {term.categories.map((cat) => (
                <Chip
                  key={cat._id}
                  label={cat.name}
                  href={getCanonicalPath({ docType: 'category', slug: cat.slug })}
                  variant="tag"
                />
              ))}
            </div>
          ),
        },
        term.relatedTerms?.length > 0 && {
          label: 'Related Terms',
          value: (
            <div className={styles.chipRow}>
              {term.relatedTerms.map((rel) => (
                <Chip
                  key={rel._id}
                  label={rel.abbreviation ?? rel.label}
                  href={getCanonicalPath({ docType: 'glossaryTerm', slug: rel.slug })}
                  variant="tag"
                />
              ))}
            </div>
          ),
        },
        term.relatedTags?.length > 0 && {
          label: 'Related Tags',
          value: (
            <div className={styles.chipRow}>
              {term.relatedTags.map((tag) => (
                <Chip
                  key={tag._id}
                  label={relatedTagLabel(tag, term)}
                  href={getCanonicalPath({ docType: 'tag', slug: tag.slug })}
                  variant="tag"
                />
              ))}
            </div>
          ),
        },
        term.relatedTools?.length > 0 && {
          label: 'Related Tools',
          value: (
            <div className={styles.chipRow}>
              {term.relatedTools.map((tool) => (
                <Chip
                  key={tool._id}
                  label={tool.name}
                  href={getCanonicalPath({ docType: 'tool', slug: tool.slug })}
                  variant="tag"
                />
              ))}
            </div>
          ),
        },
        term.usedIn?.length > 0 && {
          label: 'Used In',
          value: <RefRows docs={term.usedIn} />,
        },
        term.relatedContent?.length > 0 && {
          label: 'Related Content',
          value: <RefRows docs={term.relatedContent} />,
        },
        term.sources?.length > 0 && {
          label: 'Sources',
          value: (
            <ul className={styles.sourcesList}>
              {term.sources.map((src, i) => (
                <li key={i}>
                  {src.url ? (
                    <a href={src.url} target="_blank" rel="noopener noreferrer">
                      {src.text}
                    </a>
                  ) : (
                    src.text
                  )}
                </li>
              ))}
            </ul>
          ),
        },
        {
          // SUG-177: static default disclosure. Every glossary term goes through /st-glossy
          // (AI draft, human sign-off), so the value is the same for all terms.
          label: 'AI Attribution',
          value: (
            // Same muted, underlined-link treatment as the Sources row above (dark-mode contrast).
            <ul className={styles.sourcesList}>
              <li>
                Drafted with Claude, edited and approved by Becky Alice Head. How Sugartown uses AI:
                see the <Link to={AI_ETHICS_PATH}>AI Ethics policy</Link>.
              </li>
            </ul>
          ),
        },
      ].filter((item) => !!item)
    : []

  return (
    <>
      {seo && <SeoHead seo={seo} jsonLd={jsonLd} />}

      <main className={pageStyles.entityDetailPage}>
        {loading && <div className={pageStyles.loadingPage}>Loading…</div>}

        {!loading && term && (
          <>
            {/* ── Identity ──────────────────────────────────────────── */}
            <PageHeader
              breadcrumb={
                <Breadcrumb
                  items={[
                    { label: 'Library', href: '/library' },
                    { label: 'Glossary', href: '/glossary' },
                  ]}
                />
              }
              title={
                <>
                  <dfn className={styles.headingTerm}>{term.term}</dfn>
                  {term.abbreviation && (
                    <Chip
                      variant="tag"
                      label={term.abbreviation}
                      className={styles.headingChip}
                      aria-label={`Abbreviation: ${term.abbreviation}`}
                    />
                  )}
                </>
              }
            >
              {pronunciation && (
                <p className={styles.pronunciation}>{pronunciation}</p>
              )}
            </PageHeader>

            {/* ── Definition ────────────────────────────────────────── */}
            {term.definition && (
              <Inset variant="summary" label="Definition" className={styles.leadBlock}>
                <PortableText
                  value={term.definition}
                  components={{ block: { normal: ({ children }) => <p>{children}</p> } }}
                />
              </Inset>
            )}

            {term.extendedDefinition && (
              <div className={pageStyles.detailContent}>
                <PortableText value={term.extendedDefinition} components={sharedPTComponents} />
              </div>
            )}

            {/* ── Metadata ledger ───────────────────────────────────── */}
            {metadataItems.length > 0 && (
              <DescriptionList items={metadataItems} columns={2} ruled />
            )}

            {/* ── Sequential nav (alphabetical) ─────────────────────── */}
            <ContentNav prev={term.prev} next={term.next} docType="glossaryTerm" />
          </>
        )}
      </main>
    </>
  )
}
