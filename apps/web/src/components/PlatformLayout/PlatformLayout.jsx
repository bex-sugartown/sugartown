import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { platformHeroQuery } from '../../lib/queries'
import { useSanityDoc } from '../../lib/useSanityDoc'
import { extractLeadHero } from '../../lib/heroUtils'
import PlatformSidebar from './PlatformSidebar'
import { Stack, Container } from '../../design-system'
import { StripSlotContext } from '../../lib/stripSlot'

function useHashScroll() {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = hash.slice(1)
    const t = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 50)
    return () => clearTimeout(t)
  }, [hash, pathname])
}

// Child routes hoist full-bleed content above the two-column layout via
// useOutletContext(). Context shape: { setHeroSlot, platformHeroSection }
// platformHeroSection carries the /platform page's hero bg/overlay/panel
// settings so subpages can inherit the visual treatment.
export default function PlatformLayout() {
  useHashScroll()
  const [heroSlot, setHeroSlot] = useState(null)
  const [stripSlot, setStripSlot] = useState(/** @type {HTMLElement | null} */ (null))
  const { data: platformPage, loading: platformLoading } = useSanityDoc(platformHeroQuery)
  const { leadHero: platformHeroSection } = extractLeadHero(platformPage?.sections)

  // #327: subpages render a fallback hero until the /platform hero arrives, and the real
  // hero is taller, so the page below jumped (CLS 0.159). The subpage stays mounted (its
  // own fetches run in parallel) but is not shown until the hero it will use is known.
  // display: contents adds no box, so layout is unchanged once visible.
  return (
    <div style={{ display: 'contents', visibility: platformLoading ? 'hidden' : undefined }}>
      {heroSlot}
      <Container size="site" style={{ paddingBlockStart: 'var(--st-space-section-break-detail)' }}>
        <Stack direction={{ base: 'vertical', lg: 'horizontal' }} gap="4" align="start">
          <PlatformSidebar stripSlotRef={setStripSlot} />
          {/* #340: width 100% caps <main> at the column when the Stack is vertical (below lg).
              align="start" otherwise sizes it to its widest content, so a wide table pushed the
              page to 655px on a 375px phone instead of scrolling inside its TableWrap. In the
              horizontal layout flex: 1 sets the width and this has no effect. */}
          <main style={{ flex: 1, minWidth: 0, width: '100%' }}>
            {/* A page's own "Contents" trigger joins the Platform strip (#613) */}
            <StripSlotContext.Provider value={stripSlot}>
              <Outlet context={{ setHeroSlot, platformHeroSection }} />
            </StripSlotContext.Provider>
          </main>
        </Stack>
      </Container>
    </div>
  )
}
