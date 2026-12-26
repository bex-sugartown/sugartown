import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Stack } from './Stack';

import { noControl, snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof Stack> = {
  title: 'Foundations/Layout/Stack',
  component: Stack,
  argTypes: {
    gap: { control: 'select', options: ['0', 'half', '1', '2', '3', '4', '5', '6', '7', '8'], description: 'Spacing between children, `--st-space-{n}`.' },
    direction: { control: 'inline-radio', options: ['vertical', 'horizontal'], description: 'Layout direction. The responsive object form is shown in the Responsive stories.' },
    align: { control: 'select', options: [undefined, 'start', 'center', 'end', 'stretch', 'baseline'] },
    justify: { control: 'select', options: [undefined, 'start', 'center', 'end', 'space-between', 'space-around'] },
    wrap: { control: 'boolean' },
    as: { control: 'select', options: ['div', 'section', 'ul', 'nav'], description: 'Element the stack renders as.' },
    children: noControl('The items to space.'),
    className: noControl('Extra class on the outermost element.'),
  },
};
export default meta;
type Story = StoryObj<typeof Stack>;

const Box = ({ children }: { children: React.ReactNode }) => (
  <div style={{ background: 'var(--st-color-pink-600)', color: '#fff', padding: '12px 20px', fontFamily: 'var(--st-font-family-mono)', fontSize: '12px', whiteSpace: 'nowrap' }}>
    {children}
  </div>
);

/**
 * Default, one stack driven by the Controls: try `gap`, `direction`, `align`, `justify` and `wrap`. The
 * stories below show the responsive forms.
 */
export const Default: Story = {
  args: {
    gap: '4',
    direction: 'vertical',
    children: [<Box key="1">Item 1</Box>, <Box key="2">Item 2</Box>, <Box key="3">Item 3</Box>],
  },
  parameters: { layout: 'centered' },
};

export const Vertical: Story = {
  render: () => (
    <Stack gap="4" direction="vertical">
      <Box>Item 1</Box>
      <Box>Item 2</Box>
      <Box>Item 3</Box>
    </Stack>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <Stack gap="4" direction="horizontal">
      <Box>Item 1</Box>
      <Box>Item 2</Box>
      <Box>Item 3</Box>
    </Stack>
  ),
};

export const Responsive: Story = {
  name: 'Responsive direction',
  render: () => (
    <Stack gap="4" direction={{ base: 'vertical', md: 'horizontal' }}>
      <Box>Vertical on mobile</Box>
      <Box>Horizontal from md+</Box>
      <Box>Item 3</Box>
    </Stack>
  ),
};

/**
 * Responsive direction with an `lg` breakpoint and no `md` (SUG-231).
 *
 * This shape previously stayed vertical at every width in the package copy:
 * `.responsive` was gated on `direction.md` alone, and `.responsive` is the
 * only carrier of the `min-width: 1024px` rule that reads
 * `--stack-direction-lg`. Setting the var without the class did nothing.
 *
 * Widen the viewport past 1024px — this should go horizontal.
 */
export const ResponsiveLgOnly: Story = {
  name: 'Responsive direction (lg only)',
  render: () => (
    <Stack gap="4" direction={{ base: 'vertical', lg: 'horizontal' }}>
      <Box>Vertical below lg</Box>
      <Box>Horizontal from lg+</Box>
      <Box>Item 3</Box>
    </Stack>
  ),
};

export const AllGaps: Story = {
  name: 'All gap sizes',
  render: () => (
    <Stack gap="6" direction="vertical">
      {(['0', '1', '2', '3', '4', '5', '6'] as const).map((g) => (
        <Stack key={g} gap={g} direction="horizontal">
          <Box>{`gap="${g}"`}</Box>
          <Box>B</Box>
          <Box>C</Box>
        </Stack>
      ))}
    </Stack>
  ),
};

export const CenteredRow: Story = {
  render: () => (
    <Stack gap="3" direction="horizontal" align="center" justify="center">
      <Box>Left</Box>
      <Box style={{ padding: '24px 20px' }}>Tall</Box>
      <Box>Right</Box>
    </Stack>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Vertical, Horizontal, Responsive, ResponsiveLgOnly, AllGaps, CenteredRow })
