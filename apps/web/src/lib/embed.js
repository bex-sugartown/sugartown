/**
 * embed.js — turns a share link into the address of its player or board (#44).
 *
 * Read by EmbedSection, by the prerender, and by the Studio field that checks the link, so all
 * three accept the same addresses. Only these four sites: a new one needs the check in
 * docs/conventions/schema-conventions.md §htmlSection first.
 */

const YOUTUBE_ID = /^[\w-]{11}$/
const FIGMA_KINDS = new Set(['file', 'design', 'board', 'proto', 'slides', 'deck'])

/** Seconds from "90", "90s" or "1m30s". */
function seconds(time) {
  const [, h = 0, m = 0, s = 0] = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(time ?? '') ?? []
  return Number(h) * 3600 + Number(m) * 60 + Number(s)
}

function youtube(url, parts) {
  const id = url.hostname === 'youtu.be'
    ? parts[0]
    : ['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : parts[0] === 'watch' ? url.searchParams.get('v') : null
  if (!YOUTUBE_ID.test(id ?? '')) return null
  const start = seconds(url.searchParams.get('start') ?? url.searchParams.get('t'))
  return {
    site: 'YouTube',
    action: 'Play video from YouTube',
    src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${start ? `&start=${start}` : ''}`,
    href: `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}` : ''}`,
  }
}

function vimeo(url, parts) {
  // The video's number comes first, after "video" or "videos", or after a channel's name. Any other
  // number in the path is an event, a showcase or an album.
  const at = parts.findIndex((part, i) =>
    /^\d+$/.test(part) && (i === 0 || /^videos?$/.test(parts[i - 1]) || (parts[0] === 'channels' && i === 2)))
  if (at < 0) return null
  const id = parts[at]
  // An unlisted video carries a key: /797158317/274b24852f, or ?h=274b24852f on the player
  const key = [url.searchParams.get('h'), parts[at + 1]].find((part) => /^[0-9a-f]+$/.test(part ?? ''))
  return {
    site: 'Vimeo',
    action: 'Play video from Vimeo',
    src: `https://player.vimeo.com/video/${id}?${key ? `h=${key}&` : ''}autoplay=1&dnt=1`,
    href: `https://vimeo.com/${id}${key ? `/${key}` : ''}`,
  }
}

function figma(url, parts) {
  if (parts[0] === 'embed') {
    const inner = url.searchParams.get('url')
    const embed = inner && !/\/embed\b/.test(inner) ? parseEmbed(inner) : null
    return embed?.site === 'Figma' ? embed : null
  }
  if (!FIGMA_KINDS.has(parts[0]) || !/^[A-Za-z0-9]{10,}$/.test(parts[1] ?? '')) return null
  const query = new URLSearchParams(url.search)
  query.delete('embed-host')
  const href = `https://www.figma.com${url.pathname}${query.size ? `?${query}` : ''}`
  query.set('embed-host', 'sugartown')
  return {
    site: 'Figma',
    action: 'Open file from Figma',
    src: `https://embed.figma.com${url.pathname}?${query}`,
    href,
  }
}

function lucid(url, parts) {
  // Only a document's own id can be embedded: a published image (/publicSegments/view/) has another kind
  if (!['documents', 'lucidchart', 'lucidspark'].includes(parts[0])) return null
  const id = parts.find((part) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(part))
  if (!id) return null
  // The embed address is the one a reader with no Lucid account can open, so the plain link uses it too
  const src = `https://lucid.app/documents/embedded/${id}`
  return { site: 'Lucid', action: 'Open board from Lucid', src, href: src }
}

const SITES = {
  'youtube.com': youtube,
  'm.youtube.com': youtube,
  'youtube-nocookie.com': youtube,
  'youtu.be': youtube,
  'vimeo.com': vimeo,
  'player.vimeo.com': vimeo,
  'figma.com': figma,
  'embed.figma.com': figma,
  'lucid.app': lucid,
  'lucidchart.com': lucid,
}

/**
 * The embed for a share link or an embed link, or null when the address is not one we allow.
 * @param {unknown} link
 * @returns {{ site: string, action: string, src: string, href: string } | null}
 */
export function parseEmbed(link) {
  let url
  try {
    url = new URL(String(link ?? '').trim())
  } catch {
    return null
  }
  if (!/^https?:$/.test(url.protocol)) return null
  const host = url.hostname.replace(/^www\./, '')
  const parser = Object.hasOwn(SITES, host) ? SITES[host] : null
  return parser ? parser(url, url.pathname.split('/').filter(Boolean)) : null
}
