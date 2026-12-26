import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import ImageLightbox from './ImageLightbox';

import { example, examples, snapshotStory } from '@sugartown/storybook-docs'
/**
 * Mock images — use placeholder URLs since urlFor() isn't available in stories.
 * The component calls urlFor(image.asset) internally, but for stories we
 * pre-resolve the URLs in the fixture data and patch the component via
 * a decorator or accept that images won't render (documenting the API shape).
 */
const mockImages = [
  {
    asset: { _ref: 'image-1' },
    alt: 'Design system token architecture diagram',
    caption: 'Token hierarchy: global → alias → component',
  },
  {
    asset: { _ref: 'image-2' },
    alt: 'Component composition patterns',
    caption: 'Slot-based composition vs prop-driven configuration',
    // ST-205: a linked image shows a "Read: …" link below the caption
    link: { url: '/articles', label: 'Three Headless CMSes Walk Into a Bar', openInNewTab: false },
  },
  {
    asset: { _ref: 'image-3' },
    alt: 'Knowledge graph entity relationships',
    caption: 'Nodes, edges, and taxonomy connections',
  },
];

/** Lightbox wrapper — provides onClose and open/close toggle for interactive demo. */
function LightboxDemo({ images, initialIndex }: { images: typeof mockImages; initialIndex?: number }) {
  const [open, setOpen] = useState(true);
  // Reopen when a Control changes the images or the starting index.
  const [seen, setSeen] = useState({ images, initialIndex });
  if (seen.images !== images || seen.initialIndex !== initialIndex) {
    setSeen({ images, initialIndex });
    setOpen(true);
  }
  if (!open) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p style={{ marginBottom: '1rem', color: 'var(--st-color-text-primary, #fff)' }}>
          Lightbox closed. Click to reopen.
        </p>
        <button
          onClick={() => setOpen(true)}
          style={{
            padding: '0.5rem 1.5rem',
            background: 'var(--st-color-brand-primary, #FF247D)',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Open Lightbox
        </button>
      </div>
    );
  }
  return <ImageLightbox key={initialIndex ?? 0} images={images} initialIndex={initialIndex ?? 0} onClose={() => setOpen(false)} />;
}

const meta: Meta<typeof LightboxDemo> = {
  title: 'Patterns/ImageLightbox',
  component: LightboxDemo,
  // ST-205: a linked image renders a router link in the lightbox
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    images: examples({ 'Three images': mockImages, 'One image': mockImages.slice(0, 1) }, 'Images: asset, alt, caption, and an optional link (url, label, openInNewTab).'),
    initialIndex: { control: { type: 'number', min: 0, step: 1 }, description: 'The image shown first (zero-based).' },
  },
};

export default meta;
type Story = StoryObj<typeof LightboxDemo>;

/** Default, one ImageLightbox driven by the Controls: try the images list and the starting index, then use prev and next. */
export const Default: Story = {
  args: { images: example('Three images'), initialIndex: 0 },
};

/** Gallery lightbox — multiple images with prev/next navigation. */
export const Gallery: Story = {
  render: () => <LightboxDemo images={mockImages} />,
};

/** Single image — no prev/next controls. */
export const SingleImage: Story = {
  render: () => <LightboxDemo images={[mockImages[0]]} />,
};

/** Start at second image. */
export const StartAtIndex: Story = {
  render: () => <LightboxDemo images={mockImages} initialIndex={1} />,
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Gallery, SingleImage, StartAtIndex })
