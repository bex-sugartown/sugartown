// Type tests for IconButton's forbidden combinations (#432 contract). `tsc` compiles this file;
// each `@ts-expect-error` line fails the build if the combination ever becomes legal.
import type {} from 'react';
import { IconButton } from './IconButton';

export const typeTests = (
  <>
    <IconButton aria-label="Close">x</IconButton>
    {/* @ts-expect-error an icon-only control needs an accessible name */}
    <IconButton>x</IconButton>
  </>
);
