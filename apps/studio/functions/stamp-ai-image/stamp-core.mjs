/**
 * ST-204: the stamping core, ported from scripts/ai-provenance/stamp.py so it can run inside a
 * Sanity Function (Node, no Python, no native packages). stamp.py stays the reference: the parity
 * tests in stamp-core.test.mjs compare this module's output with it.
 *
 * Pure functions only. Fetching, uploading and patching live in index.mjs.
 */
import {inflateSync} from 'node:zlib'
import {initWasm, Resvg} from '@resvg/resvg-wasm'
import jpeg from 'jpeg-js'

// ---------------------------------------------------------------------------------------------
// Font: IBM Plex Mono Bold, the site's label font (Bex, 2026-12-01). The package ships WOFF, which
// resvg cannot read, so it is unpacked to an sfnt here. stamp.py reads the same WOFF through PIL.

/** Unpack a WOFF 1.0 file into a plain TTF/OTF buffer. */
export function woffToSfnt(woff) {
  if (woff.readUInt32BE(0) !== 0x774f4646) return woff // not WOFF: assume it is already an sfnt
  const flavor = woff.readUInt32BE(4)
  const numTables = woff.readUInt16BE(12)
  const tables = []
  for (let i = 0; i < numTables; i++) {
    const o = 44 + i * 20
    const tag = woff.readUInt32BE(o)
    const offset = woff.readUInt32BE(o + 4)
    const compLength = woff.readUInt32BE(o + 8)
    const origLength = woff.readUInt32BE(o + 12)
    const checksum = woff.readUInt32BE(o + 16)
    const raw = woff.subarray(offset, offset + compLength)
    tables.push({tag, checksum, data: compLength < origLength ? inflateSync(raw) : Buffer.from(raw)})
  }
  let searchRange = 1, entrySelector = 0
  while (searchRange * 2 <= numTables) {
    searchRange *= 2
    entrySelector++
  }
  const header = Buffer.alloc(12 + numTables * 16)
  header.writeUInt32BE(flavor, 0)
  header.writeUInt16BE(numTables, 4)
  header.writeUInt16BE(searchRange * 16, 6)
  header.writeUInt16BE(entrySelector, 8)
  header.writeUInt16BE(numTables * 16 - searchRange * 16, 10)
  const bodies = []
  let offset = header.length
  tables.forEach((t, i) => {
    const o = 12 + i * 16
    header.writeUInt32BE(t.tag, o)
    header.writeUInt32BE(t.checksum, o + 4)
    header.writeUInt32BE(offset, o + 8)
    header.writeUInt32BE(t.data.length, o + 12)
    const padded = Buffer.alloc((t.data.length + 3) & ~3)
    t.data.copy(padded)
    bodies.push(padded)
    offset += padded.length
  })
  return Buffer.concat([header, ...bodies])
}

/** Ascender and advance in em. A monospace font's cell is hhea.advanceWidthMax (low glyph ids can be zero-width). */
export function fontMetrics(sfnt) {
  const numTables = sfnt.readUInt16BE(4)
  const find = (tag) => {
    for (let i = 0; i < numTables; i++) {
      const o = 12 + i * 16
      if (sfnt.toString('latin1', o, o + 4) === tag) return sfnt.readUInt32BE(o + 8)
    }
    throw new Error(`font has no ${tag} table`)
  }
  const head = find('head'), hhea = find('hhea')
  const upm = sfnt.readUInt16BE(head + 18)
  return {
    advance: sfnt.readUInt16BE(hhea + 10) / upm,
    ascender: sfnt.readInt16BE(hhea + 4) / upm,
  }
}

// ---------------------------------------------------------------------------------------------
// Mark geometry, as stamp.draw_mark() lays it out.

export function labelText(width, spec) {
  if (width < spec.minWidthShort) return ''
  return width < spec.minWidthFull ? spec.textShort : spec.textFull
}

export const typePx = (width, spec) => Math.max(1, Math.round(Math.min((width * spec.sizePct) / 100, spec.capPx)))

/**
 * The box and text position for an image of w x h. Advances and ascent are rounded the way PIL's
 * FreeType layout rounds them (advance to the nearest pixel, ascent up), so the box lands where
 * stamp.py puts it.
 */
export function markGeometry(w, h, spec, metrics) {
  const text = labelText(w, spec).toUpperCase()
  if (!text) return null
  const px = typePx(w, spec)
  const track = spec.trackingEm * px
  const adv = Math.round(metrics.advance * px) + track
  const textW = text.length * adv - track
  const padX = spec.padXEm * px, padY = spec.padYEm * px, b = spec.borderPx
  const boxW = textW + 2 * padX + 2 * b
  const boxH = px + 2 * padY + 2 * b
  const x0 = (w * spec.anchorPct) / 100
  const y1 = h - (w * spec.anchorPct) / 100
  const x1 = x0 + boxW, y0 = y1 - boxH
  return {
    text, px, adv, b,
    box: [x0, y0, x1, y1],
    rounded: [x0, y0, x1, y1].map(Math.round),
    textX: x0 + b + padX,
    baseline: y0 + b + padY + Math.ceil(metrics.ascender * px),
  }
}

const rgb = (c) => `rgb(${c.join(',')})`

/** The mark as SVG elements. PIL's rectangle outline is drawn inside [x0, x1], so the stroke is inset by half. */
export function markSvg(g, colours, fontFamily) {
  if (!g) return ''
  const [x0, y0, x1, y1] = g.box
  const h = g.b / 2
  const glyphs = [...g.text]
    .map((c, i) => `<text x="${g.textX + i * g.adv}" y="${g.baseline}">${c === '-' ? '&#x2D;' : c}</text>`)
    .join('')
  return (
    `<rect x="${x0 + h}" y="${y0 + h}" width="${x1 - x0 - g.b + 1}" height="${y1 - y0 - g.b + 1}" ` +
    `fill="${rgb(colours.fill)}" stroke="${rgb(colours.border)}" stroke-width="${g.b}" shape-rendering="crispEdges"/>` +
    `<g font-family="${fontFamily}" font-weight="700" font-size="${g.px}" fill="${rgb(colours.text)}">${glyphs}</g>`
  )
}

// ---------------------------------------------------------------------------------------------
// Metadata, as stamp.build_xmp() and stamp.insert_xmp() write it.

const escapeXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const toolNameFor = (tool, spec) => spec.tools[tool || ''] || spec.legacyTools[tool || ''] || ''

export function buildXmp(tool, spec, toolVersion = '') {
  const name = toolNameFor(tool, spec)
  const desc = 'AI-generated image' + (name ? ` (${name})` : '')
  let ai = name ? `\n<Iptc4xmpExt:AISystemUsed>${name}</Iptc4xmpExt:AISystemUsed>` : ''
  if (toolVersion) ai += `\n<Iptc4xmpExt:AISystemVersionUsed>${escapeXml(toolVersion)}</Iptc4xmpExt:AISystemVersionUsed>`
  return Buffer.from(
    '<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>\n' +
      '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">\n' +
      '<rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/">\n' +
      `<Iptc4xmpExt:DigitalSourceType>${spec.digitalSourceType}</Iptc4xmpExt:DigitalSourceType>${ai}\n` +
      `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${desc}</rdf:li></rdf:Alt></dc:description>\n` +
      '</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>',
    'utf8',
  )
}

export function insertXmp(jpg, xmp) {
  const hdr = Buffer.from('http://ns.adobe.com/xap/1.0/\0', 'latin1')
  if (hdr.length + xmp.length + 2 > 65535) throw new Error('XMP packet too large for one APP1 segment')
  const len = Buffer.alloc(2)
  len.writeUInt16BE(hdr.length + xmp.length + 2)
  return Buffer.concat([jpg.subarray(0, 2), Buffer.from([0xff, 0xe1]), len, hdr, xmp, jpg.subarray(2)])
}

// ---------------------------------------------------------------------------------------------
// Renditions.

/** The widths stamp.render() makes: every spec width below the source, plus min(source, largest). Never upscaled. */
export function renditionWidths(sourceWidth, spec) {
  const max = Math.max(...spec.renditionWidths)
  return [...new Set([...spec.renditionWidths.filter((w) => w < sourceWidth), Math.min(sourceWidth, max)])].sort((a, b) => a - b)
}

let wasmReady
/** Load the resvg WASM once per process. Pass the .wasm bytes. */
export function initRenderer(wasmBytes) {
  wasmReady ??= initWasm(wasmBytes)
  return wasmReady
}

export const FONT_FAMILY = 'IBM Plex Mono'

/**
 * Draw the mark on an already-sized PNG and encode the stamped JPEG with its XMP.
 * Returns {jpeg, width, height, mark}. Call initRenderer() first.
 */
export function renderRendition(png, {spec, sfnt, metrics, tool, toolVersion}) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20)
  const g = markGeometry(w, h, spec, metrics)
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}">` +
    `<image width="${w}" height="${h}" xlink:href="data:image/png;base64,${png.toString('base64')}"/>` +
    markSvg(g, spec.colours, FONT_FAMILY) +
    '</svg>'
  const r = new Resvg(svg, {font: {fontBuffers: [sfnt], loadSystemFonts: false, defaultFontFamily: FONT_FAMILY}}).render()
  const encoded = jpeg.encode({data: r.pixels, width: r.width, height: r.height}, spec.jpegQuality).data
  return {
    jpeg: insertXmp(Buffer.from(encoded), buildXmp(tool, spec, toolVersion)),
    width: r.width,
    height: r.height,
    mark: g && {text: g.text, typePx: g.px, box: g.rounded},
  }
}
