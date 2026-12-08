import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { z } from 'zod'
import { listRepoDir, mostRecentFile, readRepoFile } from '../lib/file-reader.js'

const BACKLOG_DIR = ['docs', 'backlog']
const PROJECT_OWNER = 'bex-sugartown'
const PROJECT_NUMBER = '1'
const IN_PROGRESS = 'In Progress'

export const getEpicInputSchema = {
  id: z.string().optional().describe(
    'Epic ID, e.g. "SUG-225" (Linear era) or "ST-95" (GitHub era) — matches a filename prefix in docs/backlog/. ' +
      'Omit to get the work that is In Progress on the GitHub project board.'
  ),
}

export interface EpicResult {
  file: string
  content: string
}

export interface InProgressItem {
  issue: number
  title: string
  url: string
  /** Backlog doc for this issue, when one exists. Tools and bare issues have none; the issue body is the spec. */
  file?: string
  content?: string
}

export type ActiveWorkResult =
  | { source: 'board'; inProgress: InProgressItem[]; note?: string; mostRecentBacklogDoc?: string }
  | { source: 'fallback'; reason: string; note: string; file: string; content: string }

export interface BoardItem {
  status?: string
  content?: { type?: string; number?: number; title?: string; url?: string }
}

/** Reads the project board. Injectable so tests never call GitHub. */
export type BoardReader = () => Promise<BoardItem[]> | BoardItem[]

const execFileAsync = promisify(execFile)

// Async, so a slow GitHub response does not hold up other tool calls.
export const readBoardWithGh: BoardReader = async () => {
  const { stdout } = await execFileAsync(
    'gh',
    ['project', 'item-list', PROJECT_NUMBER, '--owner', PROJECT_OWNER, '--limit', '1000', '--format', 'json'],
    { encoding: 'utf-8', timeout: 20_000 }
  )
  const parsed = JSON.parse(stdout) as { items?: BoardItem[] }
  return parsed.items ?? []
}

function backlogDocs(): string[] {
  return listRepoDir(...BACKLOG_DIR)
    .filter((e) => !e.isDirectory && e.name.endsWith('.md'))
    .map((e) => e.name)
}

/**
 * The backlog doc for issue n: `ST-{n}-*.md`, or a legacy `SUG-*` doc whose header links the
 * issue (`/issues/{n}`). Returns undefined when the issue has no doc, which is normal for tools.
 */
export function findDocForIssue(n: number, docs: string[] = backlogDocs(), dir: string[] = BACKLOG_DIR): string | undefined {
  const byName = docs.find((name) => name.startsWith(`ST-${n}-`))
  if (byName) return byName
  const link = new RegExp(`/issues/${n}(?!\\d)`)
  return docs.find((name) => {
    const head = readRepoFile(...dir, name).split('\n').slice(0, 20).join('\n')
    return link.test(head)
  })
}

export function getEpicById(id: string): EpicResult {
  // "ST-32" must not match ST-321-....md.
  const match = backlogDocs().find((name) => name === id || name === `${id}.md` || name.startsWith(`${id}-`))
  if (!match) {
    throw new Error(`No epic file in docs/backlog/ matching "${id}"`)
  }
  return { file: match, content: readRepoFile(...BACKLOG_DIR, match) }
}

export async function getActiveWork(readBoard: BoardReader = readBoardWithGh): Promise<ActiveWorkResult> {
  let items: BoardItem[]
  try {
    items = await readBoard()
  } catch (e) {
    const reason = e instanceof Error ? e.message.split('\n')[0] : String(e)
    const latest = mostRecentFile(BACKLOG_DIR, (name) => name.endsWith('.md'))
    if (!latest) throw new Error(`Could not read the project board (${reason}) and docs/backlog/ has no epics`)
    return {
      source: 'fallback',
      reason,
      note:
        'FALLBACK: the GitHub project board could not be read, so this is the most recently edited backlog doc. ' +
        'It is not necessarily the work in progress. Check the board before relying on it.',
      file: latest.name,
      content: readRepoFile(...BACKLOG_DIR, latest.name),
    }
  }

  const docs = backlogDocs()
  const inProgress: InProgressItem[] = items
    .filter((item) => item.status === IN_PROGRESS && item.content?.type === 'Issue' && item.content.number)
    .map((item) => {
      const n = item.content!.number!
      const file = findDocForIssue(n, docs)
      return {
        issue: n,
        title: item.content!.title ?? '',
        url: item.content!.url ?? '',
        ...(file ? { file, content: readRepoFile(...BACKLOG_DIR, file) } : {}),
      }
    })
    .sort((a, b) => a.issue - b.issue)

  if (inProgress.length > 0) return { source: 'board', inProgress }

  const latest = mostRecentFile(BACKLOG_DIR, (name) => name.endsWith('.md'))
  return {
    source: 'board',
    inProgress: [],
    note: 'Nothing is In Progress on the project board.',
    ...(latest ? { mostRecentBacklogDoc: latest.name } : {}),
  }
}

export async function getEpic(
  id?: string,
  readBoard: BoardReader = readBoardWithGh
): Promise<EpicResult | ActiveWorkResult> {
  return id ? getEpicById(id) : getActiveWork(readBoard)
}
