// Type tests for IndexCell's forbidden combinations (#510). `tsc` compiles this file;
// each `@ts-expect-error` line fails the build if the combination ever becomes legal.
import type {} from 'react';
import { IndexCell } from './IndexCell';

export const typeTests = (
  <>
    <IndexCell onClick={() => {}} aria-pressed>A</IndexCell>
    <IndexCell as="span" state="inactive" aria-hidden>A</IndexCell>
    {/* @ts-expect-error a span is not a control: no onClick */}
    <IndexCell as="span" onClick={() => {}}>A</IndexCell>
    {/* @ts-expect-error a span is not a control: no aria-pressed */}
    <IndexCell as="span" aria-pressed>A</IndexCell>
    {/* @ts-expect-error a span is not a control: no aria-current */}
    <IndexCell as="span" aria-current="page">A</IndexCell>
    {/* @ts-expect-error a button is never hidden from screen readers */}
    <IndexCell aria-hidden>A</IndexCell>
  </>
);
