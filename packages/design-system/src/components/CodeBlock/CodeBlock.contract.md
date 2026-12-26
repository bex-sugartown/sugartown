# CodeBlock contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write CodeBlock`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

CodeBlock is the dark panel that shows source code or plain-text output with its line breaks and spacing kept.

## Use for

- A piece of code the reader may copy or study: `code` and `language`.
- A file or a part of one: add `filename`.
- A text diagram or a terminal's output: `language="text"`.

## Not for

- A word of code inside a sentence: use the `<code>` element, which the global styles draw.
- A diagram: use MermaidDiagram in the web app.
- A quotation: use Inset.

## Variants

| Form | Set by | Result |
|---|---|---|
| Plain | No `language` | No colours and no language label |
| Highlighted | `language` | Coloured by Prism, with the language named above the code |
| With a file name | `filename` | The name above the code |

Prism has rules loaded for JavaScript, TypeScript, JSX, TSX, CSS, SCSS, HTML, JSON, Bash, Python, Markdown, YAML and SQL, and for their short names such as `js`, `ts`, `py`, `sh`, `md` and `yml`. Any other `language` is named above the code and drawn without colours. Long lines wrap.

## States

None. A CodeBlock is not a control, and it has no copy button.

## Forbidden combinations

None.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `code` | `string` | yes |  | Source code to display |
| `language` | `string` | no |  | Prism.js language identifier (e.g. 'javascript', 'css') |
| `filename` | `string` | no |  | Optional filename label (displayed above the code) |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
4 render sites in 4 files, counted by `pnpm ds:usage CodeBlock`.
<!-- /generated:calls -->

## Sources


- Languages: the `prismjs/components` imports in `CodeBlock.tsx`.
- Global inline code style: ST-151. The unused `InlineCode` was removed in #511.
