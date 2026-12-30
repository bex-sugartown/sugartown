import {defineArrayMember, defineField} from 'sanity'
import {ImageIcon, CodeIcon, ThListIcon, RemoveIcon, LinkIcon, BookIcon} from '@sanity/icons'
import {INTERNAL_LINK_TARGETS} from './internalLinkTargets'

/**
 * Portable Text Configurations
 *
 * Reusable Portable Text (rich text) configurations
 * Following Resume Factory pattern: different configs for different contexts
 */

/**
 * Summary Config - For excerpts and short descriptions
 * - Normal text only
 * - Bold, Italic, Underline marks
 * - Links allowed
 * - NO headings, NO lists, NO images
 */
export const summaryPortableText = [
  defineArrayMember({
    type: 'block',
    styles: [
      {title: 'Normal', value: 'normal'}
    ],
    lists: [],
    marks: {
      decorators: [
        {title: 'Bold', value: 'strong'},
        {title: 'Italic', value: 'em'},
        {title: 'Underline', value: 'underline'}
      ],
      annotations: [
        defineArrayMember({
          name: 'link',
          type: 'object',
          title: 'Link',
          icon: LinkIcon,
          fields: [
            defineField({
              name: 'type',
              title: 'Link Type',
              type: 'string',
              options: {
                list: [
                  {title: 'External URL', value: 'external'},
                  {title: 'Internal Page', value: 'internal'},
                ],
                layout: 'radio',
              },
              initialValue: 'external',
            }),
            defineField({
              name: 'href',
              type: 'url',
              title: 'URL',
              validation: (Rule) =>
                Rule.uri({
                  scheme: ['http', 'https', 'mailto', 'tel'],
                  allowRelative: true,
                }),
              hidden: ({parent}) => parent?.type === 'internal',
            }),
            defineField({
              name: 'internalRef',
              title: 'Internal Page',
              type: 'reference',
              to: INTERNAL_LINK_TARGETS,
              hidden: ({parent}) => parent?.type !== 'internal',
            }),
          ]
        }),
        // Inline glossary term reference — renders as dotted underline link in web frontend.
        // Popover preview on hover (desktop); navigates to /glossary/:slug on mobile.
        defineArrayMember({
          name: 'glossaryTermRef',
          type: 'object',
          title: 'Glossary Term',
          icon: BookIcon,
          fields: [
            defineField({
              name: 'term',
              type: 'reference',
              to: [{type: 'glossaryTerm'}],
              title: 'Term',
              validation: (Rule) => Rule.required(),
            }),
          ],
        }),
        // Inline citation marker — renders as superscript [n] in the web frontend.
        // Endnote definitions live in the document-level citations[] array.
        // Added SUG-216, following SUG-215's finding that citationRef is safe in nested section fields.
        defineArrayMember({
          name: 'citationRef',
          type: 'object',
          title: 'Citation Reference',
          fields: [
            {
              name: 'index',
              type: 'number',
              title: 'Citation Number',
              description: 'The footnote number (e.g. 1 for [1])',
              initialValue: 1,
              validation: (Rule) => Rule.required().min(1)
            }
          ]
        }),
      ]
    }
  }),
  // Divider — horizontal rule in summary text
  defineArrayMember({
    name: 'divider',
    type: 'object',
    title: 'Divider',
    icon: RemoveIcon,
    fields: [
      defineField({
        name: 'style',
        type: 'string',
        title: 'Style',
        options: {
          list: [
            {title: 'Default', value: 'default'},
            {title: 'Subtle', value: 'subtle'},
          ],
        },
        initialValue: 'default',
      }),
    ],
    preview: {
      prepare: () => ({title: '── Divider ──'}),
    },
  })
]

/**
 * Compact Config - Rich inline content without layout blocks
 * - Normal text only (NO headings)
 * - Bold, Italic, Underline, inline Code marks
 * - Links (external + internal) + Citation references
 * - Bullet and numbered lists
 * - NO images, NO code blocks, NO tables, NO dividers
 * - Blockquote supported for pull quotes and citations
 *
 * Use for: accordion panels, callout bodies, card descriptions,
 * glossary definitions, taxonomy descriptions — anywhere you want
 * rich inline formatting without structural layout elements.
 */
export const compactPortableText = [
  defineArrayMember({
    type: 'block',
    styles: [
      {title: 'Normal', value: 'normal'},
      {title: 'Blockquote', value: 'blockquote'}
    ],
    lists: [
      {title: 'Bullet', value: 'bullet'},
      {title: 'Numbered', value: 'number'}
    ],
    marks: {
      decorators: [
        {title: 'Bold', value: 'strong'},
        {title: 'Italic', value: 'em'},
        {title: 'Underline', value: 'underline'},
        {title: 'Code', value: 'code'}
      ],
      annotations: [
        defineArrayMember({
          name: 'link',
          type: 'object',
          title: 'Link',
          icon: LinkIcon,
          fields: [
            defineField({
              name: 'type',
              title: 'Link Type',
              type: 'string',
              options: {
                list: [
                  {title: 'External URL', value: 'external'},
                  {title: 'Internal Page', value: 'internal'},
                ],
                layout: 'radio',
              },
              initialValue: 'external',
            }),
            defineField({
              name: 'href',
              type: 'url',
              title: 'URL',
              validation: (Rule) =>
                Rule.uri({
                  scheme: ['http', 'https', 'mailto', 'tel'],
                  allowRelative: true,
                }),
              hidden: ({parent}) => parent?.type === 'internal',
            }),
            defineField({
              name: 'internalRef',
              title: 'Internal Page',
              type: 'reference',
              to: INTERNAL_LINK_TARGETS,
              hidden: ({parent}) => parent?.type !== 'internal',
            }),
          ]
        }),
        defineArrayMember({
          name: 'citationRef',
          type: 'object',
          title: 'Citation Reference',
          fields: [
            {
              name: 'index',
              type: 'number',
              title: 'Citation Number',
              description: 'The footnote number (e.g. 1 for [1])',
              initialValue: 1,
              validation: (Rule) => Rule.required().min(1)
            }
          ]
        })
      ]
    }
  })
]

/**
 * Metadata Config - For structured node fields (challenge, insight, actionItem)
 * - Normal text only (no headings)
 * - Bold, Italic, Code marks
 * - Links allowed
 * - NO headings, NO lists, NO images
 * - Inline code for technical references (field names, tool names, etc.)
 */
export const metadataPortableText = [
  defineArrayMember({
    type: 'block',
    styles: [
      {title: 'Normal', value: 'normal'}
    ],
    lists: [],
    marks: {
      decorators: [
        {title: 'Bold', value: 'strong'},
        {title: 'Italic', value: 'em'},
        {title: 'Code', value: 'code'}
      ],
      annotations: [
        defineArrayMember({
          name: 'link',
          type: 'object',
          title: 'Link',
          icon: LinkIcon,
          fields: [
            defineField({
              name: 'type',
              title: 'Link Type',
              type: 'string',
              options: {
                list: [
                  {title: 'External URL', value: 'external'},
                  {title: 'Internal Page', value: 'internal'},
                ],
                layout: 'radio',
              },
              initialValue: 'external',
            }),
            defineField({
              name: 'href',
              type: 'url',
              title: 'URL',
              validation: (Rule) =>
                Rule.uri({
                  scheme: ['http', 'https', 'mailto', 'tel'],
                  allowRelative: true,
                }),
              hidden: ({parent}) => parent?.type === 'internal',
            }),
            defineField({
              name: 'internalRef',
              title: 'Internal Page',
              type: 'reference',
              to: INTERNAL_LINK_TARGETS,
              hidden: ({parent}) => parent?.type !== 'internal',
            }),
          ]
        })
      ]
    }
  })
]

/** The link mark shared by the two configs below. */
const standardLink = defineArrayMember({
  name: 'link',
  type: 'object',
  title: 'Link',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'type',
      title: 'Link Type',
      type: 'string',
      options: {
        list: [
          {title: 'External URL', value: 'external'},
          {title: 'Internal Page', value: 'internal'},
        ],
        layout: 'radio',
      },
      initialValue: 'external',
    }),
    defineField({
      name: 'href',
      type: 'url',
      title: 'URL',
      validation: (Rule) =>
        Rule.uri({
          scheme: ['http', 'https', 'mailto', 'tel'],
          allowRelative: true,
        }),
      hidden: ({parent}) => parent?.type === 'internal',
    }),
    defineField({
      name: 'internalRef',
      title: 'Internal Page',
      type: 'reference',
      to: INTERNAL_LINK_TARGETS,
      hidden: ({parent}) => parent?.type !== 'internal',
    }),
    defineField({
      name: 'openInNewTab',
      type: 'boolean',
      title: 'Open in new tab',
      initialValue: true,
      hidden: ({parent}) => parent?.type === 'internal',
    }),
  ]
})

/** Everything but the text block in the two configs below. */
const standardExtras = [
  // Rich Image block
  defineArrayMember({
    type: 'richImage',
    icon: ImageIcon
  }),
  // Code block
  defineArrayMember({
    type: 'code',
    title: 'Code Block',
    icon: CodeIcon,
    options: {
      language: 'javascript',
      languageAlternatives: [
        {title: 'JavaScript', value: 'javascript'},
        {title: 'TypeScript', value: 'typescript'},
        {title: 'JSX', value: 'jsx'},
        {title: 'TSX', value: 'tsx'},
        {title: 'HTML', value: 'html'},
        {title: 'CSS', value: 'css'},
        {title: 'SCSS', value: 'scss'},
        {title: 'JSON', value: 'json'},
        {title: 'Markdown', value: 'markdown'},
        {title: 'Python', value: 'python'},
        {title: 'Bash', value: 'bash'},
        {title: 'SQL', value: 'sql'}
      ],
      withFilename: true
    }
  }),
  // Table block (EPIC-0163)
  defineArrayMember({
    type: 'tableBlock',
    icon: ThListIcon
  }),
  // Divider — horizontal rule between content blocks
  defineArrayMember({
    name: 'divider',
    type: 'object',
    title: 'Divider',
    icon: RemoveIcon,
    fields: [
      defineField({
        name: 'style',
        type: 'string',
        title: 'Style',
        options: {
          list: [
            {title: 'Default', value: 'default'},
            {title: 'Subtle', value: 'subtle'},
          ],
        },
        initialValue: 'default',
      }),
    ],
    preview: {
      prepare: () => ({title: '── Divider ──'}),
    },
  })
]

const standardBlock = defineArrayMember({
  type: 'block',
  styles: [
    {title: 'Normal', value: 'normal'},
    {title: 'Heading 2', value: 'h2'},
    {title: 'Heading 3', value: 'h3'},
    {title: 'Heading 4', value: 'h4'},
    {title: 'Blockquote', value: 'blockquote'},
    {title: 'Subtle', value: 'subtle'},
    {title: 'Subtle Centered', value: 'subtleCentered'}
  ],
  lists: [
    {title: 'Bullet', value: 'bullet'},
    {title: 'Numbered', value: 'number'}
  ],
  marks: {
    decorators: [
      {title: 'Bold', value: 'strong'},
      {title: 'Italic', value: 'em'},
      {title: 'Underline', value: 'underline'},
      {title: 'Code', value: 'code'}
    ],
    annotations: [
      standardLink,
      // Inline citation marker — renders as superscript [n] in the web frontend.
      // Endnote definitions live in the document-level citations[] array.
      defineArrayMember({
        name: 'citationRef',
        type: 'object',
        title: 'Citation Reference',
        fields: [
          {
            name: 'index',
            type: 'number',
            title: 'Citation Number',
            description: 'The footnote number (e.g. 1 for [1])',
            initialValue: 1,
            validation: (Rule) => Rule.required().min(1)
          }
        ]
      }),
      // Inline glossary term reference — renders as dotted underline link with hover popover.
      defineArrayMember({
        name: 'glossaryTermRef',
        type: 'object',
        title: 'Glossary Term',
        icon: BookIcon,
        fields: [
          defineField({
            name: 'term',
            type: 'reference',
            to: [{type: 'glossaryTerm'}],
            title: 'Term',
            validation: (Rule) => Rule.required(),
          }),
        ],
      }),
    ]
  }
})

/**
 * Standard Content Config - For main content areas
 * - All heading levels (H2-H4)
 * - All text marks (bold, italic, underline, code, link)
 * - Bullet and numbered lists
 * - Images with captions
 * - Code blocks
 */
export const standardPortableText = [standardBlock, ...standardExtras]

/**
 * Uncited Config - standardPortableText without citation and glossary marks
 * For rich text on a document that has no citations[] to number against (person.bio, #77).
 * Written as a list, not a .map(): the MCP schema lookup reads this source.
 */
export const uncitedPortableText = [
  defineArrayMember({
    ...standardBlock,
    marks: {...standardBlock.marks!, annotations: [standardLink]},
  }),
  ...standardExtras,
]

/**
 * Glossary text - the summary and standard settings without the citation mark. A glossary term
 * has `sources[]` and no `citations[]`, so a numbered mark would lead nowhere (#601).
 */
export const termDefinitionPortableText = summaryPortableText.map((member) =>
  'marks' in member && member.marks
    ? defineArrayMember({
        ...member,
        marks: {
          ...member.marks,
          annotations: member.marks.annotations!.filter((mark) => mark.name !== 'citationRef'),
        },
      })
    : member,
)

export const termExtendedPortableText = [
  defineArrayMember({
    ...standardBlock,
    marks: {
      ...standardBlock.marks!,
      annotations: standardBlock.marks!.annotations!.filter((mark) => mark.name !== 'citationRef'),
    },
  }),
  ...standardExtras,
]

/**
 * Minimal Config - For simple text with NO formatting
 * - Normal text only
 * - NO marks, NO lists, NO images
 */
export const minimalPortableText = [
  defineArrayMember({
    type: 'block',
    styles: [
      {title: 'Normal', value: 'normal'}
    ],
    lists: [],
    marks: {
      decorators: [],
      annotations: []
    }
  })
]
