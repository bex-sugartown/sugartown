import React from 'react';
import { DocSection, OverviewItem, docStyles as s } from './docs';

/**
 * Renders a component contract (`<Name>.contract.md`, #432) as a Guidelines page, so the contract is the
 * one source for what the component is and is not. Handles the subset the contract format uses:
 * `## ` sections, `### ` headings, bullets, tables, paragraphs, `code` and [links](url).
 */

type Block =
  | { kind: 'h3'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'table'; rows: string[][] };

interface Section { title: string; blocks: Block[] }

export function parseContract(md: string): { intro: string; sections: Section[] } {
  const sections: Section[] = [];
  let cur: Section | null = null;
  let intro = '';
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^<!--.*-->$/.test(line.trim())) continue;
    const h2 = /^## (.+)$/.exec(line);
    if (h2) { cur = { title: h2[1], blocks: [] }; sections.push(cur); continue; }
    if (!cur) { if (line.trim() && !line.startsWith('# ') && !line.startsWith('Last verified')) intro = intro || line; continue; }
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
  return { intro, sections };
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

export function ContractView({ contract, only }: { contract: string; only?: string[] }) {
  const { sections } = parseContract(contract);
  const shown = sections.filter((sec) => !only || only.includes(sec.title));
  return (
    <>
      {shown.map((sec, i) => (
        <DocSection key={sec.title} n={String(i + 1).padStart(2, '0')} title={sec.title} priority="must">
          {sec.blocks.map((b, j) => <BlockView key={j} block={b} />)}
        </DocSection>
      ))}
    </>
  );
}
