# Content Authoring Guide — Sanity Studio

Conventions for authoring content in Studio. These rules govern what editors write and how they apply PT styles — they are the editorial complement to `schema-conventions.md` (which governs how schemas are built).

---

## Portable Text style reference

The `standardPortableText` config (used on `article`, `node`, `caseStudy`, and `page` content fields) exposes these styles in the Studio toolbar:

| Studio label | PT value | Use for |
|---|---|---|
| Normal | `normal` | Body paragraphs |
| Heading 2 | `h2` | Top-level section headings |
| Heading 3 | `h3` | Sub-sections within an h2 section |
| Heading 4 | `h4` | Rare — deep nesting only |
| Blockquote | `blockquote` | Pull quotes. Not the TL;DR: it has its own field (see below) |

---

## TL;DR — the `tldr` field

**Write the TL;DR in the document's TL;DR field, never in Page Sections.** Articles, nodes, case studies and pages have it, under the Content tab next to Excerpt. The site shows it as a labelled block after the metadata card (or after a red or orange notice callout), and adds it to the page's structured data as `abstract` (ST-292, 2026-12-02).

**In Studio:**
1. Open the **TL;DR** field.
2. Write the summary as plain paragraphs. Do not type a label: the site adds "TL;DR".
3. Keep it to 400 characters or fewer. Studio warns above that; it never blocks.

**Rules:**
- No label in the text (`TL;DR`, `tl;dr:`, `Summary`).
- No italic across the whole text; the site sets it upright. Italic on a word or phrase is fine.
- Bold, italic, links, glossary terms and citations work as in body text.
- The TL;DR is not the Excerpt. Excerpt feeds cards, search snippets and the meta description; the TL;DR is only on the page.

**Wrong — do not do these:**

| What | Why it's wrong |
|---|---|
| A Text Section headed "TL;DR" | The old format (SUG-135). The field replaces it |
| An h2 "TL;DR" in the body, or "tl;dr:" typed at the start of a paragraph | The site supplies the label; this one would show twice and sit in "On this page" |
| A Callout titled "TL;DR" | Same: use the field |
| The TL;DR body in Blockquote style | A TL;DR is not a quotation |

---

## AI Disclosure — canonical strings

The `aiDisclosure` field renders below the byline on article and node detail pages. Use the string that matches the actual collaboration model. Do not leave it blank on AI-assisted content.

| Collaboration model | `aiDisclosure` string |
|---|---|
| Bex provided outline/strategy; Claude drafted; Bex edited and published | `Concept and strategy by Bex Head. Drafted with Claude (Anthropic). Edited and published by Bex Head.` |
| Claude drafted and narrated (node voice); Bex directed | `Narrated by Claude, directed by Bex Head.` |
| Claude assisted with research/structure only; Bex wrote | `Research and structural assistance by Claude (Anthropic). Written and edited by Bex Head.` |
| Bex wrote entirely; no AI involvement | *(leave blank)* |

**Rules:**
- The "outline-led, AI-drafted, human-edited" string (row 1) is the canonical form for articles where Bex provided the intellectual content and Claude produced the first draft. This is the most common article collaboration pattern.
- Never write "I" in the disclosure — it renders in third person on the page.
- No em dashes in disclosure strings.
- Match the model honestly. If Claude only checked grammar, that is not "drafted with Claude."

---

## General heading discipline

- Use the **Section Heading** field on `textSection` for top-level section labels.
- Use **Heading 2** inside PT body for major structural breaks within a section's content.
- Use **Heading 3** for subsections within an h2. Do not skip levels.
- Never use a heading just to make text pink or large — headings have semantic meaning and appear in the page TOC.
- The page title is always the document `title` field, not an h1 in the body. Do not author h1 text in the PT body.
