/**
 * Pagination stories — page navigation with ellipsis logic.
 *
 * Pure presentational — no external dependencies.
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Pagination from './Pagination';

import { fn } from 'storybook/test';
import { noControl, snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof Pagination> = {
  title: 'Patterns/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  argTypes: {
    currentPage: { control: { type: 'number', min: 1 }, description: 'Current active page (1-indexed)' },
    totalPages: { control: { type: 'number', min: 1 }, description: 'Total page count. Returns null when ≤ 1' },
    onPageChange: noControl('Called with the page number to go to'),
  },
  args: { onPageChange: fn() },
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

/** Default, one page of five driven by the Controls: change `currentPage` and `totalPages`. */
export const Default: Story = {
  args: {
    currentPage: 3,
    totalPages: 5,
  },
};

/** Many pages: an ellipsis on both sides. */
export const ManyPages: Story = {
  name: 'Many Pages (20)',
  args: {
    currentPage: 10,
    totalPages: 20,
  },
};

/** First page: Prev is disabled. */
export const FirstPage: Story = {
  name: 'First Page',
  args: {
    currentPage: 1,
    totalPages: 12,
  },
};

/** Last page: Next is disabled. */
export const LastPage: Story = {
  name: 'Last Page',
  args: {
    currentPage: 12,
    totalPages: 12,
  },
};

/** Single page: nothing is drawn. */
export const SinglePage: Story = {
  name: 'Single Page (hidden)',
  args: {
    currentPage: 1,
    totalPages: 1,
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, ManyPages, FirstPage, LastPage, SinglePage })
