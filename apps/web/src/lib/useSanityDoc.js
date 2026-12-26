import { useState, useEffect } from 'react'
import { client, rawClient } from './sanity'
import { isPreviewMode } from './contentState'

/**
 * useSanityDoc(query, params)
 *
 * Minimal hook for fetching a single Sanity document by GROQ query.
 * Returns { data, loading, notFound } — notFound is true when the query
 * resolved but returned null (doc doesn't exist or has no matching slug).
 */
export function useSanityDoc(query, params, initialData) {
  // #388: like useSanityList (#343), `loading` and `data` are derived from whether the current
  // query and params have a finished fetch, not from flags only an effect sets. A flag lags one
  // render behind a changed param and painted the previous document under the new URL.
  const paramsKey = JSON.stringify(params ?? {})
  const requestKey = query ? `${query}\u0000${paramsKey}` : null
  const [result, setResult] = useState(
    /** @type {{ key: string | null, data: any, notFound: boolean }} */ ({ key: null, data: undefined, notFound: false })
  )

  // #235: initialData (a build-time snapshot) is shown while the first fetch runs, and kept if
  // that fetch fails. A later params change resets as normal.
  const [initialKey] = useState(() => (initialData === undefined ? null : paramsKey))
  const showingInitial = initialData !== undefined && paramsKey === initialKey

  useEffect(() => {
    // A null query has nothing to fetch: report notFound without a request
    // (TaxonomyDetailPage passes null for an unknown path segment and relies on notFound)
    if (!requestKey) return
    let cancelled = false

    client
      .fetch(query, JSON.parse(paramsKey))
      .then((res) => {
        if (cancelled) return
        if (res === null || res === undefined) {
          setResult({ key: requestKey, data: undefined, notFound: true })
        } else {
          setResult({ key: requestKey, data: res, notFound: false })
        }
      })
      .catch((err) => {
        if (cancelled) return
        console.error('[useSanityDoc] fetch error:', err)
        setResult(
          showingInitial
            ? { key: requestKey, data: initialData, notFound: false }
            : { key: requestKey, data: undefined, notFound: true }
        )
      })

    return () => {
      cancelled = true
    }
  }, [query, paramsKey, requestKey]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!requestKey) return { data: undefined, loading: false, notFound: true }
  if (result.key === requestKey) {
    return { data: result.data, loading: false, notFound: result.notFound }
  }
  if (showingInitial) return { data: initialData, loading: false, notFound: false }
  return { data: undefined, loading: true, notFound: false }
}

/** @type {any[]} */
const EMPTY_LIST = []

/**
 * useSanityList(query, params)
 *
 * Minimal hook for fetching an array of documents.
 * Returns { data: [], loading }.
 */
export function useSanityList(query, params) {
  // #343: `loading` is worked out from whether the current query and params have a finished
  // fetch, not from a flag only an effect sets. A flag lags one render behind a changed query,
  // which painted an empty list before "Loading…".
  const paramsKey = JSON.stringify(params ?? {})
  const requestKey = query ? `${query}\u0000${paramsKey}` : null
  const [result, setResult] = useState(/** @type {{ key: string | null, data: any[] }} */ ({ key: null, data: [] }))

  useEffect(() => {
    // A null query means "nothing to fetch": no request, no console error (#315 sweep).
    if (!requestKey) return
    let cancelled = false

    client
      .fetch(query, JSON.parse(paramsKey))
      .then((res) => {
        if (cancelled) return
        setResult({ key: requestKey, data: res ?? [] })
      })
      .catch((err) => {
        if (cancelled) return
        console.error('[useSanityList] fetch error:', err)
        setResult({ key: requestKey, data: [] })
      })

    return () => {
      cancelled = true
    }
  }, [query, paramsKey, requestKey])

  // Results from another query never show (e.g. glossary terms after moving category to tag)
  const settled = requestKey !== null && result.key === requestKey
  return { data: settled ? result.data : EMPTY_LIST, loading: requestKey !== null && !settled }
}

/**
 * useDraftIds(type)
 *
 * Preview-mode-only hook. Queries the raw perspective to find all documents
 * of the given type whose _id starts with "drafts." — these are documents
 * with unpublished changes (draft-only or published-with-edits).
 *
 * Returns a Set of clean IDs (without the "drafts." prefix) for easy lookup.
 * Returns an empty Set when preview mode is off.
 */
export function useDraftIds(type) {
  const [draftIds, setDraftIds] = useState(new Set())

  useEffect(() => {
    if (!isPreviewMode() || !type) return

    rawClient
      .fetch(
        `*[_type == $type && _id in path("drafts.**")]._id`,
        { type }
      )
      .then((ids) => {
        // Strip "drafts." prefix so IDs match what previewDrafts perspective returns
        const cleaned = new Set(ids.map((id) => id.replace(/^drafts\./, '')))
        setDraftIds(cleaned)
      })
      .catch((err) => {
        console.error('[useDraftIds] fetch error:', err)
      })
  }, [type])

  return draftIds
}

/**
 * useDocHasDraft(docId)
 *
 * Preview-mode-only hook for detail pages. Checks if a specific document
 * has a draft version (by querying raw perspective for "drafts.{docId}").
 *
 * Returns boolean. Always false when preview mode is off.
 */
export function useDocHasDraft(docId) {
  const [hasDraft, setHasDraft] = useState(false)

  useEffect(() => {
    if (!isPreviewMode() || !docId) return

    rawClient
      .fetch(
        `defined(*[_id == $draftId][0])`,
        { draftId: `drafts.${docId}` }
      )
      .then((result) => setHasDraft(!!result))
      .catch((err) => {
        console.error('[useDocHasDraft] fetch error:', err)
      })
  }, [docId])

  return hasDraft
}
