import {defineType, defineField} from 'sanity'
import {DocumentsIcon} from '@sanity/icons'
import {SeriesPartsInput} from '../../components/SeriesPartsInput'

/**
 * Series — Multi-part article grouping
 *
 * Groups related content into an ordered series. Each article, node, case study
 * or page references this doc type via its `series` field and sets its
 * `partNumber`. That is the only link: the series document stores no list of
 * parts, and SeriesPartsInput shows them read-only (#243).
 *
 * SUG-55: Structured Content Near-Term
 */
export default defineType({
  name: 'series',
  title: 'Article Series',
  type: 'document',
  icon: DocumentsIcon,
  components: {input: SeriesPartsInput},
  fields: [
    defineField({
      name: 'title',
      title: 'Series Title',
      type: 'string',
      description: 'Name of the series (e.g. "Building a Design System from Scratch", max. 120 characters)',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Brief description of what this series covers. (max. 300 characters)',
      rows: 3,
      validation: (Rule) => Rule.max(300),
    }),
  ],
  preview: {
    select: {
      title: 'title',
    },
    prepare({title}) {
      return {
        title: title || 'Untitled Series',
        subtitle: 'Series',
      }
    },
  },
})
