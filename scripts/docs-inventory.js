#!/usr/bin/env node
/**
 * docs-inventory.js (#357 S1)
 *
 * Lists every tracked file under docs/ (gitignored paths never appear, because
 * `git ls-files` omits them) with: folder, last commit date, commits in the
 * last 90 days, inbound reference count, and, for epic docs, the issue state.
 *
 * Usage:
 *   node scripts/docs-inventory.js            per-folder summary table
 *   node scripts/docs-inventory.js --files    one row per file (TSV)
 *   node scripts/docs-inventory.js --json     one object per file
 *   node scripts/docs-inventory.js --no-gh    skip the issue-state lookup
 *   node scripts/docs-inventory.js --candidates
 *       the archive rule v1 (docs/reports/docs-audit-2026.md §Rule): files proposed
 *       for the move, plus stale files that are flagged but never moved
 *
 * Output is derived from git on every run. It is never hand-kept.
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const args = new Set(process.argv.slice(2));
const WINDOW_DAYS = 90;

const git = (a, opts = {}) =>
  execFileSync('git', a, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, ...opts });

const root = git(['rev-parse', '--show-toplevel']).trim();
process.chdir(root);

const files = git(['ls-files', 'docs']).split('\n').filter(Boolean);
const fileSet = new Set(files);

// One pass over history: last commit date and 90-day commit count per file.
const lastDate = new Map();
const recent = new Map();
const cutoff = Date.now() - WINDOW_DAYS * 86400000;
let currentDate = null;
for (const line of git(['log', '--name-only', '--format=@@%aI', '--', 'docs']).split('\n')) {
  if (line.startsWith('@@')) { currentDate = line.slice(2); continue; }
  if (!line || !fileSet.has(line)) continue;
  if (!lastDate.has(line)) lastDate.set(line, currentDate);
  if (new Date(currentDate).getTime() >= cutoff) recent.set(line, (recent.get(line) || 0) + 1);
}

// Inbound references: tracked files, other than the file itself, that name its path.
function inbound(file) {
  try {
    const out = git(['grep', '-l', '-F', '--', file]).split('\n').filter(Boolean);
    return out.filter((f) => f !== file).length;
  } catch {
    return 0; // git grep exits 1 on no match
  }
}

// Issue state for epic docs named ST-{n}-... (GitHub era). SUG-* and EPIC-* are legacy ids.
let issueState = new Map();
if (!args.has('--no-gh')) {
  try {
    const raw = execFileSync(
      'gh', ['issue', 'list', '--state', 'all', '--limit', '2000', '--json', 'number,state'],
      { encoding: 'utf8' },
    );
    issueState = new Map(JSON.parse(raw).map((i) => [i.number, i.state]));
  } catch {
    console.error('docs-inventory: gh unavailable, issue state left blank');
  }
}
const stateFor = (file) => {
  const m = path.basename(file).match(/^ST-(\d+)/);
  return m ? issueState.get(Number(m[1])) || '' : '';
};

const rows = files.map((f) => ({
  file: f,
  folder: f.split('/').length === 2 ? 'docs (root files)' : f.split('/').slice(0, 2).join('/'),
  lastCommit: (lastDate.get(f) || '').slice(0, 10),
  commits90d: recent.get(f) || 0,
  inbound: inbound(f),
  issueState: stateFor(f),
}));

// Archive rule v1. Moves: shipped epic docs and old release notes. Flags: everything else stale.
function candidates() {
  const staleBefore = new Date(Date.now() - WINDOW_DAYS * 86400000).toISOString().slice(0, 10);
  const minors = [...new Set(rows
    .map((r) => r.file.match(/RELEASE_NOTES_v(\d+)\.(\d+)\./))
    .filter(Boolean).map((m) => [Number(m[1]), Number(m[2])]).map(([a, b]) => `${a}.${b}`))]
    .sort((x, y) => { const [a, b] = x.split('.').map(Number); const [c, d] = y.split('.').map(Number); return c - a || d - b; });
  const keep = new Set(minors.slice(0, 2));
  const move = [];
  const flag = [];
  for (const r of rows) {
    const stale = r.lastCommit && r.lastCommit < staleBefore && r.commits90d === 0;
    if (r.file.startsWith('docs/shipped/') && stale && r.inbound === 0) move.push(r);
    else if (/^docs\/release-notes\/RELEASE_NOTES_v/.test(r.file)) {
      const m = r.file.match(/_v(\d+\.\d+)\./);
      if (m && !keep.has(m[1])) move.push(r); // a release note's age is its version, not its last edit
    } else if (/^docs\/(briefs|reports|reviews|diagrams|architecture|feedback|operations|queries|routing|schemas)\//.test(r.file) && stale) flag.push(r);
  }
  return { move, flag, keep: [...keep] };
}

if (args.has('--candidates')) {
  const { move, flag, keep } = candidates();
  console.log(`# MOVE (${move.length}), release notes kept: ${keep.join(', ')}`);
  for (const r of move) console.log(`${r.file}\t${r.lastCommit}\t${r.inbound}`);
  console.log(`\n# FLAG, stale, never moved by the rule (${flag.length})`);
  for (const r of flag) console.log(`${r.file}\t${r.lastCommit}\t${r.inbound}`);
} else if (args.has('--json')) {
  console.log(JSON.stringify(rows, null, 2));
} else if (args.has('--files')) {
  console.log(['file', 'folder', 'lastCommit', 'commits90d', 'inbound', 'issueState'].join('\t'));
  for (const r of rows) console.log([r.file, r.folder, r.lastCommit, r.commits90d, r.inbound, r.issueState].join('\t'));
} else {
  const by = new Map();
  for (const r of rows) {
    const g = by.get(r.folder) || { n: 0, active: 0, noInbound: 0, oldest: '9999', newest: '' };
    g.n++;
    if (r.commits90d > 0) g.active++;
    if (r.inbound === 0) g.noInbound++;
    if (r.lastCommit && r.lastCommit < g.oldest) g.oldest = r.lastCommit;
    if (r.lastCommit > g.newest) g.newest = r.lastCommit;
    by.set(r.folder, g);
  }
  console.log(`docs/ inventory, ${rows.length} tracked files (git ls-files docs), window ${WINDOW_DAYS} days\n`);
  console.log('| Folder | Files | Touched in 90d | No inbound refs | Oldest last-commit | Newest last-commit |');
  console.log('|---|---|---|---|---|---|');
  for (const [k, g] of [...by].sort((a, b) => b[1].n - a[1].n)) {
    console.log(`| ${k} | ${g.n} | ${g.active} | ${g.noInbound} | ${g.oldest} | ${g.newest} |`);
  }
}
