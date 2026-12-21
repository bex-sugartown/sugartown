import { DocSection, NotItem, docStyles as s } from './docs';

/** Chip's removed props, kept outside the contract: the contract says what Chip is, this says what it no longer takes. */
export function ChipDeprecationNotes({ n }: { n: string }) {
  return (
    <DocSection n={n} title="Deprecation notes" priority="must">
      <ul style={s.list}>
        <NotItem><strong><code style={s.code}>variant=&quot;filter&quot;</code></strong> is removed (ST-424). A selectable chip is a Tag: <code style={s.code}>variant=&quot;tag&quot;</code> with <code style={s.code}>onClick</code>.</NotItem>
        <NotItem><strong><code style={s.code}>status</code></strong> and <strong><code style={s.code}>dotColor</code></strong> are removed (ST-424). Use <code style={s.code}>color</code>, with <code style={s.code}>dotStyle=&quot;outline&quot;</code> for a hollow dot.</NotItem>
        <NotItem><strong><code style={s.code}>colorHex</code></strong> and a tinted chip surface are removed (#415).</NotItem>
      </ul>
    </DocSection>
  );
}
