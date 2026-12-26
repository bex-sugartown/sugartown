/**
 * Drawer — generic slide-out panel shell (SUG-153).
 *
 * Primitive API: label, open, onClose, children.
 * Content is the caller's responsibility — see use-case stories below.
 *
 * Use cases shipped:
 *   - Nav Drawer: Drawer + DrawerNav (rendered by Header on mobile)
 *   - Filter Drawer: Drawer + FilterBar + footer (SUG-173, archive pages on mobile)
 */

import React, { useEffect, useState } from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import Drawer from './Drawer';
import DrawerNav from './DrawerNav';
import ThemeToggle from './ThemeToggle';
import { Button, FilterBar } from '../design-system';
import {
  NAV_ITEMS,
  FOOTER_COLUMNS,
  SOCIAL_LINKS,
} from './__fixtures__/siteSettings';

import { ContractPage, snapshotStory } from '@sugartown/storybook-docs'
import drawerContract from './Drawer.contract.md?raw'
// ─── Shared decorator ─────────────────────────────────────────────────────────
// transform: translateZ(0) makes this div a containing block for position:fixed
// children so the overlay and panel stay within the story frame in Docs view.
// overflow is clip, not hidden: focus moves to the close button while the panel is still off to the
// right, and a hidden frame scrolls sideways to show it, which left a closed panel in view (#371).

const withFrame = (w = 375, h = 600) =>
  (Story: React.ComponentType) => (
    <MemoryRouter>
      <div
        style={{
          width: `${w}px`,
          height: `${h}px`,
          position: 'relative',
          overflow: 'clip',
          transform: 'translateZ(0)',
          background: 'var(--st-color-bg-surface, #fff)',
        }}
      >
        <Story />
      </div>
    </MemoryRouter>
  );

// Closing the panel turns the `open` control off, as a real caller does (#371). It sits on meta
// because Snapshot runs each story's own decorators outside Storybook, where useArgs cannot work.
const withOpenControl: Decorator = (Story, { args }) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks -- a Storybook hook, made for decorators
  const [, updateArgs] = useArgs();
  const onClose = () => {
    (args as { onClose?: () => void }).onClose?.();
    updateArgs({ open: false });
  };
  return <Story args={{ ...args, onClose }} />;
};

// Snapshot shows several open drawers at once. Each takes focus and locks the page, so it opened
// part-way down and could not scroll (#371). A parent's effect runs after its children's.
function PageFromTop({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.body.style.overflow = '';
    const frame = requestAnimationFrame(() => {
      (document.activeElement as HTMLElement | null)?.blur();
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return <>{children}</>;
}

// The examples render in the Docs page itself, not in frames of their own. A control's change does not
// reach a framed story, so `open` did nothing, and a framed open drawer took focus as it loaded, which
// opened the page part-way down (#530). In the page, an open drawer must not do what it does on the
// site: lock the page, take focus on load, or scroll to itself on load.
const blurActive = () => (document.activeElement as HTMLElement | null)?.blur();

function InDocsPage({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Runs after the panel's own request for focus, which was made first.
    const top = window.scrollY;
    const frame = requestAnimationFrame(() => {
      blurActive();
      window.scrollTo(0, top);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      <style>{'body { overflow: visible !important; }'}</style>
      {children}
    </>
  );
}

const withDocsPage: Decorator = (Story, { viewMode }) =>
  viewMode === 'docs' ? <InDocsPage><Story /></InDocsPage> : <Story />;

// Default keeps its own open state on the Docs page, because the page shows it twice and Storybook
// pins the second copy to its starting args.
type DrawerArgs = { open?: boolean; onClose?: () => void };

function DocsOpenState({ Story, args }: { Story: React.ComponentType<{ args: DrawerArgs }>; args: DrawerArgs }) {
  const [isOpen, setIsOpen] = useState(Boolean(args.open));
  const [lastArg, setLastArg] = useState(args.open);
  if (args.open !== lastArg) {
    setLastArg(args.open);
    setIsOpen(Boolean(args.open));
  }
  const close = () => {
    setIsOpen(false);
    args.onClose?.();
    // The panel hands focus back to the `open` control, and Storybook does not refresh a focused
    // control: it kept reading True.
    requestAnimationFrame(blurActive);
  };
  return <Story args={{ ...args, open: isOpen, onClose: close }} />;
}

const withDocsOpenState: Decorator = (Story, { args, viewMode }) =>
  viewMode === 'docs' ? <DocsOpenState Story={Story as React.ComponentType<{ args: DrawerArgs }>} args={args as DrawerArgs} /> : <Story />;

// ─── Meta ─────────────────────────────────────────────────────────────────────

const meta: Meta<typeof Drawer> = {
  title: 'Components/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  argTypes: {
    label:   { control: 'text',    description: 'Visible heading + aria-label for the panel' },
    open:    { control: 'boolean', description: 'Controls open/closed state' },
    onClose: { control: false, description: 'Called on overlay click, close button, or Escape' },
    children: { table: { disable: true }, description: "Panel body content — caller's responsibility" },
  },
  args: { onClose: fn() },
  decorators: [withDocsPage, withOpenControl],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Drawer>;

/** Default, one open drawer driven by the Controls: try label and open. Closing it turns `open` off. */
export const Default: Story = {
  decorators: [withFrame(), withDocsOpenState],
  args: { label: 'Drawer', open: true, children: <p style={{ padding: '16px' }}>Panel content</p> },
};

// ─── Nav Drawer (navigation use case) ────────────────────────────────────────

function NavDrawerStory({ open }: { open: boolean }) {
  const [isOpen, setIsOpen] = useState(open);
  return (
    <>
      {!isOpen && (
        <button type="button" onClick={() => setIsOpen(true)} style={{ padding: '8px 16px' }}>
          Open menu
        </button>
      )}
      <Drawer label="Menu" open={isOpen} onClose={() => setIsOpen(false)}>
        <DrawerNav
          items={NAV_ITEMS}
          cta={<Button variant="primary" href="/contact">Get in Touch</Button>}
          themeToggle={<ThemeToggle />}
          footerColumns={FOOTER_COLUMNS}
          socialLinks={SOCIAL_LINKS}
          copyrightText="All rights reserved."
          siteTitle="Sugartown Digital"
          onClose={() => setIsOpen(false)}
        />
      </Drawer>
    </>
  );
}

/** Nav Drawer — open. Drawer shell + DrawerNav content (rendered by Header on mobile). */
export const NavDrawerOpen: Story = {
  name: 'Nav Drawer — open',
  decorators: [withFrame()],
  render: () => <NavDrawerStory open={true} />,
};

/** Nav Drawer — closed. Overlay and panel hidden; only the trigger button is visible. */
// #50 Phase 1: the trigger opens the dialog and moves focus into it; Escape closes it and hands focus back.
export const NavDrawerClosed: Story = {
  name: 'Nav Drawer — closed',
  decorators: [withFrame()],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Open menu' });
    await userEvent.click(trigger);

    const dialog = canvas.getByRole('dialog', { name: 'Menu' });
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Close' })).toHaveFocus());

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Open menu' })).toBeVisible());
    // #507: once closed, the panel is hidden. #371: and the frame has not scrolled to show it.
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await expect(dialog.getBoundingClientRect().left).toBeGreaterThanOrEqual(dialog.offsetParent?.getBoundingClientRect().right ?? 0);
  },
  render: () => <NavDrawerStory open={false} />,
};

// ─── Filter Drawer (archive mobile use case, SUG-173) ────────────────────────

const FILTER_MODEL = {
  facets: [
    {
      id: 'projects',
      label: 'Project',
      options: [
        { id: 'proj-1', label: 'Brand Strategy', slug: 'brand-strategy', count: 12, colorHex: '#7C3AED' },
        { id: 'proj-2', label: 'Web Platform',   slug: 'web-platform',   count: 8,  colorHex: '#0891B2' },
        { id: 'proj-3', label: 'Design System',  slug: 'design-system',  count: 21, colorHex: '#D97706' },
      ],
    },
    {
      id: 'categories',
      label: 'Category',
      options: [
        { id: 'cat-1', label: 'Engineering', slug: 'engineering', count: 15 },
        { id: 'cat-2', label: 'Strategy',    slug: 'strategy',    count: 7  },
        { id: 'cat-3', label: 'Research',    slug: 'research',    count: 4  },
      ],
    },
    {
      id: 'tags',
      label: 'Tag',
      options: [
        { id: 'tag-1', label: 'accessibility', slug: 'accessibility', count: 9  },
        { id: 'tag-2', label: 'performance',   slug: 'performance',   count: 5  },
        { id: 'tag-3', label: 'typography',    slug: 'typography',    count: 11 },
      ],
    },
  ],
};

function FilterDrawerStory() {
  const [open, setOpen] = useState(true);
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({
    projects: ['design-system'],
  });
  const handleChange = (facetId: string, value: string, checked: boolean) => {
    setActiveFilters((prev) => {
      const current = prev[facetId] ?? [];
      return { ...prev, [facetId]: checked ? [...current, value] : current.filter((v) => v !== value) };
    });
  };
  return (
    <>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} style={{ padding: '8px 16px' }}>
          Open filters
        </button>
      )}
      <Drawer label="Filter articles" open={open} onClose={() => setOpen(false)}>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <FilterBar
            filterModel={FILTER_MODEL}
            activeFilters={activeFilters}
            onFilterChange={handleChange}
            onClearAll={() => setActiveFilters({})}
          />
        </div>
        <div style={{ borderTop: '1px solid var(--st-color-border-subtle)', padding: '12px 16px', display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={() => { setActiveFilters({}); setOpen(false); }}
            style={{ flex: 1, padding: '8px 12px', border: '1px solid #aaa', background: 'transparent', cursor: 'pointer', fontSize: '0.8125rem', color: 'var(--st-color-text-secondary)' }}
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            style={{ flex: 2, padding: '8px 12px', background: 'var(--st-color-pink-600)', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600 }}
          >
            Done
          </button>
        </div>
      </Drawer>
    </>
  );
}

/**
 * Filter Drawer — Drawer used as a mobile filter panel (SUG-173).
 * Drawer shell + FilterBar content + Clear All / Done footer.
 * Footer buttons will migrate to DS Button ghost/primary in SUG-174.
 */
export const FilterDrawer: Story = {
  name: 'Filter Drawer (mobile archive)',
  decorators: [withFrame()],
  render: () => <FilterDrawerStory />,
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = {
  ...snapshotStory(meta, { Default, NavDrawerOpen, NavDrawerClosed, FilterDrawer }),
  decorators: [(Story: React.ComponentType) => <PageFromTop><Story /></PageFromTop>],
};

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Drawer" contract={drawerContract} />,
};
