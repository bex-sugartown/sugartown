#!/usr/bin/env node
/**
 * validate-banned-words.js: the words-to-avoid check from
 * docs/conventions/instruction-writing-style.md, run as a gate (#89).
 *
 * The word list is read from the grep command in that file, so there is one list.
 * Scope is instruction files only. Briefs, reviews, release notes, shipped docs and
 * exports are records of what was written at the time and are not checked.
 *
 * Usage:   pnpm validate:banned-words
 * Exit 0:  no hits.   Exit 1: at least one hit, or the word list could not be read.
 */

import { readFileSync, readdirSync, lstatSync, existsSync } from 'fs'
import { resolve, dirname, relative, join } from 'path'
import { fileURLToPath } from 'url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const STYLE_DOC = 'docs/conventions/instruction-writing-style.md'

/** Instruction files. Directories are walked for .md files. */
export const SCOPE = ['CLAUDE.md', '.claude', 'docs/conventions', 'docs/workflows', 'docs/ai']
/** Never checked: the list's own home, a historical log, test fixtures, local worktrees. */
export const EXEMPT = [STYLE_DOC, 'docs/ai/agentic-caucus/incident-log.md']
const SKIP_DIRS = new Set(['evals', 'worktrees', 'node_modules'])

/** Pull the word pattern out of the grep command in the style doc. */
export function readWordPattern(styleDocText) {
  const m = styleDocText.match(/grep -rnoiE "([^"]+)"/)
  if (!m) throw new Error(`no \`grep -rnoiE "..."\` word list found in ${STYLE_DOC}`)
  const words = m[1].split('|')
  if (words.length < 10 || words.some((w) => !w.trim())) {
    throw new Error(`word list in ${STYLE_DOC} looks wrong: ${words.length} entries, or an empty one`)
  }
  return new RegExp(m[1], 'gi')
}

/** Pure judge: lines of `text` that contain a banned word. */
export function findHits(text, pattern) {
  const hits = []
  text.split('\n').forEach((line, i) => {
    pattern.lastIndex = 0
    const found = [...line.matchAll(pattern)].map((x) => x[0])
    if (found.length) hits.push({ line: i + 1, words: found })
  })
  return hits
}

function walk(path, out) {
  const st = lstatSync(path)
  if (st.isSymbolicLink()) return
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) {
      if (SKIP_DIRS.has(name)) continue
      walk(join(path, name), out)
    }
  } else if (path.endsWith('.md')) out.push(path)
}

function main() {
  const pattern = readWordPattern(readFileSync(resolve(ROOT, STYLE_DOC), 'utf8'))
  const files = []
  for (const s of SCOPE) {
    const p = resolve(ROOT, s)
    if (existsSync(p)) walk(p, files)
  }
  let total = 0
  for (const f of files) {
    const rel = relative(ROOT, f)
    if (EXEMPT.includes(rel)) continue
    for (const h of findHits(readFileSync(f, 'utf8'), pattern)) {
      total++
      console.log(`${rel}:${h.line}  ${h.words.join(', ')}`)
    }
  }
  if (total) {
    console.error(`\n${total} banned word(s). Replacements are in ${STYLE_DOC}.`)
    process.exit(1)
  }
  console.log(`validate:banned-words: 0 hits in ${files.length} instruction files`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (e) {
    console.error(`validate:banned-words could not run: ${e.message}`)
    process.exit(1)
  }
}
