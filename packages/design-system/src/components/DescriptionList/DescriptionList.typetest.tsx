// Type tests for DescriptionList's forbidden combinations (#477). `tsc` compiles this file;
// each `@ts-expect-error` line fails the build if the combination ever becomes legal.
import type {} from 'react';
import { DescriptionList } from './DescriptionList';

const items = [{ label: 'Author', value: 'Bex' }];

export const typeTests = (
  <>
    <DescriptionList items={items} columns={2} ruled />
    <DescriptionList items={items} layout="cells" />
    <DescriptionList items={[{ id: 'tools', label: <em>Tools</em>, value: 'Figma' }]} layout="rows" />
    {/* @ts-expect-error `ruled` belongs to the stacked layout */}
    <DescriptionList items={items} layout="cells" ruled />
    {/* @ts-expect-error `columns` belongs to the stacked layout */}
    <DescriptionList items={items} layout="rows" columns={2} />
    {/* @ts-expect-error a label that is not text needs an id */}
    <DescriptionList items={[{ label: <em>Tools</em>, value: 'Figma' }]} />
    {/* @ts-expect-error renamed to `ruled` */}
    <DescriptionList items={items} ledger />
  </>
);
