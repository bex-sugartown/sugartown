// Type tests for Meter's forbidden combinations (#476). `tsc` compiles this file; each
// `@ts-expect-error` line fails the build if the combination ever becomes legal.
import type {} from 'react';
import { Meter } from './Meter';

const segments = [{ label: 'Primitive', value: 1, color: 'var(--st-color-accent)' }];

export const typeTests = (
  <>
    <Meter label="ok" value={1} min={0} max={10} showValue />
    <Meter label="ok" segments={segments} />
    {/* @ts-expect-error a segmented bar has no single value */}
    <Meter label="x" segments={segments} value={1} />
    {/* @ts-expect-error a segmented bar's range is the sum of its parts: no min */}
    <Meter label="x" segments={segments} min={0} />
    {/* @ts-expect-error a segmented bar's range is the sum of its parts: no max */}
    <Meter label="x" segments={segments} max={10} />
    {/* @ts-expect-error the legend shows the numbers: no showValue */}
    <Meter label="x" segments={segments} showValue />
    {/* @ts-expect-error one of value or segments is required */}
    <Meter label="x" />
  </>
);
