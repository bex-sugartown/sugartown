// Type tests for SectionLabel's forbidden combinations (#482). `tsc` compiles this file; each
// `@ts-expect-error` line fails the build if the combination ever becomes legal.
import type {} from 'react';
import { SectionLabel } from './SectionLabel';

export const typeTests = (
  <>
    <SectionLabel number="§ 01" name="Name" title="Title" kicker="Kicker" />
    <SectionLabel variant="folio" name="Name" />
    <SectionLabel variant="index" title="A" level="h3" />
    {/* @ts-expect-error an index letter has no number */}
    <SectionLabel variant="index" title="A" number="§ 01" />
    {/* @ts-expect-error an index letter has no name */}
    <SectionLabel variant="index" title="A" name="Name" />
    {/* @ts-expect-error an index letter has no kicker */}
    <SectionLabel variant="index" title="A" kicker="Kicker" />
    {/* @ts-expect-error an index letter needs its title */}
    <SectionLabel variant="index" />
  </>
);
