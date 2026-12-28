/**
 * AiGeneratedInput (ST-204): the AI-Generated switch, with a confirm before stamping and the
 * stamping state underneath. Vspec: docs/drafts/ST-204/ST-204-ai-image-stamping-automation.vspec.html.
 *
 * Switching on opens the confirm. Confirm sets aiGenerated and stampRequestedAt on the draft; the
 * stamp-ai-image Function (apps/studio/functions/stamp-ai-image) does the rest and writes
 * provenanceFiles, stampedAt and stampError back. Cancel leaves the document unchanged. Switching
 * off works as before and leaves any copies in place.
 *
 * #302: when the picture, tool or version no longer matches what the copies were made from, the
 * green message is replaced by a caution. The records are on the file assets (stamp-record.js).
 * Vspec: docs/shipped/ST-302-stale-stamp-warning.vspec.html.
 *
 * stampRequestedAt is a sibling field, which a field input's own onChange cannot reach (its patches
 * are relative to this field). So sanity.config.ts wraps every image object that carries the stamp
 * fields in StampAwareObjectInput, which hands the object's own onChange down through context, all
 * public API. (useFormCallbacks, tried first, is @internal and scoped to the nearest array: Studio
 * rejected its patch, 2026-12-01.)
 */
import {createContext, useCallback, useContext, useEffect, useState, type ReactNode} from 'react'
import {
  getPublishedId,
  PatchEvent,
  set,
  useClient,
  useEditState,
  useFormValue,
  type BooleanInputProps,
  type InputProps,
  type ObjectInputProps,
  type Path,
} from 'sanity'
import {Box, Button, Card, Dialog, Flex, Spinner, Stack, Text} from '@sanity/ui'
import {copyIds, staleStamp} from '../functions/stamp-ai-image/stamp-record.js'
import {AI_TOOL_TITLES, SHARE_RENDITION, STAMP_TIMEOUT_MS} from '../schemas/objects/aiToolList'

interface ImageParent {
  aiTool?: string
  aiToolVersion?: string
  provenanceFiles?: unknown[]
  stampRequestedAt?: string
  stampedAt?: string
  stampError?: string
}

/** The enclosing image object's onChange, whose patch paths are relative to that object. */
const StampObjectChange = createContext<ObjectInputProps['onChange'] | null>(null)

const hasStampFields = (props: InputProps) =>
  (props.schemaType as {fields?: {name: string}[]}).fields?.some((f) => f.name === 'stampRequestedAt') ?? false

/** form.components.input in sanity.config.ts: wrap image objects that spread aiImageFields. */
export function StampAwareObjectInput(props: InputProps): ReactNode {
  if (!hasStampFields(props)) return props.renderDefault(props)
  const objectProps = props as ObjectInputProps
  return (
    <StampObjectChange.Provider value={objectProps.onChange}>{props.renderDefault(props)}</StampObjectChange.Provider>
  )
}

type StampState = 'none' | 'pending' | 'stamping' | 'done' | 'failed'

function stampState(p: ImageParent | undefined, flagged: boolean, now: number): StampState {
  if (!flagged || !p) return 'none'
  const req = p.stampRequestedAt
  const finished = !!req && !!p.stampedAt && p.stampedAt >= req
  if (req && !finished) return now - Date.parse(req) > STAMP_TIMEOUT_MS ? 'failed' : 'stamping'
  if (req && p.stampError) return 'failed'
  if (req && finished) return 'done'
  return p.provenanceFiles?.length ? 'none' : 'pending'
}

type StampRecords = Record<string, string[] | null>

/**
 * stampedFrom of each stamped copy, or null while loading or when it cannot be read: the caution is
 * never shown on a guess. stampedAt is in the key because stamping again can return the same assets
 * with a longer list.
 */
function useStampRecords(parent: ImageParent | undefined): StampRecords | null {
  const client = useClient({apiVersion: '2025-05-01'})
  const ids = copyIds(parent).join(',')
  const key = `${ids}@${parent?.stampedAt ?? ''}`
  const [loaded, setLoaded] = useState<{key: string; records: StampRecords} | null>(null)
  useEffect(() => {
    if (!ids) return undefined
    let cancelled = false
    client
      .fetch<{_id: string; stampedFrom: string[] | null}[]>('*[_id in $ids]{_id, stampedFrom}', {ids: ids.split(',')})
      .then((files) => {
        if (!cancelled) setLoaded({key, records: Object.fromEntries(files.map((f) => [f._id, f.stampedFrom]))})
      })
      .catch((err) => console.warn('AiGeneratedInput: could not read the stamped copies\' records', err))
    return () => {
      cancelled = true
    }
  }, [client, ids, key])
  return loaded?.key === key ? loaded.records : null
}

const OLD_PICTURE = 'and the site shows the copies, so it would still show the old picture.'

function staleText(stale: NonNullable<ReturnType<typeof staleStamp>>, parent: ImageParent | undefined): string {
  const toolTitle = (v?: string) => (v ? AI_TOOL_TITLES[v] || v : 'not set')
  if (stale.unknown) return 'There is no record of the picture and tool they were made from.'
  if (stale.picture) {
    const also = stale.tool ? 'AI tool' : stale.version ? 'AI tool version' : ''
    return also
      ? `The picture and the ${also} have both changed since they were made, ${OLD_PICTURE}`
      : `The picture has been replaced since they were made, ${OLD_PICTURE}`
  }
  if (stale.tool) {
    return `The AI tool has changed since they were made: it was ${toolTitle(stale.was.tool)}, and is now ${toolTitle(parent?.aiTool)}.`
  }
  return `The AI tool version has changed since they were made: it was ${stale.was.version || 'not set'}, and is now ${parent?.aiToolVersion || 'not set'}.`
}

const time = (iso?: string) =>
  iso ? new Date(iso).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}) : ''

const isSharePath = (path: Path) => path.some((seg) => seg === 'openGraph' || seg === 'defaultOgImage')

export function AiGeneratedInput(props: BooleanInputProps) {
  const {value, onChange, path, renderDefault} = props
  const parentPath = path.slice(0, -1)
  const parent = useFormValue(parentPath) as ImageParent | undefined
  // Only tell the editor to publish while there is a draft to publish (ST-204 Phase 6 addendum).
  const docId = getPublishedId((useFormValue(['_id']) as string) || '')
  const docType = (useFormValue(['_type']) as string) || ''
  const hasDraft = !!useEditState(docId, docType, 'low').draft
  const onObjectChange = useContext(StampObjectChange)
  const [confirming, setConfirming] = useState<null | 'switch' | 'stamp'>(null)
  const [now, setNow] = useState(() => Date.now())

  const flagged = value === true
  const state = stampState(parent, flagged, now)
  const share = isSharePath(path)
  const records = useStampRecords(parent)
  // Stamping and Failed come first: both already say what to do next.
  const stale =
    records && (state === 'done' || state === 'none') ? staleStamp({...parent, aiGenerated: flagged}, records) : null

  // Re-check while stamping, so a request with no answer turns into Failed after the timeout.
  useEffect(() => {
    if (state !== 'stamping') return undefined
    const t = setInterval(() => setNow(Date.now()), 15_000)
    return () => clearInterval(t)
  }, [state])

  const request = useCallback(() => {
    const at = new Date().toISOString()
    if (!onObjectChange) return
    if (confirming === 'switch') onChange(set(true))
    onObjectChange(PatchEvent.from(set(at, ['stampRequestedAt'])))
    setConfirming(null)
  }, [confirming, onChange, onObjectChange])

  // Intercept only the switch turning on; everything else is the default boolean input. The default
  // switch reports through elementProps.onChange (a DOM change event), not props.onChange.
  const {elementProps} = props
  const guardedElementProps = {
    ...elementProps,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!flagged && event.currentTarget.checked) setConfirming('switch')
      else elementProps.onChange(event)
    },
  }

  const tool = parent?.aiTool ? AI_TOOL_TITLES[parent.aiTool] || parent.aiTool : ''
  const copies = share
    ? `1 marked copy, ${SHARE_RENDITION}`
    : '3 marked copies, 480, 960 and 1920 px wide'

  return (
    <Stack space={3}>
      {renderDefault({...props, elementProps: guardedElementProps})}

      {state === 'pending' && (
        <Card tone="caution" padding={3} radius={2} border>
          <Stack space={3}>
            <Text size={1}>
              <strong>Flagged AI-generated, no stamped copies yet.</strong> The image has no baked mark or embedded
              metadata.
            </Text>
            <Box>
              <Button text="Stamp copies" mode="ghost" fontSize={1} onClick={() => setConfirming('stamp')} />
            </Box>
          </Stack>
        </Card>
      )}

      {state === 'stamping' && (
        <Card tone="primary" padding={3} radius={2} border>
          <Flex align="center" gap={3}>
            <Spinner muted />
            <Text size={1}>
              <strong>Stamping copies…</strong> Requested at {time(parent?.stampRequestedAt)}. This usually takes under a
              minute. You can keep editing.
            </Text>
          </Flex>
        </Card>
      )}

      {stale && (
        <Card tone="caution" padding={3} radius={2} border>
          <Stack space={3}>
            <Text size={1}>
              <strong>The stamped copies {stale.unknown ? 'may be' : 'are'} out of date.</strong>{' '}
              {staleText(stale, parent)} Stamp again to replace them.
            </Text>
            <Box>
              <Button text="Stamp again" mode="ghost" fontSize={1} onClick={() => setConfirming('stamp')} />
            </Box>
          </Stack>
        </Card>
      )}

      {state === 'done' && !stale && (
        <Card tone="positive" padding={3} radius={2} border>
          <Text size={1}>
            <strong>
              {parent?.provenanceFiles?.length ?? 0} stamped {parent?.provenanceFiles?.length === 1 ? 'copy' : 'copies'}{' '}
              added at {time(parent?.stampedAt)}.
            </strong>{' '}
            {hasDraft ? 'They are on the draft. Publish the document to put them live.' : 'They are live.'}
          </Text>
          <Box marginTop={3}>
            <Button text="Stamp again" mode="ghost" fontSize={1} onClick={() => setConfirming('stamp')} />
          </Box>
        </Card>
      )}

      {state === 'failed' && (
        <Card tone="critical" padding={3} radius={2} border>
          <Stack space={3}>
            <Text size={1}>
              <strong>Stamping failed{parent?.stampedAt ? ` at ${time(parent.stampedAt)}` : ''}:</strong>{' '}
              {parent?.stampError || 'no answer from the stamping function after 5 minutes'}. The original image and
              every other field are unchanged.
            </Text>
            <Box>
              <Button text="Try again" mode="ghost" fontSize={1} onClick={() => setConfirming('stamp')} />
            </Box>
          </Stack>
        </Card>
      )}

      {confirming && (
        <Dialog
          id={`stamp-confirm-${path.map((s) => (typeof s === 'object' ? (s as {_key?: string})._key : s)).join('-')}`}
          header="Stamp this image as AI-generated?"
          onClose={() => setConfirming(null)}
          width={1}
          footer={
            <Flex justify="flex-end" gap={2} padding={3}>
              <Button text="Cancel" mode="ghost" onClick={() => setConfirming(null)} />
              <Button text="Stamp copies" tone="primary" onClick={request} disabled={!onObjectChange} />
            </Flex>
          }
        >
          <Box padding={4}>
            <Stack space={4}>
              <Text size={1}>
                This makes {copies}, with the AI label in the pixels and provenance metadata in the file.
              </Text>
              <Text size={1}>
                The original image, alt text, caption, crop, hotspot and link stay as they are. The copies go on the
                draft. Nothing goes live until you publish.
              </Text>
              <Text size={1} muted>
                {tool ? `AI tool: ${tool}` : 'AI tool: not set, the copies will not name a tool'}
              </Text>
            </Stack>
          </Box>
        </Dialog>
      )}
    </Stack>
  )
}
