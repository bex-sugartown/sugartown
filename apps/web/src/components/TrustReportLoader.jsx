/**
 * TrustReportLoader — shows TrustReportSection, at once if its chunk has loaded, else when it does.
 *
 * The prebuilt homepage already shows the section (#679). main.jsx waits for loadTrustReport()
 * before it draws over that page, so the section never collapses and moves what is below it.
 */
import { lazy, Suspense, useState } from 'react'
import { getLoadedTrustReport, loadTrustReport } from '../lib/trustReport'

const LazyTrustReport = lazy(loadTrustReport)

export default function TrustReportLoader({ section, sectionId }) {
  // Chosen once: switching component type later would mount the section again.
  const [Section] = useState(() => getLoadedTrustReport() ?? LazyTrustReport)
  return (
    // The fallback carries the section id so an #anchor resolves before the chunk lands.
    <Suspense fallback={<div id={sectionId} />}>
      <Section section={section} />
    </Suspense>
  )
}
