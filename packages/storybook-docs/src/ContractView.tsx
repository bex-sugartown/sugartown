import React from 'react';
import { DocSection, OverviewItem, AiGeneratedFooter, docStyles as s } from './docs';

/**
 * Renders a component contract (`<Name>.contract.md`, #432) as doc sections, so the contract is the
 * one source for what the component is and is not. ContractPage wraps it for the Contract story. Handles the subset the contract format uses:
 * `## ` sections, `### ` headings, bullets, tables, paragraphs, `code` and [links](url).
 */

type Block =
  | { kind: 'h3'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'table'; rows: string[][] };

interface Section { title: string; blocks: Block[] }

export function parseContract(md: string): { sections: Section[] } {
  const sections: Section[] = [];
  let cur: Section | null = null;
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^<!--.*-->$/.test(line.trim())) continue;
    const h2 = /^## (.+)$/.exec(line);
    if (h2) { cur = { title: h2[1], blocks: [] }; sections.push(cur); continue; }
    if (!cur) continue;
    const h3 = /^### (.+)$/.exec(line);
    if (h3) { cur.blocks.push({ kind: 'h3', text: h3[1] }); continue; }
    if (line.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!/^\|[\s-|]+\|$/.test(lines[i])) rows.push(lines[i].split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim().replace(/\\\|/g, '|')));
        i++;
      }
      i--;
      cur.blocks.push({ kind: 'table', rows });
      continue;
    }
    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) { items.push(lines[i].slice(2)); i++; }
      i--;
      cur.blocks.push({ kind: 'ul', items });
      continue;
    }
    if (line.trim()) cur.blocks.push({ kind: 'p', text: line.trim() });
  }
  return { sections };
}

function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`')) return <code key={i} style={s.code}>{p.slice(1, -1)}</code>;
        const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
        if (m) return <a key={i} style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }} href={m[2]}>{m[1]}</a>;
        return <React.Fragment key={i}>{p}</React.Fragment>;
      })}
    </>
  );
}

const cell: React.CSSProperties = { border: '1px solid var(--st-table-cell-border)', padding: '6px 10px', textAlign: 'left', verticalAlign: 'top', fontSize: '0.8125rem' };

function BlockView({ block }: { block: Block }) {
  if (block.kind === 'h3') return <h3 style={s.h3}><Inline text={block.text} /></h3>;
  if (block.kind === 'p') return <p style={s.prose}><Inline text={block.text} /></p>;
  if (block.kind === 'ul') return <ul style={s.list}>{block.items.map((t, i) => <OverviewItem key={i}><Inline text={t} /></OverviewItem>)}</ul>;
  const [head, ...body] = block.rows;
  return (
    <div style={{ overflowX: 'auto', marginBottom: 16 }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr>{head.map((h, i) => <th key={i} style={{ ...cell, fontWeight: 600 }}><Inline text={h} /></th>)}</tr></thead>
        <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={cell}><Inline text={c} /></td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function ContractView({ contract }: { contract: string }) {
  const { sections } = parseContract(contract);
  return (
    <>
      {sections.map((sec, i) => (
        <DocSection key={sec.title} n={String(i + 1).padStart(2, '0')} title={sec.title} priority="must">
          {sec.blocks.map((b, j) => <BlockView key={j} block={b} />)}
        </DocSection>
      ))}
    </>
  );
}

/** The Contract story page: the contract rendered under a title, plus any extra sections the component keeps outside it. */
export function ContractPage({ title, contract, children }: { title: string; contract: string; children?: (nextSection: string) => React.ReactNode }) {
  const next = String(parseContract(contract).sections.length + 1).padStart(2, '0');
  return (
    <div style={s.page}>
      <h1 style={{ fontFamily: 'var(--st-font-family-narrative)', fontSize: '2.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>
        {title}
      </h1>
      <p style={s.prose}>Read from the component&apos;s <code style={s.code}>.contract.md</code> file, the one source for what it is and is not. Edit the contract, not this page.</p>
      <ContractView contract={contract} />
      {children?.(next)}
      <AiGeneratedFooter />
    </div>
  );
}
