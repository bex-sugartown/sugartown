// Type tests for Card's forbidden combinations (#472 contract). `tsc` compiles this file;
// each `@ts-expect-error` line fails the build if the combination ever becomes legal.
import type {} from 'react';
import { Card } from './Card';

export const typeTests = (
  <>
    <Card title="Title" />
    <Card variant="listing" title="Title" />
    {/* @ts-expect-error content goes in a slot, not in a prop */}
    <Card title="Title" tags={['a']} />
    {/* @ts-expect-error content goes in a slot, not in a prop */}
    <Card title="Title" status="draft" />
    {/* @ts-expect-error content goes in a slot, not in a prop */}
    <Card title="Title" date="2026-12-25" />
    {/* @ts-expect-error content goes in a slot, not in a prop */}
    <Card title="Title" thumbnailUrl="/a.png" />
    {/* @ts-expect-error only `default` and `listing` exist */}
    <Card variant="metadata" title="Title" />
  </>
);
