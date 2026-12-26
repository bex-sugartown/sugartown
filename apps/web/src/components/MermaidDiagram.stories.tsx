import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { MermaidDiagram } from './PageSections';

import { noControl, snapshotStory } from '@sugartown/storybook-docs'
/**
 * ## MermaidDiagram
 *
 * Renders Mermaid diagram markup as a themed SVG via dynamic import.
 * Theme-aware — re-renders on `data-theme` change to match the active
 * Pink Moon palette. Strips inline `style`, `classDef`, and `class`
 * directives so the token-driven palette is not overridden by values
 * stored in Sanity.
 *
 * Layout engine: ELK with ORTHOGONAL edge routing (SUG-70).
 * Retest against the `/platform` diagrams if you change the renderer.
 *
 * Use the Controls panel to try different `code`, `width`, and `caption` values.
 */
const meta: Meta<typeof MermaidDiagram> = {
  title: 'Patterns/MermaidDiagram',
  component: MermaidDiagram,
  tags: ['autodocs'],
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  parameters: {
    chromatic: { delay: 2000 },
    layout: 'padded',
  },
  argTypes: {
    code: {
      control: 'text',
      description: 'Mermaid diagram definition string',
    },
    direction: {
      control: { type: 'select' },
      options: ['horizontal', 'vertical'],
      description: 'Override flow direction — patches the first flowchart/graph line',
    },
    caption: {
      control: 'text',
      description: 'Optional caption displayed below the diagram',
    },
    className: noControl('Extra class on the outermost element.'),
    sectionId: noControl('The id of the page section, for anchor links.'),
    _key: noControl('The Sanity block key. It keeps diagram ids unique on a page.'),
  },
};

export default meta;
type Story = StoryObj<typeof MermaidDiagram>;

const SIMPLE_FLOW = `flowchart LR
  A[Token] --> B[Component]
  B --> C[Page]`;

const ARCHITECTURE_FLOW = `flowchart TD
  subgraph DS[Design System]
    T[tokens.css] --> P[DS Primitives]
  end
  subgraph Web[apps/web]
    P --> A[Web Adapters]
    A --> C[App Composites]
  end
  C --> Page[Pages]`;

export const Default: Story = {
  args: {
    code: SIMPLE_FLOW,
    caption: 'Sugartown token-to-page data flow',
    _key: 'md-default',
  },
};

/** Subgraphs, two groups drawn top to bottom. */
export const Subgraphs: Story = {
  args: {
    code: ARCHITECTURE_FLOW,
    caption: 'Design system layer architecture',
    _key: 'md-arch',
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Subgraphs })
