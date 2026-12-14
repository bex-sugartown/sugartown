#!/usr/bin/env node
// Chromatic snapshot audit (#353): how many snapshots each story file costs per full build.
//
// Reads the stories the same way Chromatic does: loads a static Storybook build and calls
// window.__STORYBOOK_PREVIEW__.extract(), so preview-, meta- and story-level parameters are
// already merged. A story costs one snapshot per Chromatic mode (or 1 with no modes) unless
// parameters.chromatic.disableSnapshot is true. Docs entries are not snapshotted.
//
// Usage (from apps/storybook):
//   pnpm storybook:build            # or pass another build dir as the first argument
//   pnpm audit:snapshots            # markdown table to stdout
//   pnpm audit:snapshots -- --json  # JSON to stdout
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const dir = path.resolve(args.find((a) => !a.startsWith('--')) || 'storybook-static');
if (!fs.existsSync(path.join(dir, 'iframe.html'))) {
  console.error(`No Storybook build at ${dir}. Run pnpm storybook:build first.`);
  process.exit(2);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch();
let stories;
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/iframe.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__STORYBOOK_PREVIEW__?.extract, null, { timeout: 60000 });
  stories = await page.evaluate(async () => {
    const all = await window.__STORYBOOK_PREVIEW__.extract({ includeDocsOnly: false });
    return Object.values(all).map((s) => {
      const c = s.parameters?.chromatic || {};
      return {
        id: s.id,
        title: s.title,
        name: s.name,
        disabled: c.disableSnapshot === true,
        modes: c.modes ? Object.keys(c.modes).length : 0,
      };
    });
  });
} finally {
  await browser.close();
  server.close();
}

// index.json carries each story's source path and tags (play-fn marks a play function).
const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')).entries;
const appDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const repoRoot = path.resolve(appDir, '../..');
for (const s of stories) {
  const e = index[s.id] || {};
  s.file = e.importPath ? path.relative(repoRoot, path.resolve(appDir, e.importPath)) : s.title;
  s.play = (e.tags || []).includes('play-fn');
}

const isSnapshotStory = (s) => /snapshot/i.test(s.name);
const isDocsLike = (s) => /guideline|overview|reference|anatomy|usage|playground/i.test(s.name);
const cost = (s) => (s.disabled ? 0 : Math.max(1, s.modes));

const files = new Map();
for (const s of stories) {
  const key = s.file;
  if (!files.has(key)) files.set(key, []);
  files.get(key).push(s);
}

// Classification is a first pass for review, not a verdict (#353 step 2 decides the rule).
function classify(list) {
  const shot = list.filter((s) => !s.disabled);
  const hasSnap = list.some(isSnapshotStory);
  const docsShot = shot.filter(isDocsLike);
  if (docsShot.length) return 'docs story to exclude';
  if (hasSnap && shot.length > 1) return 'opt out per-variant stories';
  if (!hasSnap && shot.length >= 3) return 'consolidate';
  return 'compliant';
}

const rows = [...files.entries()].map(([file, list]) => ({
  file,
  stories: list.length,
  snapshotted: list.filter((s) => !s.disabled).length,
  snapshots: list.reduce((n, s) => n + cost(s), 0),
  snapshotStory: list.some(isSnapshotStory),
  play: list.filter((s) => s.play).length,
  modes: Math.max(0, ...list.map((s) => s.modes)),
  class: classify(list),
})).sort((a, b) => b.snapshots - a.snapshots || a.file.localeCompare(b.file));

const totals = {
  files: rows.length,
  stories: stories.length,
  snapshotted: rows.reduce((n, r) => n + r.snapshotted, 0),
  snapshotsPerFullBuild: rows.reduce((n, r) => n + r.snapshots, 0),
  byClass: rows.reduce((m, r) => ((m[r.class] = (m[r.class] || 0) + 1), m), {}),
};

if (asJson) {
  console.log(JSON.stringify({ totals, rows }, null, 2));
} else {
  console.log(`Snapshots per full build: ${totals.snapshotsPerFullBuild} (${totals.snapshotted} of ${totals.stories} stories snapshotted, ${totals.files} files)`);
  console.log(`Classes: ${Object.entries(totals.byClass).map(([k, v]) => `${k} ${v}`).join(', ')}\n`);
  console.log('| File | Stories | Snapshotted | Snapshots | Snapshot story | Play | Modes | Class |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    console.log(`| ${r.file} | ${r.stories} | ${r.snapshotted} | ${r.snapshots} | ${r.snapshotStory ? 'yes' : ''} | ${r.play || ''} | ${r.modes || ''} | ${r.class} |`);
  }
}
