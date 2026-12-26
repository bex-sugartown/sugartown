// Type tests for Chip's forbidden combinations (#432 contract, #361). `tsc` compiles this file;
// each `@ts-expect-error` line fails the build if the combination ever becomes legal.
import type {} from 'react';
import { Chip } from './Chip';

export const typeTests = (
  <>
    <Chip variant="tag" label="ok" href="/x" />
    <Chip variant="badge" label="ok" color="pink" />
    {/* @ts-expect-error a chip says what it is: variant is required (#511) */}
    <Chip label="x" />
    {/* @ts-expect-error a badge is static: no href */}
    <Chip variant="badge" label="x" href="/x" />
    {/* @ts-expect-error a badge is static: no onClick */}
    <Chip variant="badge" label="x" onClick={() => {}} />
    {/* @ts-expect-error a badge is not a radio */}
    <Chip variant="badge" label="x" role="radio" />
    {/* @ts-expect-error a badge takes no aria-current */}
    <Chip variant="badge" label="x" aria-current="page" />
    {/* @ts-expect-error a badge opens nothing: no aria-controls (#510) */}
    <Chip variant="badge" label="x" aria-controls="x" />
  </>
);
