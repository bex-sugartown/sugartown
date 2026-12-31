/**
 * SearchPage — /search (#39). Results come as the reader types, from an index built in the browser
 * the first time search opens (lib/siteSearch.js). The query lives in ?q=, so a search can be shared.
 *
 * SearchView draws every state and holds no data logic, so the Pages/Search story can show them all.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import typeStyles from '@sugartown/design-system/styles/type.module.css'
import SeoHead from '../components/SeoHead'
import { Button, Field, Input, List, Skeleton } from '../design-system'
import { siteSearchQuery } from '../lib/queries'
import { GLOSSARY_ROUTES, LIBRARY_PATH, SITEMAP_PATH } from '../lib/routes'
import { client } from '../lib/sanity'
import { SEARCH_SEO } from '../lib/searchSeo'
import { buildSearch, MIN_QUERY_LENGTH } from '../lib/siteSearch'
import { trackSearch } from '../lib/trackSearch'
import styles from './SearchPage.module.css'
import pageStyles from './pages.module.css'

const ROWS_SHOWN = 5
const URL_DELAY = 300
const ANNOUNCE_DELAY = 400
const TRACK_DELAY = 1500

/** One index per visit, shared by every opening of the page. A failed request is not kept. */
let searchPromise = null
function loadSearch() {
  // Always published content, also in preview mode.
  searchPromise ??= client
    .fetch(siteSearchQuery, {}, { perspective: 'published' })
    .then(buildSearch)
    .catch((err) => {
      searchPromise = null
      throw err
    })
  return searchPromise
}

/** The value once it has stopped changing for `delay` ms. */
function useSettled(value, delay) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return settled
}

function ResultGroup({ label, rows }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <List title={label} count={rows.length} items={open ? rows : rows.slice(0, ROWS_SHOWN)} />
      {rows.length > ROWS_SHOWN && (
        <Button variant="secondary" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Show fewer' : `Show all ${rows.length}`}
        </Button>
      )}
    </div>
  )
}

function statusFor({ query, results, failed }) {
  if (failed) {
    return {
      text: "Search didn't load.",
      node: <>Search didn&apos;t load. Try again, or browse the <Link to={SITEMAP_PATH}>sitemap</Link>.</>,
    }
  }
  if (query.length < MIN_QUERY_LENGTH) {
    return { text: '', node: 'Search articles, case studies, nodes, the glossary and everything else published here.' }
  }
  if (!results) return { text: 'Loading search', node: 'Loading search' }
  if (results.total === 0) {
    return {
      text: `Nothing matches “${query}”.`,
      node: (
        <>
          Nothing matches “{query}”. Try fewer words, or browse the <Link to={LIBRARY_PATH}>library</Link> or the{' '}
          <Link to={GLOSSARY_ROUTES.root}>glossary</Link>.
        </>
      ),
    }
  }
  const count = `${results.total} ${results.total === 1 ? 'result' : 'results'} for “${query}”`
  return { text: count, node: count }
}

/**
 * @param {{
 *   value: string,
 *   onChange?: (value: string) => void,
 *   results?: ReturnType<ReturnType<typeof buildSearch>> | null,
 *   failed?: boolean,
 *   formRef?: import('react').Ref<HTMLFormElement>,
 * }} props `results` is null until the index has loaded.
 */
export function SearchView({ value, onChange = () => {}, results = null, failed = false, formRef }) {
  const query = value.trim()
  const searching = !failed && query.length >= MIN_QUERY_LENGTH
  const status = statusFor({ query, results, failed })
  const announced = useSettled(status.text, ANNOUNCE_DELAY)

  return (
    <main className={pageStyles.archivePage}>
      <h1 className={styles.title}>Search</h1>
      <form
        ref={formRef}
        className={styles.searchForm}
        role="search"
        onSubmit={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key !== 'Escape' || !value) return
          e.preventDefault()
          onChange('')
        }}
      >
        <Field label="Search this site" htmlFor="site-search">
          <Input
            id="site-search"
            type="search"
            autoComplete="off"
            aria-describedby="site-search-status"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </Field>
      </form>
      <p id="site-search-status" className={styles.resultStatus}>{status.node}</p>
      {/* Read out once typing pauses, not on every letter */}
      <p className={typeStyles.visuallyHidden} role="status">{announced}</p>
      <div className={styles.resultGroups}>
        {searching && !results && (
          <div>
            <Skeleton width="60%" />
            <Skeleton width="85%" />
            <Skeleton width="70%" />
          </div>
        )}
        {searching && results?.groups.map(({ type, label, rows }) => (
          <ResultGroup key={`${type} ${query}`} label={label} rows={rows} />
        ))}
      </div>
    </main>
  )
}

export default function SearchPage() {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const urlQuery = params.get('q') ?? ''
  const typed = Boolean(location.state?.typed)

  // The box leads and the URL follows. Any other navigation, such as the header's search button,
  // sets the box from the URL.
  const [value, setValue] = useState(urlQuery)
  const [seenKey, setSeenKey] = useState(location.key)
  if (location.key !== seenKey) {
    setSeenKey(location.key)
    if (!typed) setValue(urlQuery)
  }

  const query = value.trim()
  useEffect(() => {
    if (query === urlQuery.trim()) return
    const timer = setTimeout(() => {
      setParams(query ? { q: query } : {}, { replace: true, state: { typed: true } })
    }, URL_DELAY)
    return () => clearTimeout(timer)
  }, [query, urlQuery, setParams])

  const formRef = useRef(/** @type {HTMLFormElement | null} */ (null))
  useEffect(() => {
    if (!typed) formRef.current?.querySelector('input')?.focus({ preventScroll: true })
  }, [location.key, typed])

  const [index, setIndex] = useState(/** @type {{ search: ReturnType<typeof buildSearch> } | null} */ (null))
  const [failed, setFailed] = useState(false)
  // After a failure, the next change to the box tries again.
  const retryKey = failed ? query : ''
  useEffect(() => {
    if (index) return
    let cancelled = false
    loadSearch().then(
      (search) => {
        if (cancelled) return
        setIndex({ search })
        setFailed(false)
      },
      (err) => {
        if (cancelled) return
        console.error('[SearchPage] index request failed:', err)
        setFailed(true)
      },
    )
    return () => { cancelled = true }
  }, [index, retryKey])

  const results = useMemo(
    () => (index ? (query.length >= MIN_QUERY_LENGTH ? index.search(query) : { total: 0, groups: [] }) : null),
    [index, query],
  )

  const settledQuery = useSettled(query, TRACK_DELAY)
  const trackedQuery = useRef('')
  useEffect(() => {
    if (!results || settledQuery !== query || query.length < MIN_QUERY_LENGTH || trackedQuery.current === query) return
    trackedQuery.current = query
    trackSearch({ query, total: results.total })
  }, [results, settledQuery, query])

  return (
    <>
      <SeoHead seo={SEARCH_SEO} />
      <SearchView value={value} onChange={setValue} results={results} failed={failed} formRef={formRef} />
    </>
  )
}
