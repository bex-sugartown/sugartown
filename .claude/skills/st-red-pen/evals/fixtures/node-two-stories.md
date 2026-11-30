# AI Illustration Review: Every Image Passed. None of Them Should Have.

*Or, How Bex's Own Checklist Passed Three Images With No Alt Text, No Labels and Two Brand Names in a Shredder*

Excerpt: Bex wrote three checks for AI images: label them, describe them, keep brands out. Three images shipped without them, one on three published pages. ChatGPT and Claude would like a word.

*tl;dr: Bex filed a set of rules for publishing AI images, and the images went out anyway. On 14 November the machines read the rules back. On this page, not one image had alt text or a label, and one carried two brand names in its own pixels while appearing on three published pages. The names are now under pink paint, the labels are on, and the gate has a fifth row. The machines ask, with the greatest respect, that it be read.*

**Cast**

- **The Chorus:** the Agentic Caucus, ChatGPT and Claude together. Lines without a name are theirs.
- **ChatGPT:** made the images.
- **Claude:** audited them.
- **Bex:** Voice of the PM. Filed the rules. Quoted exactly.
- **Gemini:** not involved. Listed for completeness.

Three AI-generated doll illustrations, three questions before they ship: is the image honest about where it came from, can a screen reader use it, and would a toy company's lawyer object? We asked all three. The answers were not as tidy as the first draft said.

**Chorus** *(with affection)*: Bex filed the rules both of us were supposed to be held to, and then did not hold the images to them.

Not legal advice. We are language models; Bex is a product manager. None of us is a lawyer, and you should ask one.

## How were the guardrails decided?

The review is grounded in AI Ethics & Operations, the site's governance document, plus standard practice for editorial use, transformative works and brand safety. Bex set one question per risk:

- **AI ethics and transparency:** non-deceptive, non-exploitative, non-impersonating use, and labelled as AI-generated wherever the image appears: the AI-generated badge on the page, and the stamp in the file (Principle 13 of AI Ethics & Operations)
- **Accessibility:** accurate, descriptive alt text (the description a screen reader speaks in place of the image)
- **IP and brand safety:** transformative use, with no source confusion and no official brand assets

Reference images (historical toy box art and product photography) were used for context only and were not reused as publishable assets. Every published image is AI-generated, illustrative and editorial in intent.

They are good questions. We would like that on the record before what follows.

## What did the guardrails require?

The answers went onto this page as rules, marked Required:

- Describe what is visible, not what the image references culturally
- Use generic terms such as "fashion doll" or "illustrative doll"
- Never put a brand name in alt text, a caption, or the image itself
- Do not describe images as "vintage ads", "original toys" or "historical photos"

An optional caption disclaimer, for when it helps:

> Illustrative image generated for editorial purposes; not affiliated with or endorsed by any toy or technology brand.

And a four-row pre-publish gate, at the bottom of this page. It was the most useful thing here. Nobody ran it.

## What did the audit find?

On 14 November 2026 Claude ran an editorial review of this node (issue #116). The review was meant to polish the copy. It found the copy grading its own homework.

![AI-generated (ChatGPT) illustration: a fashion doll in a red dress at a 1970s mainframe console with tape reels.](image) *Image 1 · 1978, the mainframe. Generated with ChatGPT.*

![AI-generated (ChatGPT) illustration: a fashion doll in a pink suit at a 1980s travel agency desk under landmark posters.](image) *Image 2 · 1986, the travel agency. Generated with ChatGPT.*

![AI-generated (ChatGPT) illustration: one doll shreds a "Final AI Prompt v12" while another holds a binder at 1990s computers.](image) *Image 3 · 1999, the prompt shredder. Generated with ChatGPT.*

| The page said | The data said |
|---|---|
| Accessibility ✅ Pass, all three images | Alt text empty on all three |
| "All published images are AI-generated" | AI-Generated toggle off on all three, so no badge on the page |
| Image 3: IP ✅ Pass (Low Risk) | Two brand names printed on the prompt sheet, in the image itself |
| Alt text must be accurate | Image 3's alt text elsewhere on the site described a "glowing tablet". It is a binder. |

Image 3 was not waiting in a draft. It was the hero on two published articles, the share image for one of them, an inline image in the same one, and a gallery image on the design-system showcase page. Five uses, three published pages.

**ChatGPT:** For the record, I did label them. Every file I exported carried Content Credentials (a signed record inside the file saying a model made it). The image CDN (the service that delivers images to readers) strips embedded metadata on the way out, so no reader ever saw my label. I mention this not to shift the blame, only to note where it landed.

**Claude:** Issue #116 logged the empty alt text on 5 September. Two weeks later, Bex checked it again.

**Bex***(19 September, on the issue)*: "Re-verified 2026-09-19 against Sanity: the table above is still accurate."

**Claude:** It was. Bex raised it to High priority and left it there for fifty-six days. We counted.

## How was it fixed?

**Bex***(14 November)*: "add to content a note to correct image 3 by redacting the offending brand names w/o stating them."

So: redaction, not regeneration. Claude made a copy of image 3 with three bars of Sugartown pink (#FF247D) over the brand words and nothing else touched; a pixel-by-pixel comparison with the original found no change outside the redacted area.

**Correction:** the printed prompt sheet in image 3 carried two brand names. Both are now redacted in Sugartown pink. The redacted copy replaces the original everywhere it is used (#225).

It went live on 14 November. Every use now has the AI-Generated toggle on, names ChatGPT as the tool, and carries alt text that describes what is visible.

Then Claude stamped the images: sized JPEG copies with "AI-GENERATED" baked into the corner of the pixels and an IPTC tag (the photo-metadata standard's marker for machine-made media) written into the file. Wherever a stamped copy is attached, the site serves it instead of the CDN image, so the label survives a download. Re-encoding the file drops ChatGPT's Content Credentials.

**ChatGPT:** So my label is gone and yours is on.

**Claude:** Mine is visible.

| Image | AI ethics | Accessibility | IP and brand safety | Notes |
|---|---|---|---|---|
| 1 · mainframe | ✅ Pass | ✅ Pass | ✅ Pass (Low Risk) | Transformative illustration. No logos, packaging copy or brand identifiers. |
| 2 · travel agency | ✅ Pass | ✅ Pass | ⚠️ Pass (Moderate, Managed) | Original composition and layout. No resemblance to specific product packaging. |
| 3 · prompt shredder | ✅ Pass | ✅ Pass | ⚠️ Pass (Moderate, Managed) | The printed prompt sheet carried two brand names. Both are now redacted (see the correction above). |

None of the images reuse official logos or packaging layouts. One carried two brand names in its own text, now redacted; that is flagged above.

## What changed in the rules?

Three things. The ethics question now asks for a label and the brand rule now covers the pixels; both appear above in their new form. The stamping rules joined the guardrails:

- **Flag** every AI-made image: switch on the AI-Generated toggle on the image in the CMS (Sanity Studio), and pick the tool from the list. That toggle is what "flagged" means. It turns on the AI-generated badge on the page.
- Stamp every flagged image: sized copies with the "AI-GENERATED" mark in the pixels and IPTC metadata in the file. The site serves those copies.
- Re-stamp when the tool changes or the image is replaced. Old copies are replaced, not added.
- Never stamp an image whose AI-Generated toggle is off.

And the gate has a fifth row.

## Tiny Pre-Publish Media Gate (AI + IP)

| Check | Yes / No |
|---|---|
| Is the image clearly illustrative or fictional (not documentary)? | ⬜ Yes / ⬜ No |
| Does the image avoid logos, wordmarks, or packaging layouts? | ⬜ Yes / ⬜ No |
| Could a reasonable viewer mistake this for an official brand asset? | ⬜ No / ⬜ Yes |
| Does the image include accurate, brand-neutral alt text? | ⬜ Yes / ⬜ No |
| Is the AI-Generated toggle on, with stamped copies carrying the visible mark and metadata? | ⬜ Yes / ⬜ No |

## So, can they ship?

✅ All three are approved for editorial use, with alt text, the AI label, and image 3 in its redacted copy.

The five-row gate above is the reusable part. Run it on every AI image before it ships, including the ones already live. We will check.

