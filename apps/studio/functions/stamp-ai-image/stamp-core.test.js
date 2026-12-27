/**
 * ST-204: parity tests against scripts/ai-provenance/stamp.py, handler tests with a stubbed client,
 * and trigger-filter tests with groq-js. Run by `pnpm validate:ai-provenance`.
 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync, readFileSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Resvg} from '@resvg/resvg-wasm'
import {evaluate, parse} from 'groq-js'
import {loadAssets} from './assets.js'
import {buildXmp, labelText, markGeometry, renderRendition, renditionWidths} from './stamp-core.js'
import {fetchWithRetry, findPendingImages, finishedAt, retryRateLimit, run} from './index.js'
import {staleStamp, stampKey} from './stamp-record.js'
import {buildResolvedSpec, OUT, serialise} from '../../../../scripts/ai-provenance/build-resolved-spec.mjs'
import {STAMP_FILTER} from '../../sanity.blueprint.ts'

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url))
const STAMP = join(ROOT, 'scripts', 'ai-provenance', 'stamp.py')
const py = (code) => JSON.parse(execFileSync('python3', ['-W', 'ignore', '-c', `import sys, json; sys.path.insert(0, ${JSON.stringify(join(ROOT, 'scripts', 'ai-provenance'))}); import stamp\n${code}`]).toString())

const {spec, sfnt, metrics} = await loadAssets()

/** A flat-colour PNG of w x h, made with the same renderer. */
const solidPng = (w, h) =>
  Buffer.from(new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#c0c0c0"/></svg>`).render().asPng())

test('label-spec.resolved.json is current (rebuild: node scripts/ai-provenance/build-resolved-spec.mjs)', () => {
  assert.equal(readFileSync(OUT, 'utf8'), serialise(buildResolvedSpec()))
})

test('colours match stamp.colours()', () => {
  assert.deepEqual(spec.colours, py('print(json.dumps({k: list(v) for k, v in stamp.colours(stamp.load_spec()).items()}))'))
})

test('stamp.py and this port load the same font', () => {
  assert.deepEqual(py('print(json.dumps(stamp.load_font(14, stamp.load_spec()).getname()))'), ['IBM Plex Mono', 'Bold'])
})

for (const [w, h] of [[90, 60], [150, 100], [480, 271], [1670, 942], [2400, 1600], [1200, 630]]) {
  test(`mark box at ${w}x${h} is within 1px of stamp.draw_mark`, () => {
    const g = markGeometry(w, h, spec, metrics)
    const ref = py(`from PIL import Image\nspec = stamp.load_spec()\n_, m = stamp.draw_mark(Image.new("RGB", (${w}, ${h})), spec, stamp.colours(spec))\nprint(json.dumps(m))`)
    if (!ref) return assert.equal(g, null)
    assert.equal(g.text, ref.text)
    assert.equal(g.px, ref.typePx)
    g.rounded.forEach((v, i) => assert.ok(Math.abs(v - ref.box[i]) <= 1, `box[${i}] ${v} vs stamp.py ${ref.box[i]}`))
  })
}

test('label tiers follow the spec', () => {
  assert.equal(labelText(spec.minWidthShort - 1, spec), '')
  assert.equal(labelText(spec.minWidthShort, spec), spec.textShort)
  assert.equal(labelText(spec.minWidthFull, spec), spec.textFull)
})

test('widths are never upscaled, and match stamp.render()', () => {
  assert.deepEqual(renditionWidths(1670, spec), [480, 960, 1670])
  assert.deepEqual(renditionWidths(2400, spec), [480, 960, 1920])
  assert.deepEqual(renditionWidths(300, spec), [300])
})

test('XMP is byte-identical to stamp.build_xmp()', () => {
  for (const [tool, version] of [['chatgpt', ''], ['claude', 'v<6>&'], ['nope', ''], ['midjourney', '']]) {
    const ref = py(`print(json.dumps(stamp.build_xmp(${JSON.stringify(tool)}, stamp.load_spec(), ${JSON.stringify(version)}).decode("utf-8")))`)
    assert.equal(buildXmp(tool, spec, version).toString('utf8'), ref)
  }
})

test('an unknown tool writes no AISystemUsed; a version is escaped', () => {
  assert.ok(!buildXmp('nope', spec).toString().includes('AISystemUsed'))
  assert.ok(buildXmp('claude', spec, 'a<b').toString().includes('a&lt;b'))
})

test('rendered copy passes stamp.py --verify and keeps its size', () => {
  const dir = mkdtempSync(join(tmpdir(), 'st204-'))
  for (const [w, h] of [[480, 271], [1200, 630], [90, 60]]) {
    const out = renderRendition(solidPng(w, h), {spec, sfnt, metrics, tool: 'chatgpt', toolVersion: ''})
    assert.deepEqual([out.width, out.height], [w, h])
    const file = join(dir, `t-${w}.jpg`)
    writeFileSync(file, out.jpeg)
    const v = JSON.parse(execFileSync('python3', ['-W', 'ignore', STAMP, '--verify', file]).toString())
    assert.equal(v.digitalSourceType, true)
    assert.equal(v.xmpPresent, true)
    assert.equal(v.width, w)
  }
})

// ---------------------------------------------------------------------------------------------
// Handler, with a stubbed client. Nothing here talks to Sanity.

const REQ = '2026-12-01T10:00:00Z'
const img = (extra = {}) => ({_type: 'image', asset: {_ref: 'image-abc-1670x942-webp'}, aiGenerated: true, aiTool: 'chatgpt', ...extra})

/**
 * `patches` holds the document writes; `files` holds the file assets by id (#302). Like Sanity, an upload
 * replaces the whole asset document, so a repeat upload loses its stampedFrom.
 */
function stubClient(doc, files = {}) {
  const patches = []
  const client = {
    patches,
    files,
    uploads: 0,
    getDocument: async (id) => structuredClone(id.startsWith('file-') ? files[id] : doc),
    fetch: async () => ({_id: 'image-abc-1670x942-webp', originalFilename: 'hero.webp', w: 1670}),
    assets: {upload: async (_t, buf, {filename}) => {
      client.uploads++
      const _id = `file-${createHash('sha1').update(buf).digest('hex')}-jpg`
      return (files[_id] = {_id, originalFilename: filename})
    }},
    patch(id) {
      if (id.startsWith('file-')) {
        const api = {
          setIfMissing: () => api,
          insert: (_at, _path, items) => ({commit: async () => (files[id].stampedFrom = [...(files[id].stampedFrom ?? []), ...items])}),
        }
        return api
      }
      const p = {id, set: {}, unset: []}
      patches.push(p)
      const api = {set: (o) => (Object.assign(p.set, o), api), unset: (a) => (p.unset.push(...a), api), commit: async () => p}
      return api
    },
  }
  return client
}
const urlBuilder = {image: (src) => {
  const b = {src, w: 0, h: 0, width: (w) => ((b.w = w), b), height: (h) => ((b.h = h), b), fit: () => b, format: () => b, url: () => `https://cdn.test/${b.w}x${b.h}`}
  return b
}}
const fetchPng = async (url) => {
  const [, w, h] = url.match(/(\d+)x(\d+)$/)
  return {ok: true, arrayBuffer: async () => solidPng(Number(w), Number(h) || Math.round((Number(w) * 942) / 1670))}
}

test('writes only provenanceFiles, stampedAt and stampError, on the draft, at the image path', async () => {
  const doc = {_id: 'drafts.a', sections: [{_key: 's1', backgroundImage: img({stampRequestedAt: REQ, alt: 'x', hotspot: {x: 0.5}})}]}
  const client = stubClient(doc)
  const out = await run({client, imageUrlBuilder: urlBuilder, fetchImpl: fetchPng, documentId: 'drafts.a', now: () => '2026-12-01T10:00:09Z'})
  assert.deepEqual(out.results.map((r) => r.ok), [true])
  assert.equal(client.patches.length, 1)
  const p = client.patches[0]
  assert.equal(p.id, 'drafts.a')
  const base = 'sections[_key=="s1"].backgroundImage'
  assert.deepEqual(Object.keys(p.set).sort(), [`${base}.provenanceFiles`, `${base}.stampedAt`])
  assert.deepEqual(p.unset, [`${base}.stampError`])
  assert.deepEqual(p.set[`${base}.provenanceFiles`].map((f) => [f._key, f.width]), [['pf480', 480], ['pf960', 960], ['pf1670', 1670]])
  assert.equal(client.files[p.set[`${base}.provenanceFiles`][0].file.asset._ref].originalFilename, 'hero-480.jpg')
})

test('share images get one 1200 x 630 copy', async () => {
  const client = stubClient({_id: 'drafts.b', seo: {openGraph: {image: img({stampRequestedAt: REQ})}}})
  await run({client, imageUrlBuilder: urlBuilder, fetchImpl: fetchPng, documentId: 'drafts.b'})
  const files = client.patches[0].set['seo.openGraph.image.provenanceFiles']
  assert.deepEqual(files.map((f) => [f._key, f.width]), [['pf1200', 1200]])
  assert.equal(client.files[files[0].file.asset._ref].originalFilename, 'hero-share-1200.jpg')
})

test('a published document, an unflagged image and an already-handled request are left alone', async () => {
  const pub = stubClient({_id: 'a', sections: [{_key: 's', backgroundImage: img({stampRequestedAt: REQ})}]})
  assert.deepEqual(await run({client: pub, imageUrlBuilder: urlBuilder, fetchImpl: fetchPng, documentId: 'a'}), {skipped: 'not a draft'})
  assert.equal(pub.patches.length, 0)
  const doc = {_id: 'drafts.c', sections: [
    {_key: 's1', backgroundImage: img({aiGenerated: false, stampRequestedAt: REQ})},
    {_key: 's2', content: [{_key: 'i1', ...img({stampRequestedAt: REQ, stampedAt: '2026-12-01T10:00:05Z'})}]},
  ]}
  assert.deepEqual(findPendingImages(doc), [])
})

test('a failure sets stampError and stampedAt on that image only', async () => {
  const client = stubClient({_id: 'drafts.d', sections: [{_key: 's1', content: [{_key: 'i1', ...img({stampRequestedAt: REQ})}]}]})
  const out = await run({client, imageUrlBuilder: urlBuilder, fetchImpl: async () => ({ok: false, status: 404}), documentId: 'drafts.d', now: () => 'T'})
  assert.equal(out.results[0].ok, false)
  const base = 'sections[_key=="s1"].content[_key=="i1"]'
  assert.deepEqual(client.patches[0].set, {[`${base}.stampError`]: 'image could not be downloaded (404)', [`${base}.stampedAt`]: 'T'})
})

// ---------------------------------------------------------------------------------------------
// Trigger filter (sanity.blueprint.ts), evaluated with groq-js.

const matches = async (doc) => (await (await evaluate(parse(`*[${STAMP_FILTER}]`), {dataset: [doc]})).get()).length === 1

test('the trigger matches a pending request on every image path, on drafts only', async () => {
  const r = img({stampRequestedAt: REQ})
  for (const doc of [
    {sections: [{_key: 'a', backgroundImage: r}]},
    {sections: [{_key: 'a'}, {_key: 'b', content: [{_key: 'p', _type: 'block'}, {_key: 'i', ...r}]}]},
    {sections: [{_key: 'a', cards: [{_key: 'c', image: r}]}]},
    {sections: [{_key: 'a', images: [{_key: 'g', ...r}]}]},
    {seo: {openGraph: {image: r}}},
    {defaultOgImage: r},
  ]) {
    assert.ok(await matches({_id: 'drafts.x', ...doc}), JSON.stringify(doc))
    assert.ok(!(await matches({_id: 'x', ...doc})), 'published must not match')
  }
})

test('the trigger ignores ordinary edits and the Function\'s own write', async () => {
  for (const doc of [
    {sections: [{_key: 'a', backgroundImage: img()}]},
    {sections: [{_key: 'a', backgroundImage: img({stampRequestedAt: REQ, stampedAt: '2026-12-01T10:00:05Z'})}]},
    {sections: [{_key: 'a', content: [{_key: 'i', ...img({stampRequestedAt: REQ, stampedAt: REQ})}]}]},
    {sections: [{_key: 'a'}, {_key: 'b', content: [{_key: 'p', _type: 'block'}]}], seo: {}},
  ]) {
    assert.ok(!(await matches({_id: 'drafts.x', ...doc})), JSON.stringify(doc))
  }
})

test('stampedAt is never earlier than the request, so a fast editor clock cannot re-trigger the Function', async () => {
  assert.equal(finishedAt('2026-12-02T10:29:55.660Z', '2026-12-02T10:30:00.000Z'), '2026-12-02T10:30:00.000Z')
  assert.equal(finishedAt('2026-12-02T10:31:00.000Z', '2026-12-02T10:30:00.000Z'), '2026-12-02T10:31:00.000Z')
  const ahead = '2026-12-02T10:30:00.000Z'
  const client = stubClient({_id: 'drafts.e', sections: [{_key: 's1', backgroundImage: img({stampRequestedAt: ahead})}]})
  await run({client, imageUrlBuilder: urlBuilder, fetchImpl: fetchPng, documentId: 'drafts.e', now: () => '2026-12-02T10:29:55.660Z'})
  const after = {_id: 'drafts.e', sections: [{_key: 's1', backgroundImage: img({stampRequestedAt: ahead, stampedAt: client.patches[0].set['sections[_key=="s1"].backgroundImage.stampedAt']})}]}
  assert.ok(!(await matches(after)), 'its own write must not match the trigger')
})

test('inline (richImage) and gallery (galleryImage) images, with the picture one level down, are stamped', async () => {
  const wrapped = (extra) => ({_type: 'richImage', asset: {_type: 'image', asset: {_ref: 'image-abc-1670x942-webp'}}, aiGenerated: true, aiTool: 'claude', stampRequestedAt: REQ, ...extra})
  const doc = {_id: 'drafts.f', sections: [
    {_key: 's1', content: [{_key: 'p', _type: 'block'}, {_key: 'r1', ...wrapped()}]},
    {_key: 's2', images: [{_key: 'g1', ...wrapped({_type: 'galleryImage'})}]},
  ]}
  assert.deepEqual(findPendingImages(doc).map((e) => e.path), ['sections[_key=="s1"].content[_key=="r1"]', 'sections[_key=="s2"].images[_key=="g1"]'])
  const client = stubClient(doc)
  const out = await run({client, imageUrlBuilder: urlBuilder, fetchImpl: fetchPng, documentId: 'drafts.f'})
  assert.deepEqual(out.results.map((r) => [r.ok, r.widths.join('/')]), [[true, '480/960/1670'], [true, '480/960/1670']])
  assert.ok(client.patches[0].set['sections[_key=="s1"].content[_key=="r1"].provenanceFiles'])
})

test('a 5xx download is retried once; a 4xx is not', async () => {
  let calls = 0
  const flaky = async () => (++calls === 1 ? {ok: false, status: 502} : {ok: true, status: 200})
  assert.equal((await fetchWithRetry(flaky, 'u', 0)).ok, true)
  assert.equal(calls, 2)
  calls = 0
  const missing = async () => (calls++, {ok: false, status: 404})
  assert.equal((await fetchWithRetry(missing, 'u', 0)).status, 404)
  assert.equal(calls, 1)
})

// ---------------------------------------------------------------------------------------------
// #302: the record of what each copy was made from.

const PIC = 'image-abc-1670x942-webp'
const withCopies = (extra = {}) => img({provenanceFiles: [{file: {asset: {_ref: 'file-1'}}}, {file: {asset: {_ref: 'file-2'}}}], ...extra})
const both = (...from) => ({'file-1': from, 'file-2': from})

test('every copy records its source, and stamping again never uploads the same bytes or loses a record', async () => {
  const hero = (extra) => ({_key: 's1', backgroundImage: img({stampRequestedAt: REQ, ...extra})})
  const files = {}
  const stamp = async (...sections) => {
    const client = stubClient({_id: 'drafts.x', sections}, files)
    await run({client, imageUrlBuilder: urlBuilder, fetchImpl: fetchPng, documentId: 'drafts.x'})
    return client.uploads
  }
  const from = () => Object.values(files).map((f) => f.stampedFrom)
  // One picture twice on a page: three uploads, not six.
  assert.equal(await stamp(hero({aiToolVersion: 'v6'}), {...hero({aiToolVersion: 'v6'}), _key: 's2'}), 3)
  assert.deepEqual(from(), Array(3).fill([`${PIC}|chatgpt|v6`]))
  // The same bytes from another picture: no upload, both sources kept.
  assert.equal(await stamp(hero({aiToolVersion: 'v6', asset: {_ref: 'image-other'}})), 0)
  assert.deepEqual(from(), Array(3).fill([`${PIC}|chatgpt|v6`, 'image-other|chatgpt|v6']))
})

test('copies are current when every record includes the image as it is now', () => {
  assert.equal(staleStamp(withCopies(), both('image-other|claude|', `${PIC}|chatgpt|`)), null)
  const inline = withCopies({asset: {asset: {_ref: PIC}}})
  assert.equal(staleStamp(inline, both(stampKey(inline))), null)
})

test('a changed tool, picture or version is reported with what it was', () => {
  const s = (image, from) => staleStamp(image, both(from))
  assert.deepEqual(s(withCopies(), `${PIC}||`), {unknown: false, picture: false, tool: true, version: false, was: {tool: '', version: ''}})
  assert.deepEqual(s(withCopies(), 'image-old|chatgpt|'), {unknown: false, picture: true, tool: false, version: false, was: {tool: 'chatgpt', version: ''}})
  assert.deepEqual(s(withCopies({aiToolVersion: 'v7'}), `${PIC}|chatgpt|a|b`), {unknown: false, picture: false, tool: false, version: true, was: {tool: 'chatgpt', version: 'a|b'}})
})

test('the cause is read from the entry for the current picture, not another picture that shares the copy', () => {
  const s = staleStamp(withCopies({aiTool: 'claude'}), both(`${PIC}|chatgpt|`, 'image-other|chatgpt|'))
  assert.equal(s.picture, false)
  assert.equal(s.tool, true)
})

test('a rate-limited write is retried twice, then fails; any other error is not retried', async () => {
  const failing = (statusCode, times) => {
    const f = async () => { if (f.calls++ < times) throw Object.assign(new Error('no'), {statusCode}); return 'ok' }
    f.calls = 0
    return f
  }
  assert.equal(await retryRateLimit(failing(429, 2), 0), 'ok')
  const always = failing(429, 9), other = failing(500, 9)
  await assert.rejects(retryRateLimit(always, 0))
  await assert.rejects(retryRateLimit(other, 0))
  assert.deepEqual([always.calls, other.calls], [3, 1])
})

test('one stale or unrecorded copy is enough; nothing to judge is not stale', () => {
  const ok = `${PIC}|chatgpt|`
  assert.equal(staleStamp(withCopies(), {'file-1': [ok]}).unknown, true)
  assert.equal(staleStamp(withCopies(), {'file-1': [ok], 'file-2': ['image-old|chatgpt|']}).picture, true)
  assert.equal(staleStamp(withCopies({aiGenerated: false}), {}), null)
  assert.equal(staleStamp(img(), {}), null)
  assert.equal(staleStamp(withCopies({asset: undefined}), {}), null)
})
