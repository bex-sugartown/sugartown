import test from 'node:test'
import assert from 'node:assert/strict'
import { parseEmbed } from './embed.js'

const ID = 'e20338a5-bf77-4457-92d7-94ba6a961a43'

test('share links and embed links of the four sites give the same embed', () => {
  const cases = [
    [
      ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=x', 'https://youtu.be/dQw4w9WgXcQ?si=abc', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://m.youtube.com/shorts/dQw4w9WgXcQ', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'],
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    ],
    [
      ['https://vimeo.com/797158317/274b24852f', 'https://player.vimeo.com/video/797158317?h=274b24852f&title=0', ' https://vimeo.com/channels/staff/797158317/274b24852f '],
      'https://player.vimeo.com/video/797158317?h=274b24852f&autoplay=1&dnt=1', 'https://vimeo.com/797158317/274b24852f',
    ],
    [['https://vimeo.com/797158317', 'https://vimeo.com/showcase/11223344/video/797158317', 'https://vimeo.com/groups/name/videos/797158317'], 'https://player.vimeo.com/video/797158317?autoplay=1&dnt=1', 'https://vimeo.com/797158317'],
    [
      [`https://lucid.app/documents/embedded/${ID}`, `https://lucid.app/lucidchart/${ID}/edit?page=0_0`, `https://www.lucidchart.com/documents/embeddedchart/${ID}`],
      `https://lucid.app/documents/embedded/${ID}`, `https://lucid.app/documents/embedded/${ID}`,
    ],
    [
      ['https://www.figma.com/board/abcDEF1234567/Map?node-id=0-1', 'https://embed.figma.com/board/abcDEF1234567/Map?node-id=0-1&embed-host=share', 'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fboard%2FabcDEF1234567%2FMap%3Fnode-id%3D0-1'],
      'https://embed.figma.com/board/abcDEF1234567/Map?node-id=0-1&embed-host=sugartown', 'https://www.figma.com/board/abcDEF1234567/Map?node-id=0-1',
    ],
  ]
  for (const [links, src, href] of cases) {
    for (const link of links) {
      const embed = parseEmbed(link)
      assert.equal(embed?.src, src, link)
      assert.equal(embed.href, href, link)
    }
  }
})

test('a start time is kept', () => {
  assert.match(parseEmbed('https://youtu.be/dQw4w9WgXcQ?t=1m30s').src, /&start=90$/)
  assert.match(parseEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=45').src, /&start=45$/)
})

test('anything else is refused', () => {
  for (const link of [
    undefined, null, '', 'not a link', 'https://example.com/video/1', 'https://vimeo.com.evil.test/797158317', 'https://evil.test/?u=https://vimeo.com/1',
    'javascript:alert(1)//vimeo.com/1', 'https://vimeo.com/about', 'https://vimeo.com/event/12345', 'https://vimeo.com/showcase/11223344', `https://lucid.app/publicSegments/view/${ID}`, 'https://www.youtube.com/@sugartown', 'https://www.youtube.com/watch?v=short',
    'https://www.figma.com/community/file/1', 'https://www.figma.com/embed?url=https%3A%2F%2Fevil.test%2F', 'https://lucid.app/documents', 'https://constructor/1',
  ]) assert.equal(parseEmbed(link), null, String(link))
})
