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
      <p style={s.prose}>Which Chip variant to use and when: a Tag for anything selectable or a plain label, a Badge for a static status.</p>

      <DocSection n="01" title="Overview" priority="must">
        <p style={s.prose}>
          One <code style={s.code}>Chip</code>, two variants. A <strong>Tag</strong> is anything you can select, or a plain label. A <strong>Badge</strong> is always static. A reader can tell a static chip from an interactive one before touching it.
        </p>

        <h3 style={s.h3}>Tag: <code style={s.code}>variant=&quot;tag&quot;</code></h3>
        <ul style={s.list}>
          <OverviewItem>Static: no <code style={s.code}>href</code> or <code style={s.code}>onClick</code>. A <code style={s.code}>&lt;span&gt;</code> in neutral mono with a hairline border. Use for labels, abbreviations and data values.</OverviewItem>
          <OverviewItem>Selectable, link: <code style={s.code}>href</code> makes an <code style={s.code}>&lt;a&gt;</code>. It rests on a text-colour border, so it differs from a static tag with hover off and on touch.</OverviewItem>
          <OverviewItem>Selectable, button: <code style={s.code}>onClick</code> makes a <code style={s.code}>&lt;button&gt;</code> with <code style={s.code}>aria-pressed</code>. <code style={s.code}>isActive</code> gives a solid reversed chip; every row of toggles needs both states. A chip that opens a drawer sets <code style={s.code}>aria-expanded</code>, which replaces <code style={s.code}>aria-pressed</code>.</OverviewItem>
          <OverviewItem>Modifiers: a colour dot (<code style={s.code}>color</code>) where colour tells items apart, and an icon (<code style={s.code}>icon</code>, <code style={s.code}>iconPosition</code>).</OverviewItem>
        </ul>

        <h3 style={s.h3}>Badge: <code style={s.code}>variant=&quot;badge&quot;</code></h3>
        <p style={s.prose}>Static, a <code style={s.code}>&lt;span&gt;</code>. Uppercase bold, an outlined label with an optional colour dot. <code style={s.code}>href</code> and <code style={s.code}>onClick</code> are a type error: a badge is never a control. <code style={s.code}>tone=&quot;inverse&quot;</code> with <code style={s.code}>size=&quot;fluid&quot;</code> is the chip laid over an image.</p>

        <h3 style={s.h3}>Colour dot and dot style</h3>
        <p style={s.prose}>
          <code style={s.code}>color</code> takes a preset (<code style={s.code}>&quot;pink&quot;</code> <code style={s.code}>&quot;seafoam&quot;</code> <code style={s.code}>&quot;lime&quot;</code> <code style={s.code}>&quot;violet&quot;</code> <code style={s.code}>&quot;amber&quot;</code> <code style={s.code}>&quot;grey&quot;</code>) or any CSS colour, and a dot renders whenever it is set. <code style={s.code}>dotStyle</code> is <code style={s.code}>&quot;solid&quot;</code> (default) or <code style={s.code}>&quot;outline&quot;</code>, a hollow ring. Colour never carries meaning alone: the label does. Hover, pressed, selected and focus are the ST-251 interaction contract.
        </p>

        <h3 style={s.h3}>Sources</h3>
        <ul style={s.list}>
          <OverviewItem>Vitaly Friedman, <a style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }} href="https://www.linkedin.com/pulse/badges-vs-pills-chips-tags-vitaly-friedman-uo8ie/">Badges vs. Pills vs. Chips vs. Tags</a>, LinkedIn, 2025-04-01. Pink Moon follows this where the sources differ.</OverviewItem>
          <OverviewItem>Alex Chung, <a style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }} href="https://medium.com/@alexisyehachung/ux-drill-01-d69a1069945e">UX Drill 01: Tags, Badges, and Chips</a>, Medium, 2024-05-15.</OverviewItem>
        </ul>

        <div style={{ background: 'color-mix(in srgb, var(--st-color-accent) 8%, var(--st-color-canvas))', border: '1px solid color-mix(in srgb, var(--st-color-accent) 25%, var(--st-color-canvas))', borderRadius: 2, padding: '0.75rem 1rem', marginTop: '1rem' }}>
          <p style={{ ...s.prose, marginBottom: '0.375rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Deprecation notes</p>
          <ul style={{ ...s.list, marginBottom: 0 }}>
            <NotItem><strong><code style={s.code}>variant=&quot;filter&quot;</code></strong> is removed (ST-424). A selectable chip is a Tag: <code style={s.code}>variant=&quot;tag&quot;</code> with <code style={s.code}>onClick</code>.</NotItem>
            <NotItem><strong><code style={s.code}>status</code></strong> and <strong><code style={s.code}>dotColor</code></strong> are removed (ST-424). Use <code style={s.code}>color</code>, with <code style={s.code}>dotStyle=&quot;outline&quot;</code> for a hollow dot.</NotItem>
            <NotItem><strong><code style={s.code}>colorHex</code></strong> and a tinted chip surface are removed (#415).</NotItem>
          </ul>
        </div>
      </DocSection>

      <AiGeneratedFooter />

    </div>
  );
}
