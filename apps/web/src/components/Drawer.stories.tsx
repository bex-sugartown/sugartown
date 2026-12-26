/**
 * Drawer — generic slide-out panel shell (SUG-153).
 *
 * Primitive API: label, open, onClose, children.
 * Content is the caller's responsibility. The stories show the panel's two states and how it holds
 * its children; the site menu that fills it on a phone has its own entry, Patterns/DrawerNav (#440).
 */

import React, { useEffect, useState } from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import Drawer from './Drawer';
import { Button } from '../design-system';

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

// ─── Closed ──────────────────────────────────────────────────────────────────

function ClosedDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      {!isOpen && <Button variant="secondary" onClick={() => setIsOpen(true)}>Open panel</Button>}
      <Drawer label="Drawer" open={isOpen} onClose={() => setIsOpen(false)}>
        <p style={{ padding: '16px' }}>Panel content</p>
      </Drawer>
    </>
  );
}

/** Closed, the panel off screen and hidden, beside a button that opens it. */
// #50 Phase 1: the trigger opens the dialog and moves focus into it; Escape closes it and hands focus back.
export const Closed: Story = {
  decorators: [withFrame()],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Open panel' });
    await userEvent.click(trigger);

    const dialog = canvas.getByRole('dialog', { name: 'Drawer' });
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Close' })).toHaveFocus());

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Open panel' })).toBeVisible());
    // #507: once closed, the panel is hidden. #371: and the frame has not scrolled to show it.
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await expect(dialog.getBoundingClientRect().left).toBeGreaterThanOrEqual(dialog.offsetParent?.getBoundingClientRect().right ?? 0);
  },
  render: () => <ClosedDrawer />,
};

// ─── Scrolling body ──────────────────────────────────────────────────────────

const LINES = Array.from({ length: 24 }, (_, i) => `Line ${i + 1}`);

/** Open, `children` longer than the panel: the body scrolls and a footer stays at the bottom. */
export const ScrollingBody: Story = {
  name: 'Open, scrolling body and footer',
  decorators: [withFrame()],
  args: {
    label: 'Drawer',
    open: true,
    children: (
      <>
        {/* Focusable, so a keyboard can scroll a body that holds no links. */}
        <div role="group" aria-label="Panel content" tabIndex={0} style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '16px' }}>
          {LINES.map((line) => <p key={line}>{line}</p>)}
        </div>
        <div style={{ borderTop: '1px solid var(--st-color-border-subtle)', padding: '12px 16px', display: 'flex', gap: '8px' }}>
          <Button variant="tertiary">Clear</Button>
          <Button variant="primary">Done</Button>
        </div>
      </>
    ),
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = {
  ...snapshotStory(meta, { Default, Closed, ScrollingBody }),
  decorators: [(Story: React.ComponentType) => <PageFromTop><Story /></PageFromTop>],
};

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Drawer" contract={drawerContract} />,
};
