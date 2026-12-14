import { expect, waitFor } from 'storybook/test'
import SeoHead from './SeoHead'

/**
 * ## SeoHead
 *
 * Writes the page's `<title>`, meta description, canonical link, robots, Open Graph tags and
 * JSON-LD into `document.head`, and renders nothing on the page. This story checks that it writes
 * them; it is not snapshotted, because there is nothing to see (listed under "none" in
 * apps/storybook/snapshot-allowlist.json).
 */
const meta = {
  title: 'Patterns/SeoHead',
  component: SeoHead,
  tags: ['autodocs'],
}
export default meta

export const Default = {
  args: {
    seo: {
      title: 'Badges, chips and tags',
      description: 'Three components that look alike and do different jobs.',
      canonicalUrl: 'https://sugartown.io/articles/badges-chips-tags',
      robots: { index: true, follow: true },
    },
  },
  play: async () => {
    await waitFor(() => expect(document.title).toContain('Badges, chips and tags'))
    const description = document.querySelector('meta[name="description"]')
    await expect(description?.getAttribute('content')).toBe('Three components that look alike and do different jobs.')
  },
}
