# ST-119 cold re-rate, round 7

- **Date:** 2026-12-06
- **Round:** 7 (confirming re-rate before Sanity sync)
- **Level:** strict (every structure row strong, at most 1 adequate)
- **Piece:** "Seven Steps I Run Before Any Composable Platform Decision" (article, first-person PM)
- **Draft read:** `/Users/beckyalice/SUGARTOWN_DEV/sugartown/docs/drafts/ST-119-composable-platform-framework/ST-119-composable-platform-framework.html`
- **Prose word count:** 1,835 (hero 20 + body 1,702 + callout 113; tables excluded). Command: `python3 -I /private/tmp/claude-502/s/489973430099/scratchpad/wc2.py <draft>`
- **Independence:** no earlier red-pen report or rerate file was opened.

## 1. Accuracy

Story bank = `resume-factory/data/00 PROMPT + PROTOTYPE/Becky-Head_STORY-BANK_Master_2026.md` (cited as SB with line number).

| # | Claim | Location | Status | Source |
|---|---|---|---|---|
| 1 | Four CMS RFPs and RFIs over seven years | Intro | Verified | SB 334, 950 (Module 6: Backroads 2017 and StubHub RFIs, Sephora and ELC 2024 RFPs) |
| 2 | More evaluations than that | Intro | Verified | SB 334 (PIM, dynamic media, work-management evaluations named as additional) |
| 3 | PIM RFP ran Akeneo, Salsify, Pimcore and Riversand through one weighted scoring model with a five-year TCO line | Step 1 | Verified | SB 334, 356, 357 (no scores given, guardrail held) |
| 4 | "I represented product" | Step 1 | Verified | SB 356 (verb guardrail: "represented product in") |
| 5 | Riversand won | Step 1 | Verified | SB 334, 356 |
| 6 | POC 1: complete ecommerce site built from scratch (cart, design system, CMS, design, content) | Callout | Verified | SB 296 |
| 7 | POC 1 was the first of its kind in the org | Callout | Verified | SB 295 ("the single proof of concept for a composable system") |
| 8 | POC 2: headless CMS rollout on a homepage, 40-plus content types, structure for essentially the whole site | Callout | Verified | SB 456 (approved public form) |
| 9 | The site served roughly 300M sessions and $1B online GMV a year | Callout | Verified | SB 456 (figures describe the site, as the draft says), 950 |
| 10 | It was also called the MVP | Callout | Verified | SB 456 |
| 11 | Backroads: nine guest-journey stages, current and future state, personas built from it before the CMS RFI | Step 2 | Verified | SB 334, 950 |
| 12 | StubHub: 14 workshops, 29 stakeholder interviews, 100 requirements | Step 3 | Verified | SB 1142 to 1143 (confirmed 2026-12-06) |
| 13 | tomfordbeauty.com was the first composable launch, meant to prove the approach for our use cases | Step 4 | Verified | SB 295 |
| 14 | Three months, fixed by legal requirements, set for us | Step 4 | Verified | SB 295 (approved public form) |
| 15 | Against a nine to twelve month average for earlier rollouts | Step 4 | Verified | SB 295, 298 |
| 16 | It launched in under three | Step 4 | Verified | SB 297, 334 ("in 3 months"; "under three months") |
| 17 | The first content model was already under way and flat, one content type per page type | Step 4 | Verified | SB 455 |
| 18 | The condition: change a shared component in one place, every model inherits it | Step 4 | Verified | SB 455 |
| 19 | Button example, "one update, or 37?" | Step 4 | Verified | SB 455 (hypothetical; the draft frames it as a question) |
| 20 | Engineering couldn't show a flat model allowed reuse; an atomic model on references could | Step 4 | Verified | SB 455 (approved public form for this article) |
| 21 | Drew the ERD, got it approved, built the 40 content types in Contentful herself, trained the team | Step 4 | Verified | SB 455 |
| 22 | Landed early enough to ship with the launch, before the 500 pages migrated | Step 4 | Verified | SB 455 |
| 23 | Condition arrived halfway through the build | Step 4 | Verified | SB 457 |
| 24 | On the PIM, proving cost would be prohibitive made a lot of the decisions | Step 4 | Verified | SB 455 ("Related, same day", approved public form, word for word) |
| 25 | Token flattening at the beauty group after the Tom Ford launch; carved out as sprints; four to six sprints or it wouldn't scale | Step 4 | Verified | SB 268, 274, 276 ("made the case", no blame on engineering: held) |
| 26 | CMS comparison covered four platforms | Step 5 | Verified | `docs/shipped/ST-177-cms-platform-comparison-aem-contentful-sanity.md`; table columns are AEM (three modes), Contentful, Storyblok, Sanity |
| 27 | 132 claims | Step 5 | Verified | `docs/diagrams/redpen-cms-platform-comparison.md` line 7 ("132 rows"); `grep -c` gives 110 `measured` + 22 `convention` |
| 28 | Every vendor claim sourced to the vendor's own docs | Step 5 | Verified | Same file, line 8 ("read the vendor's own documentation, not search snippets") |
| 29 | All fetched on one date | Step 5 | Verified | Same file, line 8 (2026-11-29) |
| 30 | MACH = Microservices, API-first, cloud-native, headless | Step 6, citation 1 | Verified | machalliance.org MACH Maturity Assessment Whitepaper, fetched 2026-12-06: "Microservices-based, API-first, Cloud native SaaS, Headless" |
| 31 | Each layer is independently replaceable | Step 6, citation 2 | Verified | machalliance.org/mach-principles, fetched 2026-12-06: "You can swap a component without a migration project." |
| 32 | Citation text for [1] and [2] matches the pages | Citations | Verified | Same two fetches |
| 33 | aiDisclosure: six review rounds | Metadata | Verified | Per caller (correct as of this round) |

**Counts:** 33 Verified, 0 Wrong, 0 Handoff.

**Stances:** 33 stances, not checked.

**Handoff list:** none.

Precision note, no edit proposed: the 132 are rows in the claim table. 22 of them are drawing conventions or "our mapping" analogy rows, not vendor claims. The draft says "132 claims" and then "every *vendor* claim sourced", which is true as written.

## 2. Cold read

**Hero:** "Seven Steps I Run Before Any Composable Platform Decision" / "Decide what you need before a vendor demo decides for you."

**What a cold reader gets:** a practitioner's ordered method for choosing a platform in a composable stack. It matters because demos make the decision when nobody has set criteria. The takeaway is to fix the criteria first, then watch the demo. All three are present on the first screen.

- **One job per slot:** the title names the piece and the subtitle names the turn. They do not overlap. The excerpt repeats the subtitle at greater length, but it feeds cards and SEO, not the hero.
- **Undefined terms in the hero:** "composable" is the only one. It is native to the audience, and the intro sentence that follows links it to the glossary.
- **Notation before argument:** none. The summary table comes after the intro and works as a map, not a key.
- **Turn position:** "It never ends well." ends at word 57 of 1,835 (3%).

## 3. Scorecard

**Thesis:** the order of the evaluation protects the decision. Decide who it's for, what's broken, what success looks like and when you'd stop, then watch the demo. No accuracy finding touches it.

| Structure | Rating | Why |
|---|---|---|
| Cold open | strong | The hero slots do separate jobs, the tension lands at 3%, and the "Here's the framework..." sentence names the scope in the second paragraph. |
| Thesis clarity | strong | The intro, the subtitle and the closer make one claim, about order, and no Wrong claim undercuts it. |
| Beat completeness | strong | The arc runs setup (the demo trap), method (seven steps, five of them carrying a named receipt), then the closer. Steps 6 and 7 argue without a story, but both are decided content and neither needs one. |
| Momentum | strong | The turn is at 3%. Every step is numbered and promised by the table, and the cross-references (step 1 template, step 2 scenarios, step 4 measures) pull the reader forward. Step 4 is the heaviest section, but it is also the most story-rich. |
| Payoff | strong | "Then watch the demo" closes the opening's demo, and the outro names the weighting levers from steps 1, 2 and 6. It carries no status claims. |
| Skim integrity | strong | The summary table, the imperative step headings and standalone first sentences ("VoC is not a survey.", "Requirements workshops have a trap...") rebuild the thesis and the arc. |
| Length economy | adequate | 1,835 words is about 15% over the 1,600-word article peak. Step 4 holds 409 words (22%). The overage sits in decided content (step 4, the step 6 MACH paragraphs, step 7's deliverables), so no cut is proposed. |
| Theme discipline | strong | There is no metaphor. The framing device is seven numbered steps plus a table. Its rules (one row per step in the same order, each deliverable present in its step's text, later steps cite earlier ones by number) are all honoured, and the POC callout illustrates step 1's glossary point. |

**Voice spot-check (style, last):** no em dashes, no banned vocabulary, no filler transitions and no triple sentence-openers in the article copy. Guardrails held: "represented product", "made the case", no scores or pricing, no employer names.

## 4. Findings

None. The only row below strong is Length economy, and the words that would raise it sit in decided content. Any other cut large enough to move it would trim the voice, which the charter forbids.

## 5. Verdict

**Meets the strict bar:** 7 strong and 1 adequate (Length economy), 0 Wrong claims, 0 handoffs. Cleared to sync to the Sanity draft.

---

## Sync log

- 2026-12-06: Bex approved the AI disclosure at "seven review rounds. Seven." and the sync, by popup (proposal: `docs/drafts/ST-119-composable-platform-framework/ST-119-sanity-sync-proposal.md`). The POC callout's three items went in as paragraphs, because the callout body allows no lists (Bex, by popup).
- Written to `drafts.35374994-a25e-436d-81c7-bf5076ef94e9` with one revision-guarded `set` (from `CExpR06NzHRSckuOdAQhno` to `crIbKs2KKed2zpDi7UlwR9`). Category Documentation and section `sec-5` were removed, as proposed.
- `pnpm export:draft check`: every section matches except the hero, whose subheading the check does not compare (#298). The subheading, front matter, references, SEO and citations were confirmed by GROQ. `pnpm validate:content --doc composable-platform-framework`: no finding on this article beyond "draft-only".
- Not published. The hero image is still to make.
- 2026-12-06: hero image written after Bex approved by popup. `article-composable-platform-framework-hero.webp` (ChatGPT; Alice in Wonderland edit: OPEN ME / POC tag, STOP bottle, Cheshire grin), asset `image-4978ed7942d8b18cbfc04ec54e40399c4139ad61-1672x941-webp`, alt text naming the generator, `aiGenerated: true`, `aiTool: chatgpt`, treatment none with panel. Revision-guarded, new rev `crIbKs2KKed2zpDi7UmPMx`. Not published.
- 2026-12-06: image check (validate:content check M) found the alt missing "AI-generated" and over 125 characters, and no stamped copies. Bex approved the fix by popup: alt now "AI-generated cartoon: Becky B00p times a tiny gift box tagged OPEN ME POC as it bursts into a whole department store." and a stamp request; the stamp-ai-image Function attached copies at 480, 960 and 1672 wide. New rev `00Q6LLkgB5VTiwm34TfRbt`.
- 2026-12-06: title changed by Bex (popup) to "Seven Steps I Run Before Choosing a Composable Platform", because the old title alone read as any decision, not a platform choice. Synced after approval: `title`, hero heading, `seo.title` ("Seven Steps Before Choosing a Composable Platform") and `seo.description` (opens "Seven steps I run before choosing a composable platform:"). Slug unchanged. New rev `crIbKs2KKed2zpDi7Umgnj`; export:draft check matches every section except the hero subheading it does not compare (#298). Not re-rated: a title wording change, no new claim.
- 2026-12-06: Bex added an image section in Studio (`19f037e3f219`, richImage `56559c575daa`, same asset, stamped). Approved by popup and written with one revision-guarded `set` (from `ddd40343-ca59-43d5-92e0-4e14c9b4843e` to `00Q6LLkgB5VTiwm34TkB9d`): caption "Made with ChatGPT. A POC that opens into a whole store is a launch with a small label." (86 characters), and six glossary links at first body mention: content model, content type, atomic model (Atomic content model), design tokens (step 4); Design systems, MACH (step 6). Body text confirmed unchanged by a before/after text compare. `validate:content --doc composable-platform-framework`: no error on this article. Declined: "headless" to Headless CMS (it is the H in MACH there). No glossary term exists for TCO, POC, PIM, RFP, VoC, ERD, DXP or MVP; Bex chose to publish first and add terms later. Not published.
- 2026-12-06: step 4 heading changed, Bex by popup: "…the stop condition first" read as a contradiction in fourth place. Now "4. Write the success measure and the stop condition before anyone builds", matching the body's first sentence. Not moved: the measure depends on step 3's pain points, and the closer and SEO description list the steps in this order. Written to the working draft and to Sanity with a revision-guarded `set` (from `00Q6LLkgB5VTiwm34TkB9d` to `00Q6LLkgB5VTiwm34Tlzpx`). Not re-rated: a heading wording change, no new claim. Not published.
- 2026-12-06: `/st-glossy` for TCO, POC, PIM, RFP and MVP. Bex approved all five by popup (proposal: `docs/drafts/ST-119-composable-platform-framework/ST-119-glossary-proposal.md`). Created as drafts `drafts.glossaryTerm-tco`, `-poc`, `-pim`, `-rfp`, `-mvp`; `documents_validate` reports all five valid (custom callbacks not run). Gartner's TCO and PIM pages returned 403, so those two rest on Wikipedia. Linking in #119 waits until Bex publishes the terms (her call: an article cannot publish with strong references to draft-only terms). Correction: the calloutSection.body glossary gap noted earlier was fixed 2026-07-18 (`bacf0d63`), so MVP can be linked in the POC callout. Not published.
- 2026-12-06: Bex published the five glossary terms by popup (a standalone publish instruction for exactly those). Linking was first blocked by the revision guard: Bex had added a divider at the top of the closer in Studio (rev `b1b1cec8-ce0b-4ce2-ac35-e726124e48ac`, 13:31Z). A diff against the last written version showed nothing else changed, so the links went on top of it. First mentions linked: RFPs (intro), TCO, PIM, POC (step 1), MVP (POC callout). Revision-guarded `set`, new rev `lKqDzsYlHtb2ygXHAhM2Y0`; text unchanged, divider kept. The working draft does not have the divider. The article is not published.
- 2026-12-06: PIM glossary term edit, Bex by popup: a new opening paragraph (the PIM sits between the ERP and the CMS and ecommerce, owns the product content; prices and inventory skip it; PIM plus DAM gets called PXM) and an architecture diagram with a box marking PXM. A glossary `extendedDefinition` has no Mermaid block, so Bex chose a text diagram in a `code` block (max line 25 characters, checked at 360 px). Source and claim table committed in `ef19258f` (`docs/diagrams/diagram-pim-architecture.txt`, `.mmd`, `redpen-pim-architecture.md`). Three vendor sources added: Akeneo, Orange Logic, Canto. Written as `drafts.glossaryTerm-pim`; the other fields match the published version, and `documents_validate` reports it valid. Not published.
- 2026-12-06: Bex published the PIM edit by popup. Checked live at https://sugartown.io/glossary/product-information-management on a 375 px viewport: the diagram renders in the code block with no wrapped lines (`pre` scrollWidth 323 = clientWidth 323), and the new paragraph and four sources show. `docs/diagrams/redpen-pim-architecture.md` still says "not yet checked on the live glossary page"; updating it needs a rule-file-gate diff, so this line is the record until then.
- 2026-12-06, after publish: Bex added the long-shortlist, by popup (wording B, table row, inline link, Bextionary entry to follow). Step 1 gains a paragraph after "For the problem class." with "long-shortlist" linked to the Market Scan node; summary table step 1 row: "What it decides" adds "The shortlist", Deliverable adds "Long-shortlist". The published article (rev `lKqDzsYlHtb2ygXHAhPtze`, fine print on) was copied to a new draft with these changes, rev `crIbKs2KKed2zpDi7Uqj0F`; working draft updated to match. Not re-rated: a stance on how Bex works, no checkable claim (+52 words). Not published.

### Long-shortlist link swapped to the glossary term (2026-12-06)

- `glossaryTerm-long-shortlist` published by Bex.
- Article draft, sec-1 block `d15fe0c41330`: markDef `44cf869d59d9` changed from an internal link to node-market-scan-top-headless-cms-platforms-2025 to a `glossaryTermRef` to `glossaryTerm-long-shortlist`. Rev-guarded from `crIbKs2KKed2zpDi7Uqj0F`, new rev `00Q6LLkgB5VTiwm34U6Mwj`. Block text re-read after the write: unchanged.
- `pnpm validate:content --doc composable-platform-framework`: no errors for this article (site-wide warnings only).
- Working draft link and `_rev` stamp updated to match.
- Published 2026-12-06 on Bex's popup instruction ("Publish the article draft"), rev-guarded on `00Q6LLkgB5VTiwm34U6Mwj`.

### Content management system glossary term (2026-12-06)

- Bex asked for a CMS term with a table of content management types, modelled on her "CMS Types and Acronyms" sheet. No general CMS term existed; Bex chose a new parent term over adding the table to Headless CMS, and 15 rows over all 33.
- Proposal approved with "Write them, and clear CMS off Headless CMS".
- Drafts written: `drafts.glossaryTerm-cms` (definition from Wikipedia, 15-row responsive tableBlock, closing line linking to `glossaryTerm-long-shortlist`); back-links appended to `relatedTerms` of Long-shortlist, Headless CMS, CCMS and PIM as weak references (`_strengthenOnPublish`), because the CMS term is not yet published; `abbreviation` removed from the Headless CMS draft.
- `documents_validate`: the CMS draft is valid. The four back-link drafts fail only on "referenced document must be published" until the CMS term publishes. Headless CMS also carries a pre-existing `status` field not in the schema (present on the published doc, not added here).
- Vendor examples come from Bex's sheet and were not checked against vendor sites.
- Published 2026-12-06 on Bex's popup selection ("All the below"): the CMS term first, then Long-shortlist, Headless CMS, CCMS and PIM. The back-link references read strong after publish (`_weak` null).
- Live check, https://sugartown.io/glossary/content-management-system at 375px: table renders as cards, 16 rows (header plus 15), no sideways overflow (scrollWidth 375 = clientWidth 375), and all six related terms are listed.

### CMS term linked from the article; Headless CMS status field removed (2026-12-06)

- No "CMS" tag exists (pre-flight: only `tag-headless`) and articles have no glossary field, so the article is tied to the term the same way as TCO, POC, PIM, RFP and MVP: sec-intro block `36733eeb2f4d`, "four CMS RFPs", "CMS" carries a `glossaryTermRef` to `glossaryTerm-cms`. Block text compared before and after the split: unchanged.
- Headless CMS (`4a41dafd…`): `status` ("evergreen"), a field the schema no longer has, removed.
- Both drafts validated clean (`documents_validate`) and were published on Bex's popup selection ("All the below").

### CMS term linked from the Market Scan node (2026-12-06)

- `node-market-scan-top-headless-cms-platforms-2025` has one "CMS" in its body, inside "Headless CMS" (section `aou8ztep9`, block `kbkft07w`), already linked to Headless CMS. Bex chose to split it: "Headless" keeps the Headless CMS link, "CMS" links to `glossaryTerm-cms`. Block text compared before and after: unchanged.
- Draft validated clean and was published on Bex's popup selection.

### DITA added to the CMS term's related terms (2026-12-06)

- Bex asked whether DITA XML should get its own row. DITA is a content standard, not a CMS type, and the CCMS row already names it, so Bex chose to add Darwin Information Typing Architecture (`14e435e4…`) to `glossaryTerm-cms` relatedTerms instead. Published on her popup selection.

### RFI added to the RFP term; "RFPs and RFIs" linked as one (2026-12-06)

- `glossaryTerm-rfp` definition: appended "(A request for information, or RFI, comes earlier: it gathers prices, capabilities and market information for planning, and the answers are not offers.)" Checked against FAR 15.201(e), fetched 2026-12-06 (FAC 2026-01): RFIs are for price, delivery, market information or capabilities for planning, and responses are not offers. Added as the term's second source.
- Article sec-intro block `36733eeb2f4d`: the RFP link now covers "RFPs and RFIs" (one span, one mark). Block text compared before and after: unchanged. Step 2's "the CMS RFI started" left unlinked.
- Both drafts validated clean and were published on Bex's popup selection ("Write both, then publish").
