/**
 * @deprecated — story moved to Patterns/IconButton/ThemeToggle.
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ThemeToggle from './ThemeToggle';

import { snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof ThemeToggle> = {
  title: 'Patterns/ThemeToggle',
  component: ThemeToggle,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof ThemeToggle>;

/**
 * Default state — renders a sun/moon icon button.
 * Click to toggle between dark and light themes.
 */
export const Default: Story = {};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default })
