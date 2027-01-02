/**
 * renderHome — the homepage as HTML, for scripts/build-page-snapshots.mjs (#679).
 *
 * The homepage paints from this while the scripts load; the app then draws the same page over it.
 * Build only, never imported by the app. The consent bar is left out: whether it shows depends on
 * the visitor's country and stored choice.
 */
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { EXTREME_FILTER_MARKUP } from '@sugartown/design-system'
import DesignSystemProvider from '../components/DesignSystemProvider'
import Header from '../components/Header'
import Footer from '../components/Footer'
import HomePage from '../pages/HomePage'
import { loadTrustReport } from '../lib/trustReport'
import { SiteSettingsContext } from '../lib/SiteSettingsContext'
import { SNAPSHOT_ELEMENT_IDS, setBuildData } from '../lib/buildSnapshot'

export async function renderHome(page, siteSettings) {
  await loadTrustReport()
  setBuildData({ [SNAPSHOT_ELEMENT_IDS.home]: page })
  return renderToString(
    <StaticRouter location="/">
      <DesignSystemProvider>
        <SiteSettingsContext.Provider value={siteSettings}>
          {/* The extreme duotone's filter; in the browser ensureSvgFilter() adds its own copy. */}
          <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }} dangerouslySetInnerHTML={{ __html: EXTREME_FILTER_MARKUP }} />
          <div className="app">
            <Header siteSettings={siteSettings} />
            <HomePage />
            <Footer siteSettings={siteSettings} />
          </div>
        </SiteSettingsContext.Provider>
      </DesignSystemProvider>
    </StaticRouter>,
  )
}
