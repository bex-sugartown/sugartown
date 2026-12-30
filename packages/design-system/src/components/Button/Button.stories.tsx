import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ArrowRight, Check, X, ExternalLink, Plus } from 'lucide-react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from './Button';
import buttonContract from './Button.contract.md?raw';
import { ContractPage, noControl } from '@sugartown/storybook-docs';

const ICON_SIZE = 14;

const ICON_MAP: Record<string, React.ReactNode> = {
  none:          undefined,
  ArrowRight:    <ArrowRight size={ICON_SIZE} aria-hidden />,
  Check:         <Check size={ICON_SIZE} aria-hidden />,
  X:             <X size={ICON_SIZE} aria-hidden />,
  ExternalLink:  <ExternalLink size={ICON_SIZE} aria-hidden />,
  Plus:          <Plus size={ICON_SIZE} aria-hidden />,
};

const ICON_OPTIONS = Object.keys(ICON_MAP);

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          'Three-variant button (Pink Moon · Athenaeum Tradition — SUG-174). ' +
          'Primary (pink fill), Secondary (lime fill), Tertiary (ghost: signal colour default, grey hover). ' +
          'Supports `iconBefore` and `iconAfter` for start/end icon slots, `size` (sm / md / lg), and `disabled`. ' +
          'Ghost tertiary: brand pink in light theme, lime in dark theme — via token cascade.',
      },
    },
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'tertiary'],
      description: 'Visual variant',
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Size modifier — sm / md (default) / lg',
    },
    disabled: { control: 'boolean', description: 'Disables interaction and dims the button' },
    children: { control: 'text', description: 'Button label text', table: { type: { summary: 'ReactNode' } } },
    iconBefore: {
      control: { type: 'select' },
      options: ICON_OPTIONS,
      mapping: ICON_MAP,
      description: 'Icon at the start (left) of the label',
    },
    iconAfter: {
      control: { type: 'select' },
      options: ICON_OPTIONS,
      mapping: ICON_MAP,
      description: 'Icon at the end (right) of the label',
    },
    href: noControl('Destination. When set, the button is a link that looks the same'),
    openInNewTab: noControl('Opens an internal `href` in a new tab'),
    type: noControl('The HTML button type: `button`, `submit` or `reset`'),
    onClick: noControl('Called on click, on a button and on a link. A link still navigates'),
    className: noControl('A layout class from the parent'),
    style: noControl('Inline layout styles from the parent, such as `flex: 1` in a row of buttons'),
    'aria-pressed': noControl('Marks the button as chosen or not, in a list where one is selected'),
    'aria-expanded': noControl('On a button that opens something: whether it is open'),
    'aria-controls': noControl('The id of what the button opens'),
    'aria-label': noControl('A fuller name than the visible text, for screen readers'),
  },
  args: { onClick: fn() },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Button>;

/** Default, one button driven by the Controls: change `variant`, `size`, `disabled` and the icons. */
export const Default: Story = {
  args: { children: 'Button', variant: 'primary', size: 'md', disabled: false, iconBefore: 'none', iconAfter: 'none' },
  parameters: { layout: 'centered' },
};

/** Primary: pink fill. */
// #50 Phase 1: mouse click, then keyboard activation (Enter and Space) each call onClick once.
export const Primary: Story = {
  args: { children: 'Primary Button', variant: 'primary', onClick: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Primary Button' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};

/** Secondary: lime fill. */
export const Secondary: Story = {
  args: { children: 'Secondary Button', variant: 'secondary' },
};

/** Tertiary: outline only, pink on light and lime on dark. */
export const Tertiary: Story = {
  args: { children: 'Tertiary Button', variant: 'tertiary' },
};

/** An always-dark surface (the image lightbox overlay) carries data-theme="dark-pink-moon", so the standard tertiary
 *  resolves its dark tokens, lime outline and lime text, even when the page is light. No tone prop is needed. */
export const TertiaryOnDarkSurface: Story = {
  name: 'Tertiary — inside a dark-theme surface',
  args: { children: 'Read: A linked post ↗', variant: 'tertiary' },
  decorators: [
    (Story) => (
      <div data-theme="dark-pink-moon" style={{ background: 'rgba(0, 0, 0, 0.9)', padding: '2rem', display: 'flex', justifyContent: 'center' }}>
        <Story />
      </div>
    ),
  ],
};

export const AsExternalLink: Story = {
  name: 'As link — external href',
  args: {
    children: 'Visit sugartown.io',
    variant: 'primary',
    href: 'https://sugartown.io',
    iconAfter: <ExternalLink size={ICON_SIZE} aria-hidden />,
  },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /Visit sugartown\.io/ });
    await expect(link).toHaveAttribute('href', 'https://sugartown.io');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  },
  parameters: {
    docs: {
      description: {
        story:
          'Renders `<a target="_blank" rel="noopener noreferrer">` for any href with a URL scheme ' +
          '(SUG-224 Phase 1b — decided to bring target/rel to the package Button rather than the ' +
          'seam default, since a Button that silently drops external-tab behaviour on consumption ' +
          'would be a functional regression for the web adapter Button being merged in).',
      },
    },
  },
};

export const AsInternalLink: Story = {
  name: 'As link — internal href, no LinkProvider',
  args: { children: 'Internal link', variant: 'secondary', href: '/articles' },
  parameters: {
    docs: {
      description: {
        story:
          'No `LinkProvider` is mounted in Storybook, so the DS Link seam (SUG-230) falls back to a ' +
          'plain `<a>` — its documented default. In apps/web (after Phase 2 mounts a `LinkProvider`), ' +
          'this same href renders via react-router `<Link>` for SPA navigation instead.',
      },
    },
  },
};

export const AsLinkOpenInNewTab: Story = {
  name: 'As link — internal href, openInNewTab',
  args: {
    children: 'Force new tab',
    variant: 'tertiary',
    href: '/articles',
    openInNewTab: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`openInNewTab` forces external-style rendering (target/rel) even for an internal href — ' +
          'matches the Sanity `openInNewTab` field on link/ctaButton objects.',
      },
    },
  },
};

// Chromatic VRT — all variant × state combinations in one snapshot
export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1rem' }}>
      <div>
        <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)', fontFamily: 'monospace' }}>Default</p>
        <Button>Button</Button>
      </div>
      <div>
        <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)', fontFamily: 'monospace' }}>Variants</p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="tertiary">Tertiary</Button>
        </div>
      </div>
      <div>
        <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)', fontFamily: 'monospace' }}>Disabled</p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="primary" disabled>Primary</Button>
          <Button variant="secondary" disabled>Secondary</Button>
          <Button variant="tertiary" disabled>Tertiary</Button>
        </div>
      </div>
      <div>
        <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)', fontFamily: 'monospace' }}>Sizes</p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="secondary" size="sm">Small</Button>
          <Button variant="secondary" size="md">Medium</Button>
          <Button variant="secondary" size="lg">Large</Button>
        </div>
      </div>
      <div>
        <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)', fontFamily: 'monospace' }}>Icons</p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="primary" iconBefore={<ArrowRight size={ICON_SIZE} aria-hidden />}>Start</Button>
          <Button variant="primary" iconAfter={<ArrowRight size={ICON_SIZE} aria-hidden />}>End</Button>
          <Button variant="primary" iconBefore={<Plus size={ICON_SIZE} aria-hidden />} iconAfter={<ArrowRight size={ICON_SIZE} aria-hidden />}>Both</Button>
          <Button variant="tertiary" iconBefore={<X size={ICON_SIZE} aria-hidden />}>Clear</Button>
          <Button variant="secondary" iconAfter={<ExternalLink size={ICON_SIZE} aria-hidden />}>Open</Button>
        </div>
      </div>
      <div>
        <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)', fontFamily: 'monospace' }}>As link (href)</p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="primary" href="https://sugartown.io" iconAfter={<ExternalLink size={ICON_SIZE} aria-hidden />}>External</Button>
          <Button variant="secondary" href="/articles">Internal (no provider → &lt;a&gt;)</Button>
          <Button variant="tertiary" href="/articles" openInNewTab>Internal, openInNewTab</Button>
        </div>
      </div>
      <div>
        <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)', fontFamily: 'monospace' }}>Tertiary, inside a dark-theme surface</p>
        <div data-theme="dark-pink-moon" style={{ background: 'rgba(0, 0, 0, 0.9)', padding: '2rem', display: 'flex', justifyContent: 'center' }}>
          <Button variant="tertiary" href="/articles">Read: A linked post ↗</Button>
        </div>
      </div>
    </div>
  ),
};

// ─── Contract ─────────────────────────────────────────────────────────────────

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Button" contract={buttonContract}></ContractPage>,
};
