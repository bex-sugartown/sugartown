import { ContractView } from './ContractView';
import {
  DocSection,
  NotItem,
  docStyles as s,
  AiGeneratedFooter,
} from './docs';

export function ChipGuidelinesPage({ contract }: { contract: string }) {
  return (
    <div style={s.page}>

      <h1 style={{ fontFamily: 'var(--st-font-family-narrative)', fontSize: '2.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>
        Chip / Tag
      </h1>
      <p style={s.prose}>Read from <code style={s.code}>Chip.contract.md</code>, the one source for what a Chip is and is not. Edit the contract, not this page.</p>

      <ContractView contract={contract} />

      <DocSection n="10" title="Deprecation notes" priority="must">
        <ul style={s.list}>
          <NotItem><strong><code style={s.code}>variant=&quot;filter&quot;</code></strong> is removed (ST-424). A selectable chip is a Tag: <code style={s.code}>variant=&quot;tag&quot;</code> with <code style={s.code}>onClick</code>.</NotItem>
          <NotItem><strong><code style={s.code}>status</code></strong> and <strong><code style={s.code}>dotColor</code></strong> are removed (ST-424). Use <code style={s.code}>color</code>, with <code style={s.code}>dotStyle=&quot;outline&quot;</code> for a hollow dot.</NotItem>
          <NotItem><strong><code style={s.code}>colorHex</code></strong> and a tinted chip surface are removed (#415).</NotItem>
        </ul>
      </DocSection>

      <AiGeneratedFooter />

    </div>
  );
}
