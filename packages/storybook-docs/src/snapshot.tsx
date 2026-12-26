/**
 * snapshotStory — build a file's one `Snapshot (Chromatic)` story from its own stories (#353).
 *
 * Snapshots are off by default (apps/storybook/.storybook/preview.ts). Each story file turns on
 * one story that shows every variant together, so a full build costs one snapshot per file.
 * Rather than hand-copying each variant into a gallery, pass the meta and the stories:
 *
 *   export const Snapshot = snapshotStory(meta, { Default, Disabled, WithIcon })
 *
 * Each story renders as its own React component (so hooks in a `render` keep working), with the
 * meta's and the story's args merged and the story's own decorators applied, under a small caption.
 * When the args carry an `id`, it is made unique per entry and the caption labels that control.
 * Meta-level decorators and parameters apply to the Snapshot story as they do to any other.
 * Interaction (`play`) functions do not run here; Vitest runs them on the original stories.
 */
import { createElement, type ComponentType, type ReactNode } from 'react'

type AnyArgs = Record<string, unknown>
type RenderFn = (args: AnyArgs, context: AnyArgs) => ReactNode
type DecoratorFn = (story: () => ReactNode, context: AnyArgs) => ReactNode
interface StoryLike {
  name?: string
  args?: AnyArgs
  parameters?: { chromatic?: unknown }
  render?: RenderFn
  decorators?: DecoratorFn[]
}
interface MetaLike {
  component?: ComponentType<AnyArgs>
  args?: AnyArgs
  render?: RenderFn
  argTypes?: Record<string, { mapping?: AnyArgs } | undefined>
}

const labelStyle = {
  display: 'block',
  margin: '0 0 8px',
  fontFamily: 'var(--st-font-family-mono)',
  fontSize: 11,
  letterSpacing: '0.04em',
  color: 'var(--st-color-text-muted)',
}

function mergedArgs(meta: MetaLike, story: StoryLike, key: string): AnyArgs {
  const args = { ...(meta.args || {}), ...(story.args || {}) }
  // Storybook swaps a named example for its value (argTypes `mapping`) before it renders a story; these
  // entries render outside it, so do the same swap here (#515).
  for (const [name, value] of Object.entries(args)) {
    const mapping = meta.argTypes?.[name]?.mapping
    if (mapping && typeof value === 'string' && value in mapping) args[name] = mapping[value]
  }
  // Stories in one file often share an `id` (and a label wired to it in a meta decorator that
  // sees only one). Give each entry its own id; its caption becomes that control's <label>.
  if (typeof args.id === 'string') args.id = `${args.id}-${key}`
  return args
}

function renderOne(meta: MetaLike, story: StoryLike, args: AnyArgs, context: AnyArgs): ReactNode {
  const ctx = { ...context, args }
  const render: RenderFn | undefined = story.render || meta.render
  const base = (): ReactNode =>
    render ? render(args, ctx) : meta.component ? createElement(meta.component, args) : null
  const decorated = (story.decorators || []).reduce<() => ReactNode>(
    (inner, decorator) => () => decorator(inner, ctx),
    base,
  )
  return decorated()
}

// One stable component type for every entry, so a re-render (a theme switch) updates the entries
// instead of remounting them. It is a component so that hooks in a story's render have a home.
function SnapshotEntry({ caption, run }: { caption: ReactNode; run: () => ReactNode }) {
  return createElement('section', null, caption, run())
}

// Loosely typed on purpose: every story file's Meta<typeof X> and StoryObj types are accepted.
export function snapshotStory(
  meta: unknown,
  stories: Record<string, unknown>,
  options: { gap?: number } = {},
) {
  const m = (meta || {}) as MetaLike
  const entries = Object.entries(stories) as [string, StoryLike][]
  // A story's own Chromatic settings (viewports, reduced motion, delay) cannot apply inside the
  // shared frame, and dropping them silently lost ConsentBanner's 375px capture (#353). Fail loudly:
  // move the setting to meta, or give that story its own allowlisted snapshot.
  for (const [key, story] of entries) {
    if (story.parameters?.chromatic !== undefined) {
      throw new Error(
        `snapshotStory: story "${key}" sets parameters.chromatic, which the Snapshot frame cannot apply. ` +
          'Move it to meta, or snapshot that story on its own and list it in snapshot-allowlist.json "extra".',
      )
    }
  }
  return {
    name: 'Snapshot (Chromatic)',
    tags: ['!autodocs'],
    parameters: { chromatic: { disableSnapshot: false }, controls: { disable: true } },
    render: (_args: AnyArgs, context: AnyArgs) =>
      createElement(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: options.gap ?? 32 } },
        entries.map(([key, story]) => {
          const args = mergedArgs(m, story, key)
          const caption = typeof args.id === 'string'
            ? createElement('label', { style: labelStyle, htmlFor: args.id }, story.name || key)
            : createElement('small', { style: labelStyle }, story.name || key)
          return createElement(SnapshotEntry, {
            key,
            caption,
            run: () => renderOne(m, story, args, context),
          })
        }),
      ),
  }
}
