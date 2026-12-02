/**
 * ## Callout
 *
 * Row-format structural callout. Two-column grid: solid label column +
 * body column. 2px accent top border, 1px box border. No radius.
 *
 * `number` prop adds a folio §NN above the label text.
 * Four colorways: info (pink, default), tip, warn, danger.
 *
 * SUG-99. Colorways consolidated to Controls-only per SUG-192
 * (`default` removed — it was CSS-identical to `info`).
 *
 * Package copy is canonical (SUG-224 Phase 0 decision A, 2026-07-23) — API
 * confirmed identical to apps/web/src/design-system/components/callout/Callout.jsx.
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Callout } from './Callout';

const meta: Meta<typeof Callout> = {
  title: 'Components/Callout',
  component: Callout,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['info', 'tip', 'warn', 'danger', 'banner', 'summary'],
      description: 'Colorway — info: pink (default). tip: violet. warn: orange. danger: maroon. banner: full-width strip, no label column. summary: the TL;DR block, one column, left rule, no boxes.',
    },
    title:   { control: 'text', description: 'Bold label shown in the label column (or inline for banner)', defaultValue: 'The Challenge' },
    number:  { control: 'text', description: 'Folio number shown above the title (e.g. § 01)', defaultValue: '§ 01' },
    content: { control: 'text', description: 'Body text — renders as a paragraph. Use children for rich content.' },
    role:    { control: 'text', description: 'ARIA role override. Defaults: status (banner), note (others).' },
    ariaLabel: { control: 'text', description: 'Accessible name, e.g. with role="region".' },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    title: 'The Challenge',
    number: '§ 01',
    content: 'Info callout — the default colorway. Pink top rule and folio number.',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '680px' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Callout>;

export const Default: Story = {};

/** Banner — full-width strip, no label column. With and without title. */
export const Banner: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Callout variant="banner" title="Note">
        <p>This section covers experimental APIs that may change before general availability.</p>
      </Callout>
      <Callout variant="banner">
        <p>Draft content — not published. Visible in preview mode only.</p>
      </Callout>
      <Callout variant="banner" title="Cookies" role="region" ariaLabel="Cookie consent">
        <p>Labelled region instead of a live status (SUG-202 consent bar).</p>
      </Callout>
    </div>
  ),
};

/** Multi-line — body text that wraps to two or three lines. Label and text stay centred on the row. */
export const MultiLine: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Callout variant="info" number="§ 01" title="Note">
        <p>
          This section covers experimental APIs that may change before general availability.
          Pin an exact version if you depend on them, and read the changelog before upgrading.
        </p>
      </Callout>
      <Callout variant="warn" number="§ 02" title="Warning">
        <p>
          Publishing is a separate step from saving. A draft stays invisible to readers until a
          person clicks Publish in Studio, even after the copy has been approved. Check the
          document status before telling anyone a page is live.
        </p>
      </Callout>
    </div>
  ),
};

/** Banner, multi-line — wrapped body text beside an inline label. Both stay vertically centred. */
export const BannerMultiLine: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Callout variant="banner" title="Note">
        <p>
          This section covers experimental APIs that may change before general availability.
          Pin an exact version if you depend on them, and read the changelog before upgrading.
        </p>
      </Callout>
      <Callout variant="banner">
        <p>
          Draft content, not published. Visible in preview mode only. Readers see the last
          published version until someone clicks Publish in Studio.
        </p>
      </Callout>
      <Callout variant="banner" title="Cookies" role="region" ariaLabel="Cookie consent">
        <p>
          Sugartown uses Google Analytics to see which pages get read. Nothing is tracked unless
          you accept. Your choice is stored in this browser and you can change it any time from
          the footer.
        </p>
      </Callout>
    </div>
  ),
};

/** Summary — the TL;DR block (ST-292). Short and long text, and below a danger notice as on a legacy node. */
export const Summary: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      <Callout variant="summary" title="TL;DR" role="region" ariaLabel="TL;DR">
        <p>Core Web Vitals are not a frontend problem, a CMS problem, or a performance team problem. They are an ecosystem outcome.</p>
      </Callout>
      <Callout variant="summary" title="TL;DR" role="region" ariaLabel="TL;DR">
        <p>
          The agent was given a simple task: make the MetadataCard’s dark mode look like its sibling, the standard
          Ledger card. It failed three times in a row, because it trusted that a CSS variable called “card background”
          would produce a background that looked like a card. Bex opened DevTools each time and read the actual colour
          value back. The correct fix was available from the start. The agent now checks.
        </p>
      </Callout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
        <Callout variant="danger" title="Nomenclature">
          <p>This node predates the current stack.</p>
        </Callout>
        <Callout variant="summary" title="TL;DR" role="region" ariaLabel="TL;DR">
          <p>A notice callout renders first; the TL;DR follows it.</p>
        </Callout>
      </div>
    </div>
  ),
};

/** Snapshot — all colorways for Chromatic VRT. */
export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '0' }}>
      <Callout variant="info" number="§ 01" title="Note">
        <p>Info — pink top rule and folio number. Also the component default.</p>
      </Callout>
      <Callout variant="tip" number="§ 02" title="Tip">
        <p>Tip — violet top rule and folio number.</p>
      </Callout>
      <Callout variant="warn" number="§ 03" title="Warning">
        <p>Warn — orange top rule and folio number.</p>
      </Callout>
      <Callout variant="danger" number="§ 04" title="Danger">
        <p>Danger — maroon top rule and folio number.</p>
      </Callout>
      <Callout variant="banner" title="Note">
        <p>Banner — single-row strip, full-width, no label column.</p>
      </Callout>
      <Callout variant="summary" title="TL;DR" role="region" ariaLabel="TL;DR">
        <p>Summary — the TL;DR block: one column, left rule, no boxes.</p>
      </Callout>
    </div>
  ),
};
