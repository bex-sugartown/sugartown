import PreviewBanner from './PreviewBanner'
import { setPreviewDoc } from '../lib/previewDoc'

/**
 * ## PreviewBanner
 *
 * Status bar above the header while preview mode is on. With a document registered, its link
 * opens that document in Studio; without one, it opens Studio's home.
 */
const meta = {
  title: 'Patterns/PreviewBanner',
  component: PreviewBanner,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
}
export default meta

/** No document registered: "Open Studio". */
export const Default = {}

/** A document registered by the page: "Edit this in Studio". */
export const WithDocument = {
  beforeEach: () => {
    setPreviewDoc({ id: 'drafts.article-1', type: 'article' })
    return () => setPreviewDoc(null)
  },
}

// The banner reads one shared store, so one frame can show one state. The snapshot takes the
// registered-document state; the Default story shows the other.
export const Snapshot = {
  ...WithDocument,
  name: 'Snapshot (Chromatic)',
  tags: ['!autodocs'],
  parameters: { chromatic: { disableSnapshot: false } },
}
