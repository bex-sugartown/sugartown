import type { ComponentType } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { ContractPage, example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs';
import Ledger from './Ledger';
import ledgerContract from './Ledger.contract.md?raw';

// ─── Fixture data — mirrors Sanity document shapes ──────────────────────────

const PERSON_BEX = {
  _id: 'person-bex',
  name: 'Rebecca Alice',
  shortName: 'Bex',
  slug: 'bex',
};

const TOOLS = {
  claudeCode: { _id: 'tool-claude-code', name: 'Claude Code', slug: 'claude-code' },
  sanity:     { _id: 'tool-sanity',      name: 'Sanity',      slug: 'sanity' },
  figma:      { _id: 'tool-figma',       name: 'Figma',       slug: 'figma' },
  storybook:  { _id: 'tool-storybook',   name: 'Storybook',   slug: 'storybook' },
  aem:        { _id: 'tool-aem',         name: 'AEM',         slug: 'aem' },
  contentful: { _id: 'tool-contentful',  name: 'Contentful',  slug: 'contentful' },
  oracleAtg:  { _id: 'tool-oracle-atg',  name: 'Oracle ATG',  slug: 'oracle-atg' },
};

const CATEGORIES = {
  aiCollab:    { _id: 'cat-ai-collab',    name: 'AI Collaboration',          slug: 'ai-collaboration',    colorHex: '#FF247D' },
  waysWorking: { _id: 'cat-ways-working', name: 'Ways of Working',           slug: 'ways-of-working',     colorHex: '#2BD4AA' },
  contentArch: { _id: 'cat-content-arch', name: 'Content Architecture',      slug: 'content-architecture', colorHex: '#FF247D' },
  designSys:   { _id: 'cat-design-sys',   name: 'Design Systems',            slug: 'design-systems',      colorHex: '#2BD4AA' },
  platformStr: { _id: 'cat-platform-str', name: 'Product & Platform Strategy', slug: 'product-platform-strategy' },
};

const TAGS = {
  promptEng:    { _id: 'tag-prompt-eng',    name: 'prompt engineering',     slug: 'prompt-engineering' },
  aiWorkflows:  { _id: 'tag-ai-workflows',  name: 'ai workflows',          slug: 'ai-workflows' },
  humanInLoop:  { _id: 'tag-human-loop',    name: 'human-in-the-loop',     slug: 'human-in-the-loop' },
  llmWorkflows: { _id: 'tag-llm-workflows', name: 'LLM workflows',        slug: 'llm-workflows' },
  waysWorking:  { _id: 'tag-ways-working',  name: 'ways of working',       slug: 'ways-of-working' },
  claudeCode:   { _id: 'tag-claude-code',   name: 'claude-code',           slug: 'claude-code' },
  processInsight: { _id: 'tag-process',     name: 'process insight',       slug: 'process-insight' },
  postMortem:   { _id: 'tag-post-mortem',   name: 'Post Mortem',           slug: 'post-mortem' },
  contextEng:   { _id: 'tag-context-eng',   name: 'Context Engineering',   slug: 'context-engineering' },
  composable:   { _id: 'tag-composable',    name: 'composable',            slug: 'composable' },
  dam:          { _id: 'tag-dam',           name: 'dam',                   slug: 'dam' },
  designSystem: { _id: 'tag-design-sys',    name: 'design system',         slug: 'design-system' },
  digitalTrans: { _id: 'tag-digital-trans', name: 'digital transformation', slug: 'digital-transformation' },
  headlessCms:  { _id: 'tag-headless-cms',  name: 'headless cms',          slug: 'headless-cms' },
  omnichannel:  { _id: 'tag-omnichannel',   name: 'omnichannel',           slug: 'omnichannel' },
  pimPxm:       { _id: 'tag-pim-pxm',      name: 'PIM / PXM',            slug: 'pim-pxm' },
};

// Glossary terms — one with an abbreviation (chip prefers "ASCII" over the full
// term per SUG-211), one without (chip falls back to the full term).
const GLOSSARY_TERMS = {
  ascii: {
    _id: 'term-ascii',
    term: 'American Standard Code for Information Interchange',
    abbreviation: 'ASCII',
    slug: 'ascii',
  },
  headlessCms: {
    _id: 'term-headless-cms',
    term: 'Headless CMS',
    slug: 'headless-cms',
  },
};

const PROJECTS = {
  sugartown: {
    _id: 'proj-001',
    name: 'Sugartown Digital',
    slug: 'sugartown-digital',
    projectId: 'PROJ-001',
    colorHex: '#FF247D',
  },
  knowledgePlatform: {
    _id: 'proj-002',
    name: 'Knowledge Platform',
    slug: 'knowledge-platform',
    projectId: 'PROJ-002',
    colorHex: '#2BD4AA',
  },
};

// ─── Meta ───────────────────────────────────────────────────────────────────

const NODE_TAGS = [
  TAGS.promptEng, TAGS.aiWorkflows, TAGS.humanInLoop, TAGS.llmWorkflows, TAGS.waysWorking,
  TAGS.claudeCode, TAGS.processInsight, TAGS.postMortem, TAGS.contextEng,
];

const meta: Meta<typeof Ledger> = {
  title: 'Patterns/Ledger',
  component: Ledger,
  tags: ['autodocs'],
  decorators: [
    (Story: ComponentType) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: { layout: 'padded' },
  argTypes: {
    contentType: { control: 'select', options: ['Article', 'Node', 'Case Study', 'Release Note'] },
    contentTypeHref: { control: 'text' },
    // Options synced with schemas/documents/node.ts and project.ts → status (SUG-47)
    status: { control: 'select', options: [
      'exploring', 'validated', 'operationalized', 'deprecated', 'evergreen',
      'dreaming', 'designing', 'developing', 'testing', 'deploying', 'iterating',
    ]},
    publishedAt: { control: 'text' },
    version: { control: 'text' },
    client: { control: 'text' },
    employer: { control: 'text' },
    contractType: { control: 'select', options: ['full-time', 'contract', 'freelance', 'advisory'] },
    companySize: { control: 'select', options: ['startup', 'smb', 'enterprise', 'agency', 'internal'] },
    region: { control: 'text' },
    role: { control: 'text' },
    readingTime: { control: 'number' },
    projectId: { control: 'text' },
    authors: examples({ None: undefined, 'One author': [PERSON_BEX] }, 'People: name, shortName and slug.'),
    titles: noControl('A list of job titles, joined with commas. Shown in Person Record.'),
    expertise: noControl('Category chips on the Skills row: name and slug. Shown in Person Record.'),
    industry: noControl('A list of industry names. Shown in Every Field.'),
    dateRange: noControl('The start and end dates of the work. Shown in Every Field.'),
    tools: examples({ None: undefined, 'Two tools': [TOOLS.claudeCode, TOOLS.sanity] }, 'Tool chips: name and slug.'),
    categories: examples({ None: undefined, 'Two categories': [CATEGORIES.aiCollab, CATEGORIES.waysWorking] }, 'Category chips: name, slug and an optional colorHex for the dot.'),
    tags: examples({ None: undefined, 'Two tags': NODE_TAGS.slice(0, 2), 'Nine tags': NODE_TAGS }, 'Tag chips: name and slug.'),
    inlineTerms: examples({ None: undefined, 'Two terms': [GLOSSARY_TERMS.ascii, GLOSSARY_TERMS.headlessCms] }, 'Glossary term chips: term, slug and an optional abbreviation, shown in place of the term.'),
    projects: examples({ None: undefined, 'One project': [PROJECTS.sugartown], 'Two projects': [PROJECTS.sugartown, PROJECTS.knowledgePlatform] }, 'Projects: name, slug, projectId and colorHex.'),
    draftBadge: noControl('A badge slot for draft previews.'),
  },
};

export default meta;
type Story = StoryObj<typeof Ledger>;

/** Default, one Ledger driven by the Controls: try clearing a field, `projects` or `inlineTerms`. */
export const Default: Story = {
  args: {
    authors: example('One author'),
    contentType: 'Node',
    contentTypeHref: '/nodes',
    publishedAt: '2026-02-28',
    status: 'evergreen',
    tools: example('Two tools'),
    categories: example('Two categories'),
    tags: example('Nine tags'),
    inlineTerms: example('Two terms'),
    projects: example('One project'),
  },
};

/** Every field, so the fields wrap to a second row: a project with no ID is a chip instead. */
export const EveryField: Story = {
  args: {
    authors: [PERSON_BEX],
    contentType: 'Case Study',
    contentTypeHref: '/case-studies',
    publishedAt: '2023-08-10',
    status: 'validated',
    client: 'Sugartown (internal)',
    employer: 'Sugartown Digital',
    contractType: 'contract',
    companySize: 'enterprise',
    industry: ['Retail', 'Beauty'],
    region: 'North America',
    role: 'Lead Designer + Engineer',
    dateRange: { startDate: '2022-01-15', endDate: '2023-06-15' },
    readingTime: 9,
    tools: [TOOLS.aem, TOOLS.contentful, TOOLS.oracleAtg],
    categories: [CATEGORIES.contentArch, CATEGORIES.designSys],
    tags: [TAGS.composable, TAGS.dam, TAGS.headlessCms, TAGS.pimPxm],
    projects: [{ ...PROJECTS.knowledgePlatform, projectId: undefined }],
  },
};

/** One chip row in a pair, which takes the full width. */
export const SingleChipRow: Story = {
  args: {
    projectId: 'PROJ-002',
    status: 'developing',
    categories: [CATEGORIES.aiCollab],
    tags: [TAGS.aiWorkflows, TAGS.contextEng],
  },
};

/** Fields only, with no chips and no line below them. */
export const FieldsOnly: Story = {
  args: {
    authors: [PERSON_BEX],
    contentType: 'Release Note',
    contentTypeHref: '/platform/releases',
    version: '0.36.0',
    publishedAt: '2026-12-24',
  },
};

/** A person: job titles, then the categories they work in. */
export const PersonRecord: Story = {
  args: {
    titles: ['Principal Product Manager', 'Content Architect'],
    expertise: [CATEGORIES.platformStr, CATEGORIES.contentArch, CATEGORIES.designSys],
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, EveryField, SingleChipRow, FieldsOnly, PersonRecord });

export const Contract: Story = {
  name: 'Contract',
  parameters: { controls: { disable: true }, chromatic: { disableSnapshot: true } },
  render: () => <ContractPage title="Ledger" contract={ledgerContract} />,
};
