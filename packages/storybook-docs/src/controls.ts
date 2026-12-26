/**
 * argTypes helpers for `.claude/rules/storybook.md` §Which props get a control (#515).
 *
 *   argTypes: {
 *     items: examples({ 'Two links': [...], 'Four links': [...] }, 'The trail, outermost first.'),
 *     className: noControl('Extra class on the outermost element.'),
 *   },
 *   args: { items: example('Two links') },
 */

/** No control; the row stays in the props table with its description. For functions, className, style, id, name and aria-*. */
export function noControl(description: string) {
  return { control: false as const, description }
}

/** A dropdown of named examples, for a list, a data object or a content slot. */
export function examples(named: Record<string, unknown>, description: string) {
  return { control: { type: 'select' as const }, options: Object.keys(named), mapping: named, description }
}

/** The name of an `examples` entry, as a starting arg. Storybook swaps the name for its value before the component renders. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- it stands in for a value of the prop's own type
export function example(name: string): any {
  return name
}
