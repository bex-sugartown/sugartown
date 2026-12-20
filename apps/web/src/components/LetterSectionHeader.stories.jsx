import LetterSectionHeader from './LetterSectionHeader'
import { snapshotStory } from '@sugartown/storybook-docs'

/**
 * ## LetterSectionHeader
 *
 * Letter glyph and full-width rule that opens each section of an A-Z archive (GlossaryArchivePage).
 */
const meta = {
  title: 'Patterns/LetterSectionHeader',
  component: LetterSectionHeader,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    letter: { control: 'text', description: 'The glyph: a letter, or "#" for the non-letter bucket.' },
  },
}
export default meta

/** Default, one LetterSectionHeader driven by the Controls: try a letter or "#". */
export const Default = { args: { letter: 'A' } }

/** A wide glyph. */
export const Wide = { args: { letter: 'W' } }

/** Edge case: the non-letter bucket. */
export const NonLetter = { args: { letter: '#' } }

export const Snapshot = snapshotStory(meta, { Default, Wide, NonLetter })
