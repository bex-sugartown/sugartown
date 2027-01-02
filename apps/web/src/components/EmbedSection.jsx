import { useEffect, useRef, useState } from 'react'
import { Button } from '../design-system'
import { parseEmbed } from '../lib/embed'
import { urlFor } from '../lib/sanity'
import styles from './PageSections.module.css'

// Twice the width of the text column, in the shape of the box, so the editor's crop is kept
const STILL_WIDTH = 1520
const stillSrc = (image, ratio) =>
  urlFor(image).width(STILL_WIDTH).height(Math.round(STILL_WIDTH / (ratio === '4/3' ? 4 / 3 : 16 / 9))).auto('format').url()

/**
 * EmbedSection — a video or board from another site, loaded only when the reader asks (#44).
 *
 * Until the click nothing is requested from the other site, so it sets no cookies. An address
 * that lib/embed.js does not allow draws nothing.
 */
/** @param {{ section: { url?: string, title?: string, caption?: string, ratio?: string, stillImage?: any, _sectionId?: string } }} props */
export default function EmbedSection({ section }) {
  const { url, title, caption, ratio, stillImage, _sectionId } = section
  const embed = parseEmbed(url)
  const [openSrc, setOpenSrc] = useState(/** @type {string | null} */ (null))
  const frameRef = useRef(/** @type {HTMLIFrameElement | null} */ (null))
  const open = Boolean(embed) && openSrc === embed?.src

  // The button that had focus is gone, so focus moves to what replaced it
  useEffect(() => {
    if (open) frameRef.current?.focus()
  }, [open])

  if (!embed) return null

  return (
    <figure className={styles.embedSection} id={_sectionId}>
      <div className={styles.embedFrame} data-ratio={ratio}>
        {open ? (
          <iframe
            ref={frameRef}
            src={embed.src}
            title={title || embed.site}
            tabIndex={0}
            sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <>
            {stillImage?.asset && <img src={stillSrc(stillImage, ratio)} alt="" loading="lazy" decoding="async" />}
            <div className={styles.embedPrompt}>
              {!stillImage?.asset && title && <p>{title}</p>}
              <Button onClick={() => setOpenSrc(embed.src)} aria-label={title ? `${embed.action}: ${title}` : undefined}>
                {embed.action}
              </Button>
            </div>
          </>
        )}
      </div>
      {caption && <figcaption className={styles.inlineImageCaption}>{caption}</figcaption>}
    </figure>
  )
}
