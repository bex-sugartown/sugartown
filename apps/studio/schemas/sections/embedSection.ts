import {defineType, defineField} from 'sanity'
import {PlayIcon} from '@sanity/icons'
import {parseEmbed} from '../../../web/src/lib/embed.js'

/**
 * Embed Section (#44)
 *
 * A video or a board from YouTube, Vimeo, Figma or Lucid. The site shows a button and loads the
 * other site only when a reader presses it. Replaces raw embed code in an HTML section.
 */
export default defineType({
  name: 'embedSection',
  title: 'Video or Board',
  type: 'object',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'url',
      title: 'Link',
      type: 'url',
      description:
        'The normal share link or the embed link, from YouTube, Vimeo, Figma or Lucid. A Figma or Lucid file must be shared so that anyone with the link can view it.',
      validation: (Rule) =>
        Rule.required().custom((value) =>
          !value || parseEmbed(value)
            ? true
            : 'Use a link to one video or board on YouTube, Vimeo, Figma or Lucid.',
        ),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description:
        'What it is, in a few words. Read by screen readers, and shown when there is no still image (max. 100 characters)',
      validation: (Rule) => Rule.required().max(100),
    }),
    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'string',
      description: 'Optional visible caption below the video or board (max. 200 characters)',
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: 'stillImage',
      title: 'Still Image',
      type: 'image',
      description:
        'Optional. A frame from the video, shown behind the button. The title describes it, so it has no alt text. Do not use an AI-generated image here: this spot has no AI label.',
      options: {hotspot: true},
    }),
    defineField({
      name: 'ratio',
      title: 'Shape',
      type: 'string',
      options: {
        list: [
          {title: '16:9 (default, for video)', value: '16/9'},
          {title: '4:3 (for boards)', value: '4/3'},
        ],
        layout: 'radio',
      },
      initialValue: '16/9',
    }),
  ],
  preview: {
    select: {title: 'title', url: 'url', media: 'stillImage'},
    prepare({title, url, media}) {
      return {
        title: title || 'Video or Board',
        subtitle: `Embed · ${parseEmbed(url)?.site ?? 'No link'}`,
        media,
      }
    },
  },
})
