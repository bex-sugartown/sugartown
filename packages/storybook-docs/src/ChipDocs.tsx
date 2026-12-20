import {
  DocSection,
  OverviewItem, NotItem,
  docStyles as s,
  AiGeneratedFooter,
} from './docs';

export function ChipGuidelinesPage() {
  return (
    <div style={s.page}>

      <h1 style={{ fontFamily: 'var(--st-font-family-narrative)', fontSize: '2.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>
        Chip / Tag
      </h1>
      <p style={s.prose}>Which Chip variant to use and when: status badge, display tag, link tag, filter chip, or menu chip.</p>

      <DocSection n="01" title="Overview" priority="must">
        <p style={s.prose}>
          One <code style={s.code}>Chip</code>, four jobs. The job picks the <code style={s.code}>variant</code>, the element and how the chip rests. A reader can tell a static chip from an interactive one before touching it.
        </p>

        <h3 style={s.h3}>Status badge: <code style={s.code}>variant=&quot;badge&quot;</code></h3>
        <p style={s.prose}>Static, a <code style={s.code}>&lt;span&gt;</code>. Uppercase bold, with a status dot. <code style={s.code}>href</code> and <code style={s.code}>onClick</code> are a type error: a badge is never a control.</p>

        <h3 style={s.h3}>Display tag: <code style={s.code}>variant=&quot;tag&quot;</code>, no <code style={s.code}>href</code></h3>
        <p style={s.prose}>Static, a <code style={s.code}>&lt;span&gt;</code>. Neutral mono with a hairline border. Use for labels, abbreviations and data values (reading time, file size).</p>

        <h3 style={s.h3}>Link tag: <code style={s.code}>variant=&quot;tag&quot;</code> + <code style={s.code}>href</code></h3>
        <p style={s.prose}>An <code style={s.code}>&lt;a&gt;</code>. Rests on a text-colour border, so it differs from a display tag with hover off and on touch.</p>

        <h3 style={s.h3}>Filter chip: <code style={s.code}>variant=&quot;filter&quot;</code> + <code style={s.code}>onClick</code></h3>
        <ul style={s.list}>
          <OverviewItem>A <code style={s.code}>&lt;button&gt;</code> with <code style={s.code}>aria-pressed</code>. Uppercase mono, optional dot (<code style={s.code}>dotColor</code>), the same resting border as a link tag.</OverviewItem>
          <OverviewItem>Selected: <code style={s.code}>isActive</code> gives a solid reversed chip. Every filter row needs both states.</OverviewItem>
        </ul>

        <h3 style={s.h3}>Menu chip: no variant, <code style={s.code}>onClick</code> + <code style={s.code}>aria-expanded</code></h3>
        <p style={s.prose}>Opens a drawer or menu. Same resting border.</p>

        <p style={s.prose}>
          Hover, pressed, selected and focus are the ST-251 interaction contract. <code style={s.code}>color</code> sets a badge&apos;s dot from a named preset (<code style={s.code}>&quot;pink&quot;</code> <code style={s.code}>&quot;violet&quot;</code> <code style={s.code}>&quot;seafoam&quot;</code> <code style={s.code}>&quot;lime&quot;</code> <code style={s.code}>&quot;amber&quot;</code> <code style={s.code}>&quot;grey&quot;</code>); every other chip is neutral.
        </p>

        <h3 style={s.h3}>Sources</h3>
        <ul style={s.list}>
          <OverviewItem>Vitaly Friedman, <a style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }} href="https://www.linkedin.com/pulse/badges-vs-pills-chips-tags-vitaly-friedman-uo8ie/">Badges vs. Pills vs. Chips vs. Tags</a>, LinkedIn, 2025-04-01. Pink Moon follows this where the sources differ.</OverviewItem>
          <OverviewItem>Alex Chung, <a style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }} href="https://medium.com/@alexisyehachung/ux-drill-01-d69a1069945e">UX Drill 01: Tags, Badges, and Chips</a>, Medium, 2024-05-15.</OverviewItem>
        </ul>

        <div style={{ background: 'color-mix(in srgb, var(--st-color-accent) 8%, var(--st-color-canvas))', border: '1px solid color-mix(in srgb, var(--st-color-accent) 25%, var(--st-color-canvas))', borderRadius: 2, padding: '0.75rem 1rem', marginTop: '1rem' }}>
          <p style={{ ...s.prose, marginBottom: '0.375rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Deprecation notes</p>
          <ul style={{ ...s.list, marginBottom: 0 }}>
            <NotItem><strong><code style={s.code}>variant=&quot;status&quot;</code></strong> is removed (ST-361). Use <code style={s.code}>&quot;badge&quot;</code>.</NotItem>
            <NotItem><strong><code style={s.code}>status</code> prop values</strong> (<code style={s.code}>&quot;evergreen&quot;</code>, <code style={s.code}>&quot;draft&quot;</code>, <code style={s.code}>&quot;deprecated&quot;</code>, etc.) are deprecated. Use <code style={s.code}>color</code> (named preset) instead.</NotItem>
            <NotItem><strong><code style={s.code}>colorHex</code></strong> and <code style={s.code}>color</code> on tags, filter chips and menu chips are removed (#415). Only a badge takes <code style={s.code}>color</code>, for its dot.</NotItem>
          </ul>
        </div>
      </DocSection>

      <AiGeneratedFooter />

    </div>
  );
}
