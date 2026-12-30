/**
 * GlossaryArchivePage — /glossary
 * Alphabetical listing of all glossaryTerm documents with AlphaFilter,
 * category filter chips (DS Chip), and dl/dt/dd semantics.
 * JSON-LD: DefinedTermSet (schema.org)
 */
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PortableText } from '@portabletext/react'
import { allGlossaryTermsQuery } from '../lib/queries'
import { getCanonicalPath, LIBRARY_CRUMB } from '../lib/routes'
import { useSanityList } from '../lib/useSanityDoc'
import { Breadcrumb, PageHeader, Chip, SectionLabel } from '../design-system'
import AlphaFilter from '../components/AlphaFilter'
import SeoHead from '../components/SeoHead'
import { toPlainText } from '../lib/plainText'
import { detailPTComponents } from '../lib/portableTextComponents'
import pageStyles from './pages.module.css'
import styles from './GlossaryPage.module.css'

// A category with no colour gets a neutral dot, so every category chip has one (ST-424).
const NO_CATEGORY_COLOR = 'var(--st-color-text-muted)'

// Module-level: a new object per render makes PortableText remount every definition.
/** @type {Partial<import('@portabletext/react').PortableTextReactComponents>} */
const DEFINITION_COMPONENTS = {
  ...detailPTComponents,
  block: { normal: ({ children }) => <>{children}</> },
}

const ALPHABET = '#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export default function GlossaryArchivePage() {
  const { data: terms, loading } = useSanityList(allGlossaryTermsQuery)
  const [activeCategory, setActiveCategory] = useState(null)
  const [filterLetter, setFilterLetter] = useState(null)

  const categories = useMemo(() => {
    const seen = new Map()
    terms.forEach((t) => {
      t.categories?.forEach((c) => {
        if (!seen.has(c._id)) seen.set(c._id, c)
      })
    })
    return Array.from(seen.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [terms])

  // Description strip shows only while a specific category is selected —
  // gracefully absent for categories with no description set (SUG-222).
  const activeCategoryDoc = useMemo(
    () => categories.find((c) => c._id === activeCategory) ?? null,
    [categories, activeCategory]
  )

  const filtered = useMemo(() => {
    if (!activeCategory) return terms
    return terms.filter((t) =>
      t.categories?.some((c) => c._id === activeCategory)
    )
  }, [terms, activeCategory])

  const byLetter = useMemo(() => {
    const map = {}
    filtered.forEach((t) => {
      const first = (t.term?.[0] ?? '').toUpperCase()
      // Digits and symbols share the '#' group (#590)
      const letter = /[A-Z]/.test(first) ? first : '#'
      if (!map[letter]) map[letter] = []
      map[letter].push(t)
    })
    return map
  }, [filtered])

  const lettersWithTerms = useMemo(() => new Set(Object.keys(byLetter)), [byLetter])

  const visibleLetters = filterLetter
    ? ALPHABET.filter((l) => l === filterLetter && byLetter[l])
    : ALPHABET.filter((l) => byLetter[l])

  // Memoised: SeoHead rewrites the head tags whenever this object changes.
  const jsonLd = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: 'Sugartown Glossary',
    description: 'Key terms and concepts used across Sugartown Digital',
    url: 'https://sugartown.io/glossary',
    hasDefinedTerm: terms.map((t) => ({
      '@type': 'DefinedTerm',
      name: t.term,
      description: toPlainText(t.definition),
      url: `https://sugartown.io/glossary/${t.slug}`,
    })),
  }), [terms])

  return (
    <>
      <SeoHead
        title="Glossary — Sugartown Digital"
        description="Controlled vocabulary for Sugartown Digital. Definitions for the terms, concepts, and patterns that appear across articles, case studies, and the knowledge graph."
        jsonLd={jsonLd}
      />

      <main className={pageStyles.archivePage}>
        <PageHeader
          breadcrumb={<Breadcrumb items={[LIBRARY_CRUMB]} />}
          title="Glossary"
          count={terms.length}
          description="Controlled vocabulary for Sugartown Digital. Definitions for the terms, concepts, and patterns that appear across articles, case studies, and the knowledge graph. And, filed alongside them, the Bextionary: the coinages and in-jokes Sugartown actually runs on."
          italic
        />

        {/* Category filter */}
        {categories.length > 0 && (
          <section>
            {/* #390: reuses SectionLabel (component audit: existing DS primitive, same label as TaxonomyDetailPage) */}
            <SectionLabel name="Categories" />
            <div className={styles.filterRow}>
              <Chip
                variant="tag"
                isActive={!activeCategory}
                onClick={() => setActiveCategory(null)}
              >
                All
              </Chip>
              {categories.map((c) => (
                <Chip
                  key={c._id}
                  variant="tag"
                  isActive={activeCategory === c._id}
                  color={c.colorHex || NO_CATEGORY_COLOR}
                  onClick={() => setActiveCategory(c._id)}
                >
                  {c.name}
                </Chip>
              ))}
            </div>
          </section>
        )}
        {activeCategoryDoc?.description && (
          <p className={styles.categoryDescriptor}>{activeCategoryDoc.description}</p>
        )}

        {/* A-Z filter */}
        <section className={styles.alphaFilterRow}>
          {/* #73: names the row, so its "All" does not read as a repeat of the category "All" */}
          <SectionLabel name="A to Z" />
          <AlphaFilter
            activeLetters={lettersWithTerms}
            filterLetter={filterLetter}
            onSelect={(l) => setFilterLetter(l === filterLetter ? null : l)}
          />
        </section>

        {loading && <p className={styles.empty}>Loading…</p>}

        {!loading && filtered.length === 0 && (
          <p className={styles.empty}>
            {activeCategory ? 'No terms in this category.' : 'No glossary terms published yet.'}
          </p>
        )}

        {/* Term groups by letter */}
        {!loading &&
          visibleLetters.map((letter) => (
            <div key={letter} className={styles.letterGroup}>
              <SectionLabel variant="index" title={letter} />
              <dl className={styles.termList}>
                {byLetter[letter].map((term) => (
                  <div key={term._id}>
                    <dt className={styles.termDt}>
                      <Link
                        to={getCanonicalPath({ docType: 'glossaryTerm', slug: term.slug })}
                        className={styles.termLink}
                      >
                        {term.term}
                      </Link>
                      {term.abbreviation && (
                        <Chip variant="tag" size="sm" label={term.abbreviation} className={styles.termAbbr} />
                      )}
                    </dt>
                    <dd className={styles.termDd}>
                      {term.definition ? (
                        <PortableText value={term.definition} components={DEFINITION_COMPONENTS} />
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
      </main>
    </>
  )
}
