/**
 * SeriesPartsInput (#243): the series form, followed by a read-only list of its parts.
 *
 * The link is set from the other end: each article, node, case study or page sets `series` and
 * `partNumber`. This list reads those back, live, and stores nothing on the series document.
 * Order matches seriesBySlugQuery in apps/web/src/lib/queries.js (partNumber, unnumbered last).
 */
import {useEffect, useState} from 'react'
import {getPublishedId, useDocumentStore, type ObjectInputProps} from 'sanity'
import {IntentLink} from 'sanity/router'
import {Badge, Card, Flex, Spinner, Stack, Text} from '@sanity/ui'

const TYPE_LABELS: Record<string, string> = {
  article: 'Article',
  node: 'Node',
  caseStudy: 'Case Study',
  page: 'Page',
}

// Every draft comes back, not only those in this series, so a draft that leaves it can be flagged.
const FILTER = `*[_type in $types && (defined(series._ref) || _id in path("drafts.**")) && !(_id in path("versions.**"))]`

interface PartDoc {
  _id: string
  _type: string
  title?: string
  partNumber?: number
  seriesRef?: string
}

interface PartRow extends PartDoc {
  status: string
}

/** One row per document: a draft and its published version are the same part. */
function toRows(docs: PartDoc[], seriesId: string): PartRow[] {
  const byId = new Map<string, {draft?: PartDoc; published?: PartDoc}>()
  for (const doc of docs) {
    const id = getPublishedId(doc._id)
    const entry = byId.get(id) ?? {}
    entry[doc._id === id ? 'published' : 'draft'] = doc
    byId.set(id, entry)
  }
  const rows: PartRow[] = []
  for (const [id, {draft, published}] of byId) {
    const inDraft = draft?.seriesRef === seriesId
    const inPublished = published?.seriesRef === seriesId
    const shown = inDraft ? draft : inPublished ? published : undefined
    if (!shown) continue
    let status = 'Published'
    if (inDraft) status = inPublished ? 'Published, with unpublished edits' : 'Draft'
    else if (draft) status = 'Published, but its draft leaves this series'
    rows.push({...shown, _id: id, status})
  }
  return rows.sort((a, b) => (a.partNumber ?? Infinity) - (b.partNumber ?? Infinity) || 0)
}

function SeriesParts({seriesId}: {seriesId: string}) {
  const documentStore = useDocumentStore()
  const [rows, setRows] = useState<PartRow[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const subscription = documentStore
      .listenQuery(
        {fetch: `${FILTER}{_id, _type, title, partNumber, "seriesRef": series._ref}`, listen: FILTER},
        {types: Object.keys(TYPE_LABELS)},
        {apiVersion: '2025-05-01', perspective: 'raw'},
      )
      .subscribe({
        next: (docs: PartDoc[]) => {
          setFailed(false)
          setRows(toRows(docs, seriesId))
        },
        error: () => setFailed(true),
      })
    return () => subscription.unsubscribe()
  }, [documentStore, seriesId])

  return (
    <Stack gap={3}>
      <Text as="h2" size={1} weight="medium">
        Parts
      </Text>
      <Text size={1} muted>
        Set on each part, not here. To add one, open the article, node, case study or page and fill
        in Series and Part Number.
      </Text>
      {failed ? (
        <Card tone="critical" padding={3} border>
          <Text size={1}>The parts could not be loaded. Reload the page to try again.</Text>
        </Card>
      ) : !rows ? (
        <Spinner muted />
      ) : rows.length === 0 ? (
        <Card padding={3} border>
          <Text size={1} muted>
            No parts yet.
          </Text>
        </Card>
      ) : (
        <Card border>
          {rows.map((row, i) => (
            <Card key={row._id} padding={3} borderTop={i > 0}>
              <Flex align="center" gap={3}>
                <Text size={1} muted>
                  {row.partNumber ? `Part ${row.partNumber}` : 'No part number'}
                </Text>
                <Stack flex={1} gap={2}>
                  <Text size={1} weight="medium">
                    <IntentLink intent="edit" params={{id: row._id, type: row._type}}>
                      {row.title || 'Untitled'}
                    </IntentLink>
                  </Text>
                  <Text size={1} muted>
                    {TYPE_LABELS[row._type] ?? row._type}
                  </Text>
                </Stack>
                <Badge tone={row.status === 'Published' ? 'positive' : 'caution'}>
                  {row.status}
                </Badge>
              </Flex>
            </Card>
          ))}
        </Card>
      )}
    </Stack>
  )
}

export function SeriesPartsInput(props: ObjectInputProps) {
  const id = (props.value as {_id?: string} | undefined)?._id
  return (
    <Stack gap={5}>
      {props.renderDefault(props)}
      {id && <SeriesParts seriesId={getPublishedId(id)} />}
    </Stack>
  )
}
