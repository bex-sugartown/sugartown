/**
 * InlineImage: a richImage block in Portable Text, with a lightbox on click.
 * The caller passes its stylesheet's classes; without them the plain inline styles apply.
 */
import { useState } from 'react'
import { Media } from '../design-system'
import { urlFor } from '../lib/sanity'
import { aiMediaProps } from '../lib/provenance'
import ImageLightbox from './ImageLightbox'
import ImageExpandButton from './ImageExpandButton'

const PLAIN_FIGURE = { margin: '1.5rem 0', cursor: 'zoom-in', position: /** @type {const} */ ('relative') }
const PLAIN_CAPTION = { fontSize: '0.85rem', color: 'var(--st-color-text-muted, #555)', marginTop: '0.5rem', textAlign: /** @type {const} */ ('center'), fontStyle: 'italic' }

/**
 * @param {object} props
 * @param {any} props.value  the richImage block
 * @param {Record<string, string>} [props.classes]  a CSS module with the inlineImage* classes
 * @param {{width?: number, height?: number}} [props.dimensions]  intrinsic size, so the space is reserved
 */
export default function InlineImage({ value, classes, dimensions }) {
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (!value?.asset) return null
  const imgSrc = urlFor(value.asset).width(900).auto('format').url()

  return (
    <>
      <figure
        className={classes && `${classes.inlineImage} ${classes.inlineImageClickable}`}
        style={classes ? undefined : PLAIN_FIGURE}
        onClick={() => setLightboxOpen(true)}
      >
        <Media
          src={imgSrc}
          alt={value.alt ?? ''}
          overlay={value.overlay}
          {...aiMediaProps(value)}
          className={classes?.inlineImageImg}
          width={dimensions?.width}
          height={dimensions?.height}
        />
        <ImageExpandButton onExpand={() => setLightboxOpen(true)} />
        {value.caption && (
          <figcaption className={classes?.inlineImageCaption} style={classes ? undefined : PLAIN_CAPTION}>
            {value.caption}
          </figcaption>
        )}
      </figure>
      {lightboxOpen && (
        <ImageLightbox
          images={[value]}
          initialIndex={0}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  )
}
