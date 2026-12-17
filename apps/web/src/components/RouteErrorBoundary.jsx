import { Component } from 'react'
import { Button, ButtonGroup } from '../design-system'
import pageStyles from '../pages/pages.module.css'

/**
 * RouteErrorBoundary (#351)
 *
 * A rejected lazy import (a chunk missing after a deploy, and #350's one reload already
 * spent) or any render error in a route used to unmount the whole app, leaving a blank page.
 * This renders the fallback in the route's slot instead; the header and footer sit outside it.
 * `resetKey` is the pathname: moving to another route clears the error.
 */
export function RouteErrorFallback() {
  return (
    <main className={pageStyles.placeholderPage}>
      {/* role=alert on the inner block, not <main>, so the main landmark survives */}
      <div className={pageStyles.placeholderContent} role="alert">
        <p className={pageStyles.placeholderEyebrow}>Error</p>
        <h1 className={pageStyles.placeholderHeading}>This page didn't load</h1>
        <p className={pageStyles.placeholderBody}>
          Part of the site failed to download, usually because it was updated while this tab was
          open. Reloading should fix it.
        </p>
        <ButtonGroup align="center">
          <Button onClick={() => window.location.reload()}>Reload page</Button>
          {/* A different action from Reload (which retries this page), so a tertiary button */}
          <Button variant="tertiary" href="/">
            Home
          </Button>
        </ButtonGroup>
      </div>
    </main>
  )
}

export default class RouteErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    console.error('[RouteErrorBoundary]', error)
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  render() {
    return this.state.error ? <RouteErrorFallback /> : this.props.children
  }
}
