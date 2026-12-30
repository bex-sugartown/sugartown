/**
 * image-rules.cjs — check M of validate-content.js: image alt text and captions (#284).
 *
 * The rules are the [script] lines of the #116 image gate; docs/ai/ai-generated-images.md is
 * the rule in prose. `judgeImages` is pure (documents in, findings out) so the liveness probe
 * runs the same function. `loadImageConfig` reads the field limits and the AI tool list from
 * the Studio schema source, so neither is hardcoded here.
 *
 * Severity (decided by Bex 2026-11-30): a missing alt is always an error. Every other rule is
 * a warning, unless `strict` is set: `--doc` (the piece being published) and `--strict` both
 * pass it, and then every rule is an error.
 */

const { readFileSync } = require('fs')
const { resolve } = require('path')

const STUDIO_OBJECTS = resolve(__dirname, '../../../studio/schemas/objects')

// The limit is the first .max(N) after the field name, the same parse the #116 draft uses.
function schemaMax(src, field) {
  const m = src.match(new RegExp(`name: '${field}'[\\s\\S]*?\\.max\\((\\d+)\\)`))
  return m ? Number(m[1]) : null
}

function loadImageConfig(dir = STUDIO_OBJECTS) {
  const read = (f) => readFileSync(resolve(dir, f), 'utf8')
  const limitsOf = (src) => ({ alt: schemaMax(src, 'alt'), caption: schemaMax(src, 'caption'), credit: schemaMax(src, 'credit') })
  const limits = { richImage: limitsOf(read('richImage.ts')), galleryImage: limitsOf(read('galleryImage.ts')) }
  for (const [type, l] of Object.entries(limits)) {
    for (const [field, n] of Object.entries(l)) if (!n) throw new Error(`image-rules: no .max() for ${field} in ${type}.ts`)
  }
  // 'other' names no tool, so it can be neither required in a caption nor detected.
  const tools = [...read('aiToolList.ts').matchAll(/\{title: '([^']+)', value: '([^']+)'\}/g)]
    .map((m) => ({ title: m[1], value: m[2] }))
    .filter((t) => t.value !== 'other')
  if (tools.length === 0) throw new Error('image-rules: no AI tool options found in aiToolList.ts')
  return { limits, tools }
}

const BANNED_WORDING = ['vintage ad', 'original toy', 'historical photo']
const SAYS_AI = /\bAI[-\s]?(generated|made|created)\b|\bgenerated (by|with) (an? )?AI\b/i

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Whole-word, case-insensitive: "Claude" must not match inside another word.
const hasPhrase = (text, phrase) =>
  new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(phrase)}(?=$|[^\\p{L}\\p{N}])`, 'iu').test(text ?? '')
const blank = (s) => typeof s !== 'string' || s.trim() === ''
const norm = (s) => (s ?? '').toLowerCase().replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim()

const RULES = {
  'alt-missing': 'no alt text',
  'alt-too-long': 'alt text over the limit',
  'alt-no-ai': 'flagged AI-generated, but the alt text does not say so',
  'caption-missing': 'no caption',
  'caption-too-long': 'caption over the limit',
  'caption-no-tool': 'flagged AI-generated, but the caption does not name the tool',
  'caption-copies-alt': 'caption is a copy of the alt text',
  'credit-too-long': 'credit over the limit',
  'banned-wording': 'says "vintage ad", "original toy" or "historical photo"',
  'ai-no-tool': 'flagged AI-generated, but no AI tool picked',
  'flagged-no-stamps': 'flagged AI-generated, but no stamped copies attached',
  'stamps-stale': 'the stamped copies do not match the current picture, AI tool or version, or have no record: use Stamp again in Studio',
  'stamps-unflagged': 'stamped copies attached, but AI-Generated is off',
}

/**
 * Every image in a document tree: richImage, galleryImage, a hero section's backgroundImage, a
 * card's image and the share image (seo.openGraph.image).
 */
function collectImages(node, out = [], path = '') {
  if (Array.isArray(node)) {
    node.forEach((n, i) => collectImages(n, out, `${path}[${n?._key ? `_key=="${n._key}"` : i}]`))
    return out
  }
  if (!node || typeof node !== 'object') return out
  if (node._type === 'richImage' || node._type === 'galleryImage') {
    out.push({ kind: node._type, img: node, path })
  } else if ((node._type === 'heroSection' || node._type === 'hero') && node.backgroundImage?.asset) {
    out.push({ kind: 'heroBackground', img: node.backgroundImage, path: `${path}.backgroundImage` })
  } else if (node._type === 'cardBuilderItem' && node.image?.asset) {
    out.push({ kind: 'cardImage', img: node.image, path: `${path}.image` })
  }
  if (node.openGraph?.image?.asset) {
    out.push({ kind: 'shareImage', img: node.openGraph.image, path: `${path ? `${path}.` : ''}openGraph.image` })
  }
  for (const [k, v] of Object.entries(node)) {
    if (k === 'backgroundImage' && (node._type === 'heroSection' || node._type === 'hero')) continue
    if (v && typeof v === 'object') collectImages(v, out, path ? `${path}.${k}` : k)
  }
  return out
}

/** Rule ids one image breaks. Hero backgrounds, card images and share images have no caption or credit field, and no limits. */
function judgeImage(kind, img, { limits, tools }, isStale) {
  const hits = []
  const lim = limits[kind]
  const { alt, caption, credit, aiGenerated, aiTool, provenanceFiles } = img
  if (blank(alt)) hits.push('alt-missing')
  else {
    if (lim && alt.length > lim.alt) hits.push('alt-too-long')
    if (aiGenerated && !SAYS_AI.test(alt)) hits.push('alt-no-ai')
  }
  if (lim) {
    if (blank(caption)) hits.push('caption-missing')
    else {
      if (caption.length > lim.caption) hits.push('caption-too-long')
      const tool = tools.find((t) => t.value === aiTool)
      if (aiGenerated && tool && !hasPhrase(caption, tool.title)) hits.push('caption-no-tool')
      if (!blank(alt) && norm(alt) === norm(caption)) hits.push('caption-copies-alt')
    }
    if (!blank(credit) && credit.length > lim.credit) hits.push('credit-too-long')
  }
  const words = [alt, caption].filter((s) => !blank(s)).join(' \n ')
  if (BANNED_WORDING.some((w) => hasPhrase(words, w))) hits.push('banned-wording')
  if (aiGenerated && !aiTool) hits.push('ai-no-tool')
  if (aiGenerated && !(provenanceFiles?.length > 0)) hits.push('flagged-no-stamps')
  if (isStale(img)) hits.push('stamps-stale')
  if (!aiGenerated && provenanceFiles?.length > 0) hits.push('stamps-unflagged')
  return hits
}

/**
 * @param docs   published documents (or the one document under --doc), full JSON
 * @param config from loadImageConfig()
 * @param strict every rule is an error (--doc and --strict)
 * @param isStale required: (img) => true when its stamped copies are out of date (staleStamp in
 *               apps/studio/functions/stamp-ai-image/stamp-record.js, #302)
 */
function judgeImages(docs, config, { strict = false, isStale } = {}) {
  if (!isStale) throw new Error('image-rules: judgeImages needs isStale')
  let errors = 0
  let warnings = 0
  let total = 0
  const findings = []
  for (const doc of docs ?? []) {
    for (const { kind, img, path } of collectImages(doc)) {
      total++
      for (const rule of judgeImage(kind, img, config, isStale)) {
        const level = strict || rule === 'alt-missing' ? 'error' : 'warning'
        if (level === 'error') errors++
        else warnings++
        findings.push({ doc, kind, path, rule, level, alt: img.alt ?? null, caption: img.caption ?? null })
      }
    }
  }
  return { findings, total, errors, warnings }
}

module.exports = { loadImageConfig, collectImages, judgeImage, judgeImages, RULES, BANNED_WORDING }
