# Changelog

All notable changes to the Sugartown monorepo are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
Versioning: [Semantic Versioning](https://semver.org/spec/v2.0.0.html)

> **Version note:** Entries from `[0.0.0]` onwards use SemVer and track the monorepo.
> Entries marked `[Pre-monorepo]` are historical records reconstructed from preserved
> git history in `sugartown-frontend`, `sugartown-sanity`, `repos/sugartown-pink`, and
> `repos/sugartown-cms`. Live site remains WordPress throughout all pre-monorepo eras.

## [Unreleased]

- #678: every page loads about 16 KB less script, code colors load only on pages that show code, and the knowledge graph opens almost settled instead of moving for five seconds. (main script 191 to 175 KB compressed; final graph layout identical; 137 page tests)
- #678: the two page tests that click knowledge graph dots wait until the graph has fitted itself to the screen. (each test repeated 8 times, no failure)
- #679: the homepage shows its content before its scripts load, and article, about and other prebuilt pages no longer wait for the web fonts. (phone lab score for the homepage 67 on the live site, 87 on a local build; 137 page tests)
- #680: returning visitors keep the site's scripts and styles for a year instead of checking each one on every page. (200 of 200 built files have the rule; live headers are checked after the ship)
- #667: search answers copied from the glossary or counted from the pages now say that no AI wrote them. (answers are still switched off; page tests run with them on and off)
- #667: AI search answers take their facts from the page, not from how the question is worded, and drop fewer correct sentences. (53 of 56 sentences fully supported, judged by a separate reader, none wrong)
- #44: videos and boards from YouTube, Vimeo, Figma and Lucid have their own section in Studio, and load only when the reader presses the button. (two case studies saved as drafts; page test checks nothing loads early)
- #699: clicking a card's image or description opens its page, as the title does. (139 page tests, one new)
- #44: the video and board box is white with a darker outline, so it stands out from the page. (138 page tests passed)
- #675: the stylesheet check covers live code only, passes, and runs in CI; list row titles underline in pink on hover again. (1,815 reported errors to 0, compiled CSS compared before and after)
- #674: the schema check no longer fails on 1 January; the retired footer type held the current year. (schema check passes, 58 of 58 types match)
- #673: on a phone, the enlarged knowledge graph uses the full width with its details in a drawer, and the panel under the graph scrolls with the page. (4 page tests)
- #672: the phone header has its light and dark switch back beside search, and the menu no longer lists Platform, Work, Library and About twice. (4 page tests)
- #671: diagrams draw for readers who have reduced motion turned on; they were blank. (same size with the setting on and off, one page test)
- #219: Sanity's built-in AI tools are researched and none is adopted; excerpts stay written by people, and 11 leftover AI documents are gone from the dataset. (docs/reports/sanity-ai-options-research.md)
- SUG-36: the search page can show cited AI answers above its results, hidden until a key is added. (#39 phase 3; 16 design views compared)
- #196: an answer service that quotes only published pages is built and switched off until a key is added. (right page found for 30 of 30 questions; live answers untested, #667)
- SUG-36: Site search. A search button on every page opens `/search`, which finds any published page as you type; two articles missing from the sitemap are back in it. (23 of 25 test searches, #39 phases 1 and 2)
- #195: the design for the site search page and AI answers is approved. (14 of 14 contrast pairs pass in both themes)
- #194: site search and cited answers need no hosted search service; a small in-browser index covers search. (23 of 25 test searches, 40 answer questions)
- #637: wide diagrams are readable on a phone: grouped boxes stack and the diagram scrolls sideways instead of shrinking. (scale 0.33 to 0.75 at 375px)
- #296: the new-tool prompt has a rule-rollout variant: rule lines with owners, and an audit count, before anything is announced. (prompt only)
- #644: on phones the Contents button stays below the header on first load. (header and strip both at 225px at 375px)
- #656: the daily visit count asks Netlify for its pages of results correctly, so a day can be counted again. (7 collector tests; paging format checked against the live API)
- #653: callouts keep inline code and links in the sentence, and on phones the label sits above the text. (checked at desktop and 375px)
- #651: field names in the Content Models tables no longer break mid-word. (175 field cells, 0 wrapped, checked locally)
- #649: section headers on platform pages wrap on phones instead of clipping the right-hand text. (no header overflows on any platform page at 320px or 375px)
- #663: the prototype skill allows an approved temporary dataset, keeps private results out of this public repo, and asks for a separate reader of cited text. (rule file; walkthrough in the commit)
- #60: A/B testing is on hold: the site has about 105 engaged visits a month, and a small improvement needs about 161,000 visitors to detect. (docs/reports/ab-testing-recommendation.md)

---

## [0.46.0] — 2026-12-31

Aggregates the [Unreleased] changes since v0.45.0 (2026-12-26): release notes move under Platform, archive cards and filters get thumbnails and a Show all button, the knowledge graph and diagrams work better on phones and with a keyboard, page visits are counted, and shipping asks for one approval.

### apps/web

#### Added
- #40: Library and Case studies cards show the piece's hero image as a thumbnail, with the editor's crop and focal point; Articles follow once the Studio switch is on. (checked in the browser; Nodes stays off)
- #396: `/series` lists every series, series pages show Library / Series, and a piece in a series names it above the title with a link. (all 4 series with parts listed; checked in the browser at 1280px and 375px)
- #612: the knowledge graph has a Find in graph list, so a keyboard or screen reader can select and open any project, category or item; the Button component accepts aria-pressed. (click-path smoke 13/13; flow captures the selected state)
- #244: buttons, card links and links in text can point at a series, tag, category, person, tool or project page and follow it if its address changes. (all 251 published pages of the 11 linkable types resolve to their canonical address; query output for 168 pages and lists identical before and after)
- #188: from the next release, each issue number in a release note on the site links to its GitHub issue. (same link format as the Changelog link on the live v0.45.0 note)

#### Changed
- #613: release notes are under Platform at /platform/releases, with its menu and header, and every old /releases address redirects. (checked in the browser on the list and v0.45.0)
- #609: archive filters show the first 8 options of each group with a Show all button, Category sits above Status and Tool, and a pressed outline button is readable in light. (the /library column was 4610px tall in the spec, 1899px measured after)
- #630: diagram code (about 775 KB gzipped) loads only when a diagram is near the screen, tool logos load at the size drawn, three inline image renderers are one, and glossary popover styles moved out of the page stylesheet. (checked in the browser on the showcase page, a node and /tools/sfmc)
- #397: `/people` opens the one published profile and becomes a list when a second person is published; People, Categories, Projects and Tools use the same ruled list as `/series`; a profile shows titles and skills in the facts box, site links as small tags, and case studies first. (112 smoke tests pass, two of them for `/people` with one and two people)
- #67: each project on `/projects` shows its ID, such as PROJ-005, in place of the item count. (all 7 checked in the browser, desktop and phone, light and dark)
- #157: the governance page shows the next five issues, with status and last update, and a button to all open issues on GitHub, in place of an 83-row scrolling box. (`test:smoke` 114 passed, incl. new `roadmap-preview`)
- #360: the four diagrams on `/platform/` pages are read from source files in `docs/diagrams/`, and two outdated workflow diagrams moved to the archive. (labels and layout size of all four identical to the live site)
- #315: code sweep of the page files: about 500 fewer lines, one shared block for page endnotes, one place for library and GitHub links, and unused pages, queries and styles removed, with every page looking the same. (37 pages of the site compared before and after)
- #578: the design system page lists the component registry's seven sections, each with a count and a link to it, and the registry's rows match the code again. (every file and Storybook title in a live row exists; `test:smoke` 114 passed)
- #580: the registry page has a new introduction, and the site no longer counts "web adapters", a layer that no longer exists. (`git grep` finds the phrase in sample and story text only)
- #232: six unused classes are gone from the platform pages' shared stylesheet; nothing looks different. (no reference to any of them in the six pages that import it; `test:smoke` 114 passed)

#### Fixed
- #38: the Monorepo page's counts are read from the workspaces, its rows and Design System's carry a measured date, and the Storybook story count shows. (checked in the browser: 5 packages, 4 apps, 4 shared, 505 stories)
- #625: the Content Models page lists every type a glossary term's related content can link to, seven in place of one. (targets now read from ontology.json; only that field's list changed, others reordered)
- #623: the monorepo diagram can be read on a phone, and the other platform diagrams are drawn wider there; desktop is unchanged. (375px: labels 5px before, 13px after, measured on the spec render)
- #590: person, project, tool and series pages use the shared SEO rules, glossary terms starting with a digit are listed, a case study with two lead cards no longer pushes its sidebar down, and the old graph view inside archives now opens the knowledge graph. (page tests 114 passed; build ok)
- #603: the schema diagram on /platform/cms draws the glossary related-content links it was missing. (6 links added, 3 body-text ones removed; relationships now read from ontology.json)
- #615: on a phone, left-to-right diagrams are drawn top to bottom, so the governance diagrams can be read. (375px: drawn scale 0.12 and 0.15 before, 1.00 and 0.55 after)
- #611: the knowledge graph opens with the legend clear of the dots, no hub label cut or covered, tag names on hover, and fullscreen keeps focus and scroll. (browser checks at 1280px and 375px; tag label #94a3b8 on #141830 in both themes; click-path smoke 12/12)
- #610: the top menu, desktop and phone, marks the section you are in on every page under it, such as Library on the knowledge graph. (checked at 1280px and 375px; 141 unit tests)
- #594: links to other terms inside a glossary definition work again. (both live cases checked in the browser: link and popover)
- #335: the sitemap lists all 96 glossary terms, archive filter counts match the items shown, links to nodes skip an old redirect, and the contact form loads reCAPTCHA only when someone uses it; one registry of page types replaces nine lists. (query, SEO and JSON-LD output compared for all 213 detail pages; `pnpm test:smoke` 110 passed)
- #331: a diagram drawn twice in the same instant no longer comes out blank. (new smoke spec `mermaid-render-id`: fails on the live site before the fix, passes after)
- #576: the design system page's architecture diagram shows today's six layers, contracts included, under a title that says so. (every box, arrow and label checked against the repo: `docs/diagrams/redpen-platform-design-system-layers.md`)
- #574: the token, monorepo and epic lifecycle diagrams on `/platform/` pages match the repo again, each with a claim table, and the monorepo page counts 4 apps and 5 packages. (every box, arrow and label checked: `docs/diagrams/redpen-platform-*.md`)
- #597: the POC site builds from main again, and poc.sugartown.io shows the current theme. (Vercel setting; live `data-theme` read "light-pink-moon light-shop")

### apps/studio

#### Added
- #302: Studio and `validate:content` now flag an AI image whose stamped copies no longer match its picture, tool or version. (62 live images checked by checksum: 1 out of date, `composable-platform-framework`)

#### Changed
- #243: a series in Studio lists its parts read-only, with part number, type and draft state; the link is set on each part only, and the hand-filled list is gone. (series query output for all 5 series identical before and after)
- #77: a person's bio in Studio no longer offers citation and glossary marks, which had nowhere to point. Related fields, glossary sources and pages in the graph stay as they are, with the reasons recorded. (`docs/shipped/SUG-235-content-model-consistency.md`)

#### Fixed
- #601: a glossary term's definition no longer offers the citation mark, which had nowhere to point; glossary links stay. (no published term used it: 0 of 96 on 2026-12-29)

### packages/design-system (1.1.0)

#### Added
- #609: FilterBar shows the first 8 options of each group with a Show all button; Button accepts `aria-expanded`, `aria-controls` and `aria-label`.
- #612: Button accepts `aria-pressed`.

#### Fixed
- #609: a pressed tertiary button is readable in the light theme. (muted text under the pressed shade was 3.63:1)

### Sanity production data

- #301: 57 unused stamped image copies (11.8 MB) are deleted from Sanity. (146 file assets before, 89 after, 0 unused; all 89 still load)

### Other

#### Added
- #278: page visits are counted once a day without cookies, and an issue opens by itself when visits drop sharply or the count stops. (the stored Netlify token read real totals from GitHub on 2026-12-29; 6 tests, 2 liveness probes)
- #326: the daily Lighthouse run keeps every failing check per page, and drafts an issue when one starts failing or keeps failing; `/st-morning` offers the drafts, and nothing is filed without a yes. (tried on two real reports: 19 checks failing, 18 drafts, 1 left out because #214 covers it)
- #592: the content check now reports a card image or share image with no alt text, and the draft template has a Caption column. (two new liveness probes pass; the live images it flagged now have alt text)
- #197: the content ontology (every type, every link between types, and whether the site follows it) is now a generated file, and CI fails when it is out of date. (53 types and 90 links; built in under a second)
- #199: a session can look up a content type, a link between types or a glossary term by name, and gets "not found" for anything that does not exist. (`sugartown_get_ontology`; 9 tests)
- #387: `pnpm vqa:flow` walks a listed click path, captures each screen, and writes a review sheet with room for a session's comments and Bex's. (first run: Library to knowledge graph, 13 captures)
- #132: the monthly evidence digest shows Claude Code tokens for the month so far and the month before, and the word count of `CLAUDE.md`. (December total matches a separate count of the same transcripts; an empty folder reads "unavailable")
- #59: one page says which sites Sugartown runs, where each is hosted, which CMS owns which content and why there are two. (`docs/architecture/platform-topology.md`)
- #584: a commit is blocked when a page or component stylesheet holds a class nothing uses; the last two are removed, with nothing looking different. (`validate:dead-refs` checks 42 stylesheets; the 3 that build class names at run time are listed and skipped)

#### Changed
- #550: `/st-ship --release` cuts the version inside the ship, so the tag, milestone and GitHub Release finish in the same run. (v0.45.0 had been left on one machine)
- #551: a ship asks for approval once, after its checks have run, in one popup for Chromatic, Visual QA, release text and merge. (the 2026-12-26 ship and release took 6 popups)
- #553: `/st-morning` does safe tidying itself, reports it, and opens at most one popup. (11 popups over the three mornings before)
- #554: `/st-p0` applies a plain re-order without asking, then offers to start the first item or the whole queue.
- #607: every new issue is marked Content or System, and `/st-p0` builds one queue at a time. (the edited commands were run against the live board)
- #617: a whole-queue `/st-p0` run asks everything it can before it starts. (mock run walked through; not yet run live)
- #291: a change to any writing or shipping prompt, or to the AI image rules, now gets a step-by-step walkthrough before it is committed. (the image steps were walked with a mock article: 3 gaps found)
- #299: the start review now asks for the stored shape of every document and object type an epic touches, read from real documents. (docs-only; the example query was run against articles)
- #359: a release with a breaking change is drafted as a major version, with what broke and how to move, and Bex confirms the number; the design system has its own version. The 2026-02-01 tag is now `baseline-2026-02-01`. (the check found all six planted breaks in a test commit)
- #233: the rule for heading and label styles gives the import path used inside the design system, and says which heading size token the check allows. (docs-only)

#### Fixed
- #633: the daily visit count can read a day with more than 5,000 addresses, and its alert quotes the real error. (7 tests; the live count is confirmed by the first stats run after the ship)
- #635: Chromatic now records each ship build under the real commit, so accepted changes should stop coming back. (first confirmed by the next ship's build log)
- #552: a pull request's checks no longer fail over things it did not change: an out-of-date orphan entry is a warning, and the daily stats PR skips the schema check. (4 of 8 red CI runs from 2026-12-22 to 2026-12-27 had these two causes)
- #556: Dependabot can update Storybook together with its add-ons again; our own package shared its name, so it was skipped. (Dependabot log: 1 of 74 direct dependencies never checked)
- #300: the three Sanity Functions no longer carry an npm lockfile, which would have made their next deploy fail. (`npm ci` fails and `npm i` works for all three in a copy; stamping code on that install makes copies identical to the live ones)
- #535: changing the AI label's look or wording runs the check against the mark stamped into images again, at commit and in CI. (`test_stamp.py` fails when the hook pattern misses a file it reads: tried with two broken patterns)
- #616: the ship's review trailer template now gives a commit the coverage check accepts. (followability walkthrough in the commit)

#### Removed
- #555: the `PR names an issue` check is retired; the PR template still asks for `Refs #N`. (failed twice, both times wrongly)

---

## [0.45.0] — 2026-12-26

Aggregates the [Unreleased] changes since v0.44.0 (2026-12-20): one card pattern and one number tile across the site, written contracts for 39 design-system components, type checks over all of the site's code, a batch of keyboard, phone and dark-theme fixes, and a `next` branch so many issues ship in one deploy.

### apps/web

#### Changed
- #73: the glossary's letter filter has its own label, mixed lists such as tag pages and the library show each item's type, and a tag that shares a glossary term's name says how many items it leads to. (six same-name tags checked: five kept, monorepo to be retired)
- #472: **Breaking (design-system props):** every card on the site is now drawn by one pattern. On editor-built cards the Tools and Tags chips sit straight after the text, and citations have one full-width line above them instead of two. (Card went from 31 props to 12; library cards on `/case-studies` measured identical to the live site)
- #443: Card no longer has an `elevated` setting, which drew no thumbnail; its two layouts, `default` and `listing`, both show an image. (settled by #472)
- #477: the metadata panel on every detail page is now called Ledger and is built from the design system's DescriptionList, and the visual language is now the Athenaeum Tradition; nothing looks different. (6 page types compared at three widths in light and dark)
- #486: the close buttons on the phone menu, the filter panel and the fullscreen knowledge graph now match the site's other icon buttons, in place of two hand-built ones; the phone menu's is smaller, with a border. (measured in light and dark: 32px, was 40px and 28px; focus moves to the menu's close button on open; `pnpm test:smoke`: 109 passed)
- #482: the A to Z letters on /glossary are real headings with a clearer line beside each and dotted lines between terms, and Storybook drops six entries that were one base component or nothing, with five questions in the rules that decide what gets an entry. (`pnpm test:smoke`: 103 of 103)

#### Fixed
- #477: the details table at the top of articles, nodes and case studies lines its values up in every row, runs the last row's label band to the edge, and no longer doubles its right border. (Ledger story rendered at 1200px and 375px, light and dark)
- #383: on the knowledge graph, List view and Grid view open the archive in that layout even when nothing is selected, instead of whichever layout was used last. (two new click-path specs: both fail on the live site, both pass with the fix; `pnpm test:smoke`: 109 other specs passed)
- #392: the line above the first question in an accordion shows in the dark theme. (`/ai-ethics`: 1.03:1 against the page before, 3.15:1 after; light unchanged)
- #499: on phones, archive cards fit the screen instead of being cut off at the right edge. (cards past the frame at 320px and 375px on four archives: all before, 0 after; two columns kept at 1280px)
- #501: the Story coverage figure counts a component whose cases are shown in another component's story, so it reads 100% again. (`/platform/design-system` and `/articles/pink-moon-and-ledger`: 41 of 43 before, 43 of 43 after)
- #508: the contact form marks its three required fields with a star and tells screen readers they are required, before anyone presses Send. (/contact in Chromium: 0 of 3 controls marked before, 3 of 3 after; story tests: 50 passed)
- #509: the platform side menu is one named navigation region, and its links to other platform pages no longer reload the site. (/platform/governance: 12 unnamed regions before, 0 after)

### apps/studio

#### Fixed
- #452: in Studio, the Brand Color picker on a category or project offers the eight Sugartown colours as swatches, where the list was empty. (colour plugin's own check: 0 of 8 accepted before, 8 of 8 after)

### packages/design-system

#### Added
- #514: the Divider line comes in grey as well as pink, each solid or subtle, and the phone menu now uses it, so the menu's lines are slightly darker in the light theme. (menu line contrast in light: 1.07:1 before, 1.20:1 after; article lines measured unchanged in both themes)

#### Changed
- #476: **Breaking (design-system props):** every number tile on the site is now one design-system component, StatTile, with one label style and with hover, pressed and focus states wherever a tile is a link; StatCard, the old Tile and Metric are gone, and Meter draws a split bar with its legend. (`pnpm ds:usage`: 37 production sites moved; smoke 102 of 102)
- #511: **Breaking (design-system props):** settings that no page and no content used are gone from 18 design-system components, and the group filters on `/platform/cms` are now the same chips as the site's other filters. (56 page views compared before and after: no other change to a public page's look)
- #474: Button declares every prop its callers use, and `onClick` runs on a link as well as on a button. (homepage call-to-action clicked in the browser: one analytics event, and the page still changes without a reload)
- #485: the nine design-system components that no page uses are kept, each with its reason on its Storybook Docs page. (`pnpm ds:usage`: 0 production uses for all nine, 2026-12-24)
- #484: Sidebar (the side column) and SidebarNav (the list of section links) stay two components, each stating what it is for, and SidebarNav sits under Components in Storybook. (`pnpm --filter storybook test:a11y`: 946 of 946)

#### Fixed
- #500: pressing a large card or number tile shades all of it instead of leaving a pale rectangle in the middle, and its text stays readable. (home, `/articles` and `/platform/governance`, light and dark: lowest text contrast 3.70 before, 4.72 after)
- #507: links in closed menus and closed accordion panels no longer take keyboard focus. (home menu 40 of 40 before, 0 of 40 after; /ai-ethics 0 of 15 after)
- #510: 27 small component faults are fixed, among them a platform side menu that stays in view, a grey ring where a score is missing, details-panel labels that wrap, and tighter header rows in compact tables. (68 page views compared before and after, 50 differ, all expected; story tests: 994 passed)
- #525: on phones in the dark theme, the menu and filter panels have a solid background, so the page no longer shows through their text. (`/articles` at 375px, menu and filters open: panel 6% opaque before, solid after; lowest text contrast 6.81:1 in the menu and 4.80:1 in the filters; light unchanged)

### apps/storybook

#### Added
- #515: every Storybook Controls panel now holds only choices that change what you see: lists and objects are dropdowns of named examples, and a check blocks a commit that adds a raw editor or a box that does nothing. (`pnpm validate:story-structure`: 93 files, 0 breaks)
- #450: every component in Storybook opens on one example you can change from the Controls, and List has a written contract. (`pnpm validate:story-structure`: 17 known gaps before, 0 after)
- #395: Storybook's page templates match the live pages, with release notes, the release archive and categories added. (13 page stories measured at 1440px against sugartown.io: same breadcrumb, eyebrow and widths)
- #506: Storybook now says what the seven form and loading components no page uses are for, and why Checkbox, Radio and Switch are kept. (`pnpm validate:contracts`: 38 of 38, 0 findings)
- #438: Storybook now says what each of the 22 other components used on the site is for and not for, read from a contract that a check keeps in step with the code; the eight older contracts were reviewed and corrected. (`pnpm validate:contracts`: 31 of 31, 0 findings)

#### Changed
- #440: Storybook stories are named for what they show, not for the page that uses them. (`pnpm validate:story-titles` and `validate:registry-stories` pass)
- #483: in Storybook, Drawer and SegmentedControl sit under Components and PreviewBanner under Regions; the image gallery and cited block are shown in PageSections and the index strip in IndexCell, not as separate entries. (`pnpm --filter storybook test:a11y`: 946 of 946)

#### Fixed
- #371: the Drawer stories show the closed state correctly, load at the top, and close from their own controls. (story tests: 140 passed)
- #530: on the Drawer's Storybook page, the `open` switch now opens and closes the panel and follows the close button, the overlay and Escape, and the page opens at the top instead of part-way down. (browser check of 3 Docs page loads: switch and panel agree in every case, scroll position 0; before, 2,190 to 3,842 px)
- #545: a Storybook story taller than the window keeps one background colour in the light themes instead of turning grey below the first screen. (full-page captures of two tall stories in three themes: `#ffffff` or `#0d1226` from top to bottom)

### Other

#### Added
- #503: a type error anywhere in the site's code, `.jsx` files included, now fails the commit and CI; the 378 that existed are fixed and nothing looks or behaves differently. (`pnpm typecheck`: 0 errors; built site compared before and after; `pnpm test:smoke`: 109 passed)
- #473: a wrong prop on a design-system component in any `apps/web` file, `.jsx` included, now fails the commit and CI; the 14 that existed are fixed. (`pnpm validate:ds-props`: 302 render sites, 0 findings; two liveness probes)
- #471: a 12-row contract-review checklist, built from an audit of Card, CardListing and CardBuilder and run on all five contracts; corrections to three contracts, fixes filed as #472, #473 and #474. (`pnpm validate:contracts`: 5 of 5, 0 findings)
- #155: A full visual-test build can no longer grow past 110 snapshots, and editing a docs-only Storybook page no longer triggers one. (`pnpm validate:snapshots`: 96 today)
- #457: a PR into `next` or `main` whose body names no issue (`Refs #N`, `Part of #N`) gets a red, non-required `PR names an issue` check; bot, stats and ship PRs are exempt.
- #434: `pnpm validate:story-structure` fails a commit when a component story file has no `Default`, `Default` is not first, there is no Snapshot, or a Components entry has no Guidelines or Contract story; 73 breaks that predate it sit in an allowlist that only shrinks. (36 files lack `Default`, 34 lack Guidelines or Contract, 3 lack a Snapshot, measured with the validator on 2026-12-21.)
- #436: `pnpm ds:usage <Component>` lists every render site of a component and the props passed, including props split over several lines. (Chip: 94 render sites in 29 files, equal to a plain grep count of 94; `pnpm test:ds-usage` 4 pass.)
- #445: the component registry has a generated Contracted components table (meaning, variants, call sites) read from the five contracts; `pnpm validate:contracts` fails when its meaning or variants disagree with a contract, and `-- --write-registry` regenerates it.
- #437: a ten-line DS change brief (`docs/conventions/ds-change-brief.md`) that Bex pastes to direct component work, linked from `/st-new-epic`; it names `ds:usage`, the contract path and the evidence expected.
- #432: a PRD for the design-system backbone (contract per component, change protocol, story set, brief) with rollout order and five open decisions, from the 2026-12-21 post-mortem. (docs/briefs/design-system/ds-backbone-prd.md; Phase 0 claims checked against the MCP tool source and the registry.)
- #148: the design-system docs research is in `docs/briefs/ds-docs-research/` (guardrails audit, leaders on governance, and a keep/merge/drop table for the nine SUG-204 usage-doc candidates). (docs-only, no site change)
- #537: `/st-p0` puts the next 10 issues (or 20) in order on the board, by dependency and then urgency, and says which get their own pull request and which share one. (update script run against a stand-in for `gh`: 3 issues ordered, an unknown number reported)
- #468: Storybook's own record file is tracked, and a change to it alone skips the visual-test job. (`chromatic.sh` dry run: skips)

#### Changed
- #455: feature PRs merge into a new `next` branch, and `/st-ship` takes `next` to `main` in one PR, so n issues cost one Netlify deploy; Visual QA and Chromatic run once per ship, and a PR template asks for `Refs #N`. (`docs/workflows/ship-and-close-out.md`)
- #456: the epic template, VQA workflow, epics rule, cloud hand-back, `/st-switch` and `/st-morning` follow the `next` model.
- #461: the `next` ship model runs Chromatic once per ship, keeps an issue that fails Visual QA off the deploy, starts cloud sessions from `next`, measures `/st-morning` against `origin/next`, and says that Dependabot security PRs open against `main`. (Found by `/code-review high` on the first `next` ship.)
- #435: changing a design-system component's props, variants or meaning now starts with `pnpm ds:usage` and one written target API, makes illegal combinations type errors and changes every call site in one PR. (Rule in `.claude/rules/react.md` §DS change protocol, diff approved 2026-12-21; `validate:banned-words` 0 hits.)
- #433: the old Storybook section-rules file no longer names stories by place of use or says to show every export, and defers to `.claude/rules/storybook.md` on entries, names and order; the story template and boilerplate stop teaching the old names. (Diff approved 2026-12-21; `validate:story-titles` and `validate:snapshots` pass; #440 files the stories that still use old names.)
- #453: Dependabot PRs can reach green checks without a person pushing to them, through three secrets stored in GitHub's Dependabot store, and they skip Chromatic. (config only; proved by the next Dependabot PR after the secrets are added)
- #463: a repository setting, `CHROMATIC_PAUSED`, stops every Chromatic build (CI and local) while the free-plan allowance is spent, and `.github/` changes no longer count as visual. (Allowance spent by 2026-12-22; reset 2027-01-14.)
- #527: the unused-code check starts failing pull requests on 2027-01-04 with nothing new outstanding; one unused component file is deleted, six unused exports are now private, and nine files that knip cannot see being used are listed with the reason. (`pnpm knip:check`: 16 findings outside the baseline before, 0 after)
- #496: pull request checks run as two jobs side by side and build the site once. (whole run 663 s on #492, 350 s on #498; same commands)
- #493: sessions merge a pull request into `next` when its checks pass, and turn on Auto-fix, without asking. (docs-only)
- #494: small related issues may share one pull request into `next`; visual and schema changes keep their own. (docs-only)
- #495: rule-file diffs are approved with the spec, factual registry rows need no approval, and sessions send a push notification when they need Bex. (docs-only)
- #497: local page tests are skipped when only docs, config or Storybook files change; the pull request's run is the evidence. (docs-only)
- #254: sessions are told to rebuild the design system before checking a style change in a browser, and how to spot a stale build. (dev server test: an edited style shows only after the build, and the check lists the edited file)
- #479: git ignores the `AGENTS.md` that `next dev` writes into the Contentful POC on every start. (`git check-ignore apps/contentful-poc/AGENTS.md`)

#### Fixed
- #382: the AI label stamped into images is the same width whether the script runs on Linux or macOS, and the stamping tests run in CI again. (mark right edge at 480px: 143 on Linux's text engine before, 138 on both after; 23 of 23 tests pass under both engines)

---

## [0.44.0] — 2026-12-20

Aggregates the [Unreleased] changes since v0.43.0 (2026-12-16): Chip and SegmentedControl rebuilt as one family with a single set of props, archive and glossary pages aligned, a Storybook reorganised into six categories, an error page for failed routes, and merges to `main` that go through a pull request with a passing check.

### apps/web

#### Added
- #351: a route that fails to load, or throws while rendering, now shows a "This page didn't load" page with Reload and Home buttons inside the normal header and footer, instead of a blank page. (Forced chunk failure in the browser and in new smoke spec `route-error-boundary.spec.ts`, which fails with the boundary removed; `pnpm test:smoke` 102 pass; contrast 4.68 to 7.24 light and dark.)
- #386: glossary term chips on a category page open a popover with the definition and a full-definition link, by click or tap, instead of navigating away. (3 click-path specs; contrast 5.01 to 18.35 in both themes.)
- ST-321: selecting a category or project node on the knowledge graph now carries into the archive's grid and list views as an active filter, and click-path specs plus two CI validators (orphan taxonomy pages, graph edges against content) guard the links. (98 smoke specs pass locally; reverting the fix turns the two graph specs red.)

#### Changed
- #356: the /releases archive no longer shows an Author and Type filter panel, and its list header reads Version instead of Category; the #147 vspec is amended to match the page (back link, list sizes, date format, header row). (Browser: no filter panel, header "VERSION | TITLE | PUBLISHED"; `pnpm --filter web test:unit` 98 pass.)
- #389: the /glossary page lines up with the other archives: its back link reads "← Library" without a pink repeat of the page title, and its column is as wide as /articles, so the heading no longer sits further right. (Browser at 1440px: heading left edge 153px and column 1164px on /glossary, /articles and /releases alike.)
- #390: the category chips at the top of /glossary sit under a "Categories" label, as the category page labels its sections, and the label's underline now shows in dark mode (it was dark on dark, on every page that uses the label). (Browser: label style matches the category page, underline 35% white on dark and ink on light; `pnpm --filter storybook test:a11y` 996 pass; `pnpm validate:contrast` clean; `pnpm test:smoke` 102 pass.)
- #393: the eyebrow on article, node, case study and release note heroes now links to its archive (Article to /articles, Node to /nodes, Case Study to /case-studies, Release Note to /releases); custom eyebrows stay plain text. No content changed. (Checked in the browser on a node, article, case study and release note, and both custom cases; hover, focus ring and dark mode measured on the node.)
- #394: every archive page is 1164px wide (tags, categories, tools, projects and people were 760 or 1080px), and the project page fills its 1080px column instead of shrinking to 791px. Storybook's taxonomy archive stories follow. (Measured on the live site at 1440px; `pnpm --filter storybook test:a11y` 998 pass; audit in the issue.)
- #398: the release kind label, the Core Web Vitals rating, the schema "deprecated hidden" count, the sitemap noindex label and the card header status are now Chip badges, and their own badge CSS is gone; status dots also show on the live site, where every one had been invisible since the package build camelCased its class names. (Browser at /platform/governance: dots pink, labels 18.35:1 light and 12.08:1 dark; `pnpm test:smoke` 102 pass; `pnpm --filter storybook test:a11y` 1000 pass; Chromatic deferred to ship.)
- #414: DraftBadge, VersionBadge and TaxonomyChips no longer have stories, and VersionBadge and TaxonomyChips are gone; the Draft badge is now the neutral badge with the pink ring dot (was amber), project chips on MetadataCard are tag chips with a colour dot, and Chip's story shows each look. (`git grep` finds no VersionBadge or TaxonomyChips; tsc, lint, `test:smoke` 102, `test:a11y` 980 pass; release-kind badges checked in the browser at /platform/governance.)
- #361: chips that do something now look different from chips that only label, before you touch them: links, filters and menu buttons rest on a dark outline and labels keep the pale one. Filter chips get their own `variant="filter"`, a status badge can no longer be given a link or click handler (type error), the A–Z glossary categories show which one is selected (#253), glossary abbreviations are plain tags (#73), and the AI-label toggle on images is a real button that reports open or closed. (`tsc` rejects badge with `href`/`onClick`; `pnpm test:smoke` 102 pass; `pnpm --filter storybook test:a11y` 998 pass; `pnpm validate:contrast` clean; resting border measured 17:1 against the 3.2:1 static hairline in light.)
- #427: the nav drawer's close and expand icons, the knowledge graph's fullscreen button and the archive grid and list toggle use lucide icons, and Foundations/Icons marks all 15 icons used in production as deployed; the graph toggle, LinkedIn marks and ScoreRing stay custom. (Rendered on `/articles` at 16, 20 and 24px; tsc, lint and the Storybook build pass; Chromatic deferred to ship.)

#### Fixed
- #343: a taxonomy page such as /tags/ai-ethics goes from loading straight to its items, with no frame of an empty list. (Browser probe: before = loading, empty page, loading, items; after = loading, items; `pnpm --filter web test:unit` 98 pass, `pnpm test:smoke` 101 pass.)
- #388: a page that loads one document (a tag, category or article) no longer renders the previous document for a render when its address changes; loading and data now follow the current request, as lists do since #343. (Browser: tag to tag shows loading then the new tag; `pnpm --filter web test:unit` 98 pass, `pnpm test:smoke` 102 pass; the stale frame did not paint at baseline, so this is a structural fix.)
- #385: the knowledge graph toolbar's item count is right-aligned and no longer crowds the filter chips, and on a phone it sits on its own row instead of being clipped. (measured at 1024px and 375px in the browser, 2026-12-17.)

### packages/design-system

#### Added
- #424: a Chip is a Tag (anything selectable, or a label) or a Badge (static), and `color` on either draws a dot, solid or a hollow ring (`dotStyle`), with an optional `icon`; the glossary category filters now match the other chips, show a dot on every category and keep a dark-mode dot visible, and Chip's Storybook entries are Docs, Tag, Badge, Snapshot and Guidelines with a written rulebook. `variant="filter"`, `status` and `dotColor` are removed. (`tsc` and lint clean, `test:a11y` 962 pass, storybook build passes, computed dot and face values checked on `/glossary` and the Chip Snapshot in dark; Chromatic deferred to ship.)
- #425: SegmentedControl is rebuilt on Chip and IconButton, so its options match a selectable Chip and an IconButton in every state; the `pill` variant is now `chip`, and the control sits under Patterns in Storybook with Controls like Chip's. (`validate:variant-css`, `test:a11y` 208 files, `test:smoke` 102 passed; hover and dark theme to be seen at ship.)

#### Changed
- #415: the Chip `colorHex` prop and the tinted chip surface are removed, and `color` is accepted on badges only (it colours the dot); no page changes. (`git grep -nE "colorHex=" -- apps packages` finds no Chip caller; computed styles of 41 chips across the Chip and Card stories in both themes are identical to before; tsc, lint, `test:smoke` 102 and `test:a11y` 968 pass.)

#### Removed
- #399: the Chip `featured` prop is removed with its five callers and its CSS; it had no visual effect since ST-150, so no page changes. (`grep featured=` finds no Chip caller; tsc, lint, `test:smoke` 102 and `test:a11y` 1000 pass; the rubric tokens it used aliased the tag tokens.)
- #426: the seven unused Chip status dot tokens (`--st-chip-dot-evergreen` and six more) are removed. (`git grep 'st-chip-dot-'` finds only `--st-chip-dot-size`; `validate:tokens`, `--strict-colors` and `validate:style-mirror` pass.)

#### Fixed
- #430: arrow keys in a SegmentedControl radio group now move focus to the newly checked option, chip and icon variants. (Play-function `toHaveFocus` assertions fail without the fix; `test:a11y` 986 tests pass.)

### apps/storybook

#### Changed
- #413: Storybook has six sidebar categories (Foundations, Components, Patterns, Regions, Pages, Docs) and no Legacy: Drawer, KnowledgeGraph, MermaidDiagram, ThemeToggle and Tile moved to Patterns, Checkbox, Radio and Switch to Components/Form, and the unused ContentBlock was deleted. (`pnpm --filter storybook storybook:build` passes; `test:a11y` 988 pass, was 996 with ContentBlock's 8; `pnpm validate:snapshots` clean; Chromatic deferred to ship.)
- #391: Storybook shows what the site renders: archive, glossary and taxonomy stories carry the same breadcrumb ("Library" on archives, "Library / Categories" and "Library / Tags" on detail pages) and the same 1164px archive column, and the article, case study and node stories no longer show a breadcrumb those pages do not have. (Built Storybook measured against the live pages at 1440px; `pnpm --filter storybook test:a11y` 996 pass; `pnpm validate:snapshots` clean.)
- #373: the Storybook sidebar Run tests works and `test:coverage` writes an HTML report; 15 more components have Controls, the viewport list and Chromatic capture widths share one source, and the Chromatic Visual Tests addon is declined with the reason on record. (`test:a11y` 208 files, 986 tests; `audit:snapshots` 96 per build; 12 Snapshots gained a Default row, Chromatic at ship.)
- #403: the Storybook site (pinkmoon.sugartown.io) builds again after failing every deploy from 2026-12-16: Node 22.12 in `.nvmrc` and a 4 GB build heap. (Production deploy of `main@2fbc48e` published in 1m 24s.)

### Other

#### Added
- #376: a commit reaches `main` only through a merged pull request whose `Lint · Typecheck · Validate · Build` check passed; a direct push is rejected for everyone, sessions included, and `/st-ship` ships through a PR (v8). The daily stats commit now opens its own PR with a token. (Probe: pushing a commit straight to `main` returned "Changes must be made through a pull request" and "Required status check ... is expected", `main` unchanged at f79b5376; PRs 401 and 402 merged through the new path with CI green.)
- #417: a new class named badge, pill or chip in a module stylesheet outside Chip now fails the commit and CI unless it is on an allowlist with a reason; the one real duplicate, the DEV marker on the tables test bench, is now a Chip badge. (`pnpm validate:variant-css`: 97 stylesheets, 31 allowlisted classes, pass; liveness probe catches a planted `.statusPill`, 74 gates live.)
- #420: a Storybook story titled outside the six sidebar categories now fails the commit and CI. (`pnpm validate:story-titles`: 107 story files pass here, 3 `Legacy/` titles fail on the pre-#413 tree; liveness probe added.)
- #421: the component registry's story column now matches the story files, and a commit that makes them disagree fails. (`pnpm validate:registry-stories`: 11 wrong rows before, 0 after; liveness probe added.)
- #411: /st-post-mortem now decides its follow-ups in one popup, files and runs each by route (rule file, tool, epic, bare issue) and does not stop until each row is done, filed or declined; CI rejects a post-mortem doc with an open fix row. (`pnpm validate:postmortem-status`, rejection proved by a liveness probe.)

#### Changed
- #416: a component that only renders one DS primitive with fixed props gets no story file; its case is a row in the primitive's Snapshot, and a wrapper keeps a story only for gating or data shaping. (Rule in `.claude/rules/storybook.md` §The variant test, pointer in `react.md`; `validate:banned-words` 0 hits.)
- #419: the Component choice gate now also fires when a new file or CSS class restyles an existing primitive (badge, chip, pill, card surface), with a candidate table in the commit message. (Rule diff approved; post-mortem docs/reviews/post-mortem/2026-12-19-ds-storybook-duplication.md.)
- #428: the Storybook rulebook now requires every component to have a `Default` story, first in the file, driven by Controls, and a `Default` row in each Snapshot; Chip's `Default` is the worked example. (Rule diff approved 2026-12-20; followability walkthrough in the commit body of `09bfd46f`.)
- #429: the ST-400 Storybook audit epic doc moves from the backlog to the shipped folder with its close-out review. (`check-epic-doc.js --stage close-out` passes.)

---

## [0.43.0] — 2026-12-16

Aggregates the [Unreleased] changes since v0.42.0 (2026-12-06): Storybook 11, Studio Functions that stamp dates and draft redirects, contrast and heading fixes across platform pages, Chromatic and CI budgets, and real-user Core Web Vitals on the governance page.

### apps/web

#### Added
- ST-310: /platform/governance §04 shows real-user Core Web Vitals (LCP, CLS, INP at p75 over 28 days) from the site's own consent-gated beacon, beside the lab tiles, and says how many visits it has until there are 50. (Beacon, Netlify Function and Blobs, daily aggregation; no data until the two Netlify secrets are set.)
- ST-347: §04 Site performance is now one dated monthly report of Lab and real-visitor figures, counting only visitors who tap, click, type or scroll, with low-sample and out-of-date labels (docs/shipped/ST-347-monthly-04-site-performance-snapshot.md).
- #339: The real-user vitals collector refuses more than 10 beacons a minute from one client, so a script can no longer flood the public §04 figures; it now serves at /api/vitals. (Netlify code-based rate limit; vitals.test.mjs pins the beacon URL to the function path; test:unit 69 pass.)

#### Changed
- #304: A glossary term's lead definition now renders as a labelled "Definition" region instead of a quotation, with the same spacing as before. (Rendered gaps measured 56px above and 24px below, identical to the old blockquote; `pnpm --filter storybook test:a11y` 996 pass; contrast 5.47:1 label, 17.12:1 text in light.)
- #364, #352: Pink link text in the mobile nav active item, glossary popovers and trust report now uses the link token and passes AA contrast; `/platform/cms`, `/design-system` and `/monorepo` headings go h1 → h2 with no skipped level. (`pnpm validate:contrast` 146 pairs, 0 below; `pnpm --filter storybook test:a11y` 996 pass with the todo flags removed; heading outline read in browser.)
- #168: The three "GitHub" board links on `/platform/governance` now point at the public open-issues list, because the project board is private and returned 404 to visitors. (`curl` of the new URL returns 200; `gh project view 1` reports `public: false`; `pnpm validate:urls` clean; the live link check re-runs after deploy.)
- #337: Tables in article, glossary and person body text now take the editor's tone and wide variant, as tables in page sections already did; both use one table renderer. (Browser pane: body-text serializer renders tone=subdued and variant=wide; no published body-text table exists yet, so no live page changes today.)
- #344: Page "UPDATED" labels show the last publish date instead of the first, and /privacy-and-terms drops its hand-typed date, so it shows one date. (Local preview: "UPDATED DEC 2026"; page published 2026-12-11.)
- #346: §04 mobile Lighthouse figures now come from the mobile run instead of a copy of desktop, and each page reports the lower of its two runs, skipping a run that errored. (Stats run 48829732969: mobile and desktop differ on all 8 pages, e.g. /articles 77 vs 94; `pnpm --filter web test:unit` 77 pass.)
- #311: The /platform overview cards now show the live design-token count, the real number of section types (11) and GitHub instead of Linear, and card bodies can carry live stats. (Tokens: jq .ds.tokens.total stats.json gives 644; published 2026-12-09.)
- #317: Pages load the build-time stats only when they show them, so every other page downloads 26 KB less gzipped. (pnpm check:bundle: 205,971 B to 179,905 B; .bundle-report.json lists no stats.json.)
- #318: The site bundles react-router's production build instead of its development build, so the entry bundle is 468 bytes smaller gzipped. (pnpm check:bundle: 206,439 B to 205,971 B.)
- #354: Nav URLs are checked in one place, `routes.js`, by both the dev console warning and `validate:urls`; the dev warning no longer flags `/glossary`, and an unknown `/platform/...` path is now reported. (`routes.test.js` 5 pass; `pnpm validate:urls` clean; liveness probes live.)
- #23: `validate:urls` judges nav links through the site's own resolver, so its 24 false "(no url)" warnings are gone and `/platform/*`, `/glossary` and `/library` links pass; `glossary` and `library` are now reserved page slugs. (`pnpm validate:urls` 24 warnings to 0; new liveness probe live.)
- Archive pages sorted alphabetically ignore a leading The, A or An, so "The Agentic Caucus" files under A (5de93b3e, no issue; archiveSort.test.js).
- #328: /platform/governance section headings are h2 under the page h1, so the outline no longer skips a level and Lighthouse heading-order passes; they look the same. (Lighthouse 13.6.0 desktop on the dev server: heading-order 1, Accessibility 100; axe heading-order 0 violations.)

#### Fixed
- #379: Link hover colour in dark mode (and the mobile nav hover) now passes AA contrast; `validate:contrast` checks it. (`pnpm validate:contrast` 154 pairs, 0 below; storybook a11y 996 pass.)
- #350: A tab opened before a deploy no longer goes white when it asks for code the deploy removed; the page reloads once onto the current build, and missing build files return 404 instead of the app shell. (Local preview with a chunk removed: one reload, no loop; `pnpm test:smoke` 86 pass.)
- #338: Closing the mobile menu or sidebar drawer no longer unlocks page scroll behind an open image lightbox; both share one reference-counted scroll lock. (Browser pane at 375px: drawer closed over an open lightbox, body overflow stays hidden until the lightbox closes; useBodyScrollLock.test.js 3 pass.)
- #327: /platform pages no longer jump down when their hero loads; CLS on /platform/governance is 0 on desktop and mobile, from 0.12 and 0.15. (3 local Lighthouse runs each, full build, US region; perf desktop 0.85 to 0.89.)
- #336: The /platform fallback hero band, shown when the platform page has no hero, is styled again; its class names did not exist.
- #340: /platform pages fit a 375px phone instead of laying out 655px wide, and the governance tables reflow to labelled cards below 860px. (Browser pane at 375px: scrollWidth 375 on all eight /platform pages.)
- #238: Dates on cards and pages show the stored calendar day for every visitor, where anyone west of UTC used to see the day before. (formatDate.test.js runs in Los Angeles time; Card shows 14 Nov 2025 in local Storybook.)
- #274: Diagrams draw their arrows at right angles again, as SUG-70 decided; the ELK layout engine was never installed for Mermaid 11, so arrows had been routed with diagonal runs. (Browser check on 5 diagrams across 4 pages: diagonal edge segments 3 to 0; pnpm test:smoke 86 passed.)

### apps/studio

#### Added
- #345: `updatedAt` is stamped on every publish of a node, article, case study or page, whether from Studio's Publish button, the Sanity MCP or a script, so UPDATED labels and `dateModified` stop going stale. (Sanity Function `stamp-updated-at`; MCP publish of Contact moved `updatedAt` from 2026-05-05 to 2026-12-16; `node --test` 2 pass.)
- #374: A new article, node, case study or page published through the MCP or a script gets its `publishedAt` filled on first publish, as Studio's Publish button already did, and an author's own date is kept. (Throwaway page published through the MCP: publishedAt and updatedAt both set, page then deleted; `node --test` 2 pass.)
- #341: Renaming the slug of a published page, article, case study, node, series, glossary term, release note or taxonomy item now drafts a 301 redirect from the old path to the new one (never published, so a human approves it); the rebuild on redirect publish needs the Sanity webhook and Netlify build hook set up by hand. (Sanity Function `redirect-drafter`; throwaway article renamed through the MCP drafted `/articles/zz-test-341-a` to `/articles/zz-test-341-b`, then deleted; `node --test` 8 pass.)

#### Fixed
- #378: The `stamp-updated-at` Function no longer triggers itself on its own write, so Sanity stops blocking it and `updatedAt` is stamped on MCP and script publishes again. (Throwaway article published through the MCP: one `stamped` log line then one `skipped`, no chain; `node --test` 4 pass; test article deleted.)

### apps/storybook

#### Changed
- #308: Storybook runs on version 11 (11.0.6), and its custom viewports (`wide`, `mobile`) apply again. (`storybook build` passes; `pnpm test:a11y` 996 pass; Chromatic build 132: one visual change, reviewed and approved.)
- #237: Storybook renders components under React 19, the same version as the site, so a story that passes means the component works on the site. (test:a11y 784 tests pass; React 18 is no longer in the lockfile.)
- #353: Chromatic takes one snapshot per Storybook story file instead of one per story, the 11 app-level composites gain stories, and a change no story imports (a page, App.jsx) skips Chromatic. (Snapshots per full build: 380 before, 100 after; `pnpm validate:snapshots` enforces it; Chromatic build 129 approved.)
- #312: The visual changes owed since 2026-12-03 (#271, #272, #307, #292, #309, #314, ST-316) and a wide TableWrap case are reviewed and approved in Chromatic. (Build 129.)

#### Fixed
- #362: Pink Moon Storybook docs pages render when opened from a story instead of staying blank until a refresh. (Story to Docs 2 of 2 on dev and a static build, 0 of 2 before; `pnpm test:a11y` 784 pass.)

### Sanity production data

- #118: The "Meet Becky B00p" article now carries its AI disclosure and an SEO title and description, published 2026-12-13. (GROQ query on the published document.)
- #334: The knowledge-graph image on Visualizing the Knowledge Graph now reads "&" in its labels instead of "&amp;", re-rendered from the original script and data. (Published 2026-12-09; the repeated Pink Moon & Ledger poster was kept as a deliberate pair.)
- #333: Every AI-made image on the site is now labelled AI-generated, names its tool and carries stamped copies, every image has its own alt text and caption, and every piece has at least three tags. (pnpm validate:content: 106 warnings to 5; 44 documents published 2026-12-09.)

### Other

- #231: The vspec contrast rule now allows 3:1 for large text (24px, or 18.66px bold, and up), so brand-pink h2 headings (3.47:1 in light) meet it; everything smaller stays at 4.5:1. (Measured 2026-11-15 with the browser script in `docs/conventions/vspec-rules.md` §Contrast.)
- #357: 214 finished docs (180 shipped epics and their files, 34 old release notes) moved to `docs/archive/2026/` so daily scans skip them, and a quarterly archive pass is written down, with `node scripts/docs-inventory.js --candidates` listing what to move, and `/platform` still counts 126 epics shipped. (`git grep` of the 214 old paths finds one historical hit; `git log --follow` shows pre-move history; 4 smoke specs fail with and without this change, tracked in #377.)
- #89: `pnpm validate:banned-words` fails CI when an instruction file (CLAUDE.md, `.claude/`, `docs/conventions/`, `docs/workflows/`, `docs/ai/`) uses a word from the words-to-avoid list, and the 17 existing uses are cleared. (Planted `load-bearing` exits 1; clean run 0 hits in 94 files; liveness probes 65 gates live.)
- #131: A GitHub ruleset on `main` blocks force-push and branch deletion for everyone, agent sessions included, with no bypass; source in `.github/rulesets/main.json`. (`gh api repos/bex-sugartown/sugartown/rules/branches/main` lists `non_fast_forward` and `deletion`; the no-op force-push probe in the issue prints "Everything up-to-date" and never reaches the server, so a real rejection was not exercised.)
- #138: A schema deployed mid-epic from a feature branch must be merged to `main` or recorded in the epic doc, and `/st-morning` runs `pnpm validate:schema-parity` on `main` and reports drift, so the red CI run shows up before the push. (Check run on `main` today: 59 of 59 types match; a mock branch deploy was not run, since it would change the live schema.)
- #375: The Studio Function tests (stamp-ai-image, stamp-updated-at, redirect-drafter) run from one command, `pnpm test:studio-functions`, and as their own CI job on Node 24, so a route added in `routes.js` that the redirect drafter does not know fails CI. (A deliberate failing test in each of the three files exits 1; 33 tests pass; the two new Functions are now in `pnpm-lock.yaml`, which a frozen CI install would have rejected.)
- #349: `pnpm validate:contrast` pairs each Core Web Vitals badge colour with its track over the stat tile, so a failing badge colour is caught before live data renders it. (Reverting `--st-cwv-warn-fg` to amber-700 fails at 4.09:1; all 3 pairs pass in 4 themes; liveness probes 64 gates live.)
- #370: Image check M no longer guesses that an image is AI-generated from an AI tool's name in its alt or caption; the AI-Generated toggle is the only signal, so a screenshot of a Claude chat stops warning. (`pnpm validate:content`: 1 image warning before, 0 of 146 after; `pnpm validate:liveness-probes` 63 gates live.)
- #372: The Storybook 11 agent skills and their `CLAUDE.md` section are declined; `.claude/rules/storybook.md` now says to revert them after each `storybook upgrade`. (Upgrade CLI has no skip flag; `write-stories` contradicts the one-Snapshot-per-file rule.)
- #366: A ship with visual changes should use one Chromatic build, not two: the local check now runs last, on the commit that is pushed, so CI's build can skip it. (ship-prompt v7; the 2026-12-14 ship built twice, builds 129 and 130; the next ship's CI log confirms the skip.)
- #367: Chromatic runs when a shared helper that components render through changes (routes, dates, labels), instead of always skipping `apps/web/src/lib/`; helpers no story reaches still skip. (Skip-gate probes: `routes.js` and `formatDate.js` run VRT, `filterModel.js` and the mocked `sanity.js` skip.)
- #369: CI's Chromatic job builds the design-system package before Storybook, so a fresh checkout no longer fails to build Storybook. (Locally, with `dist/` removed: `storybook build` fails without the new step and completes with it.)
- #324: Chromatic visual checks in CI run again on pushes to main that touch visual files; since 2026-07-28 every main push had skipped them. (Dry runs: replay of run 47827977417 finds 23 changed files and runs VRT; a CHANGELOG-only push still skips.)
- #348: CI on `main` is green again. (Run 48853553431 concluded success.)
- #92: The rule-file write gate needs no new mechanism: its diff is now produced from a scratchpad copy, not the file (02599e2c).
- #358: `/st-release` asks once, at a single release review that links the drafted CHANGELOG entry and release notes, instead of at five gates, and `/st-ship` publishes the GitHub Release after CI passes without asking; Chromatic and push approvals are unchanged. (Release prompt v10, ship prompt v6; `/platform/governance` card and diagram updated; `pnpm test:smoke` 90 pass.)
- #156: Visual QA tables gain an Unverified status and an Evidence column, so a row about how a page looks passes only when a screenshot shows it; `pnpm vqa:screenshots` saves light and dark PNGs for the reviewer to open. (Re-run on #147's vspec without screenshots: both breadcrumb rows flagged as Blockers, no vspec row passed from code alone.)
- #276: The axe accessibility gate now scans /library in grid and list layouts, in light and dark, so the sort toolbar and list layout are checked on every smoke run. (`pnpm test:smoke` 90 pass, 4 new /library scans with no violations.)
- #294: Confirmed the edge-function tests (routeStatus, consentRegion) run in `pnpm --filter web test:unit`; the glob landed in 548e4917 (ST-310). (A deliberately broken assertion in each file failed the command, exit 1; restored, 93 pass.)
- #320: /st-red-pen runs every review at a strictness level (articles and case studies strict, nodes standard, glossary and page copy lenient) and blocks a Sanity sync below that level's structure bar; stances are counted, not fact-checked, and story-bank claims count as verified. (Eval 6 passed 7 of 7.)
- #315: A two-weekly code sweep (/simplify then /security-review, one package in rotation) now runs, and /st-morning says when one is due; the first two runs fixed 21 small issues in apps/web lib and components, including a duplicated duotone filter and card bodies that remounted on every render. (Sweep trailers on 458a17de and 2d757b64; 0 security findings; smoke 86 passed.)
- #332: The content validator no longer flags working nav links or SEO titles the site writes itself, and each ship now fixes small batches of content warnings or files them to an issue. (pnpm validate:content: 207 warnings to 106; liveness probes 62 live.)
- #298: The draft sync check now compares a hero's eyebrow and subtitle, so a Studio edit to either stops the sync instead of passing unseen. (pnpm test:export-draft: 11 pass; the new probe fails on the old renderer.)
- #297: Before a new writing round, the write pipeline reads the piece's post-mortems and stops on an unfinished must-have fix that covers the round's work. (Mock round on #116: finds 3 post-mortems and the #287 status-claims fix.)
- #217: CI now runs the content validator on every push, so a duplicate slug, an archive page with no valid content types, or an image with no alt text fails the build instead of going unnoticed. (validate:content --no-token: exit 0, 0 errors, 2.45s; liveness probes 60 live, 0 inert.)
- #330: The Sugartown MCP server's tools return what their names promise: the current epic comes from the project board, rules and field deprecations are read from their source files, schemas resolve shared fields across documents, objects and sections, tokens come from tokens.json with light-theme values, and components are found in every layer. (pnpm --filter @sugartown/mcp-server test: 32 pass, now run in CI; get_epic() returned Backlog epic ST-321, now #330.)
- #245: The filter validator now fetches with the site's own archive and facet queries instead of copies that had drifted, so it judges what the site actually loads. (pnpm validate:filters: 23 `[object Object]` lines to 0; liveness probe "fetches with the app's queries" goes inert on three plants.)
- #377: Four smoke specs (Accordion states in light and dark, forced colours, internal-link crawl) no longer time out waiting for network idle on pages with the Figma embed, and the Chromatic and Storybook a11y CI jobs run on Node 22 (Storybook 11 needs 22.12+). (`pnpm exec playwright test` on the three spec files 27 pass; CI run 49858578569 concluded success; the Studio Function tests job runs only stamp-updated-at and redirect-drafter until #382 fixes four stamp-ai-image tests on Linux.)

---

## [0.42.0] — 2026-12-06

Measured and dated stats on /platform, a Code health section, code review and CI budgets, image provenance stamping, TL;DR fields, archive sorting, region-aware analytics, and accessibility fixes across governance, tables and Storybook. Aggregates everything since v0.41.0.

### apps/web

#### Added
- /platform/governance has a Code health section: review coverage and findings, unit test files, smoke specs, high and critical vulnerabilities, entry bundle and unused code, each with its measurement date. (ST-316)
- Articles, nodes, case studies and pages show a TL;DR as one labelled block after the metadata card. (#292)
- Every archive (/library, /nodes, /articles, /case-studies, /releases) has a Sort by control for Published, Updated or Alphabetical, kept in the URL; list view gains a column header and cards show a PUB or UPD date. (ST-275; 8 sort unit tests)
- Glossary term pages gain an AI Attribution row. (SUG-177)

#### Changed
- /platform stats are measured, dated and scoped: speed tiles show lab LCP, CLS and TBT from the daily Lighthouse run, Desktop shows its own scores, vulnerabilities count the site's production dependencies (30, was 428 for the whole monorepo), epics shipped counts epics only (119), and the release diagram shows 5 gates. (#309)
- Google Analytics counts visitors outside the EU, EEA, UK and Switzerland by default, with "Cookie settings" as the opt-out; inside those regions the banner still asks first. (#293; 33 unit tests)
- Footer, ledger and list dividers follow three line tiers, so dividers that were invisible on the page canvas now show. (SUG-177)
- The /platform design system card names Cormorant Garamond instead of EB Garamond. (#282)

#### Fixed
- /platform/governance passes colour contrast in both themes. (#271; axe 0 nodes, was 19 light and 25 dark)
- The governance roadmap scrolls by keyboard, and registry schema-object links use the text-safe brand colour. (#272)
- Wide tables anywhere on the site scroll by keyboard while they overflow; retired registry rows use muted grey text instead of a fade that failed contrast. (#307)
- Hover effects apply only on devices that can hover, so a tap on a phone no longer leaves them stuck. (#267; 159 rules in 53 stylesheets)

### apps/studio

#### Added
- Articles, nodes, case studies and pages have a TL;DR field. (#292)
- Switching AI-Generated on asks to confirm, then a Sanity Function stamps the image on the draft: a visible IBM Plex Mono mark and IPTC metadata. (#204)

#### Changed
- Studio lists show the hero heading where it differs from the title, now labelled "Title (search and browser tab)"; search titles cut on a whole word within 60 characters; the TL;DR warns above 400 characters. (#306)
- `publishedAt` fields say to reset the date when a rewrite goes live. (ST-275)

### packages/design-system

#### Added
- Inset component for labelled side content such as the TL;DR. (#292)

#### Removed
- **Breaking:** Blockquote is replaced by Inset. (#292)

#### Fixed
- Pink text, Callout tip and warn, Card next step, CodeBlock labels, Swatch and Chip labels meet 4.5:1 contrast in both themes. (#270)
- Grid columns fit a container narrower than columns × 200px, so a Grid beside the Platform sidebar no longer overflows at mid widths. (ST-316)

### apps/storybook

#### Fixed
- Docs pages and story files pass the colour-contrast gate in both themes, and the a11y gate runs with no `todo` entries left. (#246, #270; 780 of 780 pass)

### Sanity production data

- "Seven Steps I Run Before Choosing a Composable Platform" is live, with five new glossary terms (TCO, POC, PIM, RFP, MVP) and a PXM architecture diagram on the PIM term. (#119)
- The AI Illustration Review node is live. (#116)
- The table authoring article has a December 2026 update. (#305)
- All 42 AI images on the site are stamped and published. (#204; 81 of 81 copies pass `stamp.py --verify`)
- 67 documents republished with hero whitespace, "B00p" and ignored SEO titles cleaned. (#306)
- 25 existing TL;DRs moved into the new field as drafts. (#292)

### Other

- CI fails when the entry bundle exceeds its budget (201.1 of 211.2 KB gzipped) or a high or critical vulnerability reaches the site's production dependencies (now 0); knip reports unused code, advisory until 2027-01-04; Dependabot opens one grouped update a month. (#314)
- Every issue and every ship gets a `/code-review`, recorded as a `Reviewed:` trailer; `pnpm check:reviewed` lists code commits no review covers. (#313)
- knip findings fall from 196 to 95: 37 dead files go, along with unused queries, helpers and packages. (#319)
- `validate:content` runs to the end again. (#303)
- `validate:content` checks every image's alt text and caption; a ship stops on a live image with no alt text. (#284)
- The axe gate scans /platform and /platform/governance in both themes. (#189)
- A status claim in content, docs or commits names the check that produced it. (#287)
- `/st-red-pen` reads the rendered page cold, treats ✅ and "approved" as claims to check, and has a Structure findings tier. (#288; eval 9 of 9, was 3 of 9)
- `/st-update-cwv` is retired. (#309)
- `collab-time --check` reports a stored collaboration-time figure that has drifted. (#218)
- Three unread legacy token JSON files are removed. (#283)
- A stale axe allowlist entry is removed. (#171)
- Vspecs live in numbered drafts folders with their Before images. (#281)
- The CLAUDE.md header names the shipped fonts. (#277)
- The AI ethics brief no longer says no image is flagged. (#226)
- A CMS comparison board (AEM, Contentful, Storyblok, Sanity) with a sourced claim table; not published. (ST-177; 132 claim rows)

---

## [0.41.0] — 2026-11-24

Interaction states across the design system, inbound-visibility work (prerendered structured data, real 404, redirects), contrast and accessibility fixes, Storybook accessibility and interaction testing, and CI and validator hardening. Aggregates everything since v0.40.0.

### apps/web

#### Added
- Pressed state on links, rows, accordions and form fields; hover added where it was missing (Accordion in light, form fields); the open accordion item gets a pink rule. (#252)
- Tags, badges, buttons, icon buttons and segmented controls share one interaction set: pressed look, soft hover glow, solid selected fill that holds on hover, and the design-system focus ring. (#251)
- Hover and pressed show as a system-colour outline in forced-colours mode; the linked Tile gets pressed and focus states. (#262, #264)
- /about carries ProfilePage with `mainEntity`; article, node, case study, release, page, person, glossary and series routes are prerendered (197 snapshots, was 98). (#82)
- Project and tool pages carry their own JSON-LD and are prerendered, with thin tool pages noindexed in the HTML. (#83, #212)
- Every prerendered page carries og:image (share image, else hero, else site default, cropped to 1200x630); AI-flagged share images serve their stamped copy. (#239)
- Homepage and the six archive pages carry title, description and canonical in the HTML. (#256)
- Tag pages with three or more posts carry their content in the HTML. (#257)
- A citation typed as [N] in a table cell renders as a linked pill to its note. (#221)

#### Changed
- Three hover colours that failed contrast now underline in pink. (#252)
- The knowledge-graph filter strip and the grid, list and graph view toggle use design-system components instead of their own copies. (#251)
- Contents-strip and archive filter chips, people avatar, Core Web Vitals grid and release badges render shared components; chips take the standard chip look (normal case, ink when open). (#228)
- Headings, mono labels and focus rings each have one definition; on phones h3 is 22.4px, was 18px; Card status labels render semibold. (#227)
- Homepage tile labels and the 404 "Back to home" link are maroon, not hot pink (3.46:1 and 3.23:1 before, 5.47:1 after). (#172)
- Dark-theme brand text is pink-400 (5.2:1, was 4.45:1); the unused legacy light theme is removed. (#171)
- Muted dark-theme label text meets 4.5:1 (about 7:1 now). (#187)
- Next and previous titles meet 4.5:1: maroon in light, lighter pink in dark. (#184)
- The Case filter chip on the knowledge graph uses the neutral chip look in dark Pink Moon. (#170)
- Glossary links expose their dotted underline to assistive checks. (#185)
- /about: active nav item is maroon, bio intro is a paragraph, inline and gallery images open from a real button; /about is in the axe smoke routes. (#165)
- Carousel slide dots are 24px tap targets with the 10px ring drawn inside; dots sit 6px further apart. (#247)
- The footnote zone is a labelled section; the deprecated `doc-endnote` and `doc-endnotes` roles are gone. (#164, #84)
- Headers and pre-header paint with the page, and the footer waits below the fold until content arrives (mobile CLS on the homepage 0.21 to 0.001). (#236)
- The homepage shows content and hero image without waiting for the Sanity query (mobile LCP 4.75-5.17s to 2.75-2.78s). (#235)
- The homepage loads lighter on phones: route code loads on visit, fonts no longer block first paint, hero image is phone-sized and fetched first. (#213)
- A span carrying both a link and a glossary term renders one anchor. (#143)
- Contents button sits directly under the header at every scroll position below desktop width. (#266)
- /home redirects to the homepage. (#255)
- Unknown URLs return a real 404 instead of 200. (#256)
- Tag pages under three posts are noindex and out of the sitemap; two old roadmap URLs redirect. (#257)
- Structured data on About and article pages: email removed from profile links, alternate names added, image on articles and case studies, /services no longer typed as a profile page. (#258)
- 186 legacy WordPress redirects now point at real pages or the tag and article archives. (#249)
- llms.txt follows the llmstxt.org format and the footnote zone passes the accessibility-tree audit. (#84)
- An AI image on two articles and the showcase page is redacted in Sugartown pink; every use carries the AI badge, descriptive alt text and stamped copies. (#225)

#### Removed
- Five status colour pairs that failed contrast: the draft, designing, testing and exploring status tokens and one unused text colour (654 tokens to 641). (#169)

### apps/studio

#### Changed
- Archive page settings moved out of the "coming soon" tab into Content, Filtering and a new Display tab; dead legacy fields labelled or removed; /releases opens as a list. (#210)
- The tool description field says it is public reader copy; editor-only "Tag when…" sentences removed from Contentful, Sanity and Vercel. (#211)
- Tag schema comments point at the live tag list and the write pipeline rule. (#174)

#### Fixed
- The CLI default dataset is `production` instead of one that does not exist. (#259)

### packages/design-system

#### Added
- Pressed, hover and open states for links, rows, disclosures and fields; forced-colours outlines; Tile pressed and focus states. (#252, #262, #264)

### apps/storybook

#### Added
- Every story is checked for accessibility in both Pink Moon themes on each CI run; known failures are listed (49, tracked in #246). (#50 Phase 2)
- 17 interaction tests on 10 components and a per-component coverage table in each CI job summary. (#50 Phases 1 and 3)

#### Fixed
- The Storybook accessibility job builds the design system first, so CI on main is green on a fresh checkout. (#248)

### Tooling and process

- `validate:states` runs on every commit; `validate:vspec-contrast` measures a vspec's colour pairs in both themes. (#263)
- CI installs Playwright browsers before the liveness probes, so the `validate:vspec-contrast` probe runs. (CI run 45437236840)
- Liveness probes grow from 17 to 39 gates, covering the five Sanity-backed validators. (#93)
- The archive filter gate checks the filter code the site runs, and a probe fails if a copy returns. (#216)
- `validate:content` flags nested anchors, a typed [N] in body text and a citation number with no note; `validate:tokens` fails a hand-typed heading, label or focus-ring copy. (#143, #221, #227)
- The wip mirror hook recovers after a second machine moves the day's ref. (#215)
- `pnpm export:draft new | export | check` for content working drafts. (#224)
- The Netlify build hook URL is out of the public repo; the leaked hook is deleted and replaced. (#240)
- Vspecs start from one template with a light and dark toggle; epic Phases carry a Gate (ST-202). The design-reviewer finds ST- vspecs. (#209)
- Audits and verdicts recorded: style-cluster drift (#68), chip and toggle states (#250), sidebar states (#261), ST-95 and ST-100 kill criteria (#134, #222).

### Content

- "I Automated the Pipeline" (Career Engineering part 2) published. (#162)

---

## [0.40.0] — 2026-11-06

Image carousel and lightbox rework across every gallery layout, the full resume on the CV / Resume page, and a release completeness check. Aggregates everything in `[Unreleased]` since v0.39.0.

### apps/web

#### Added
- Opening a carousel image shows a lightbox with next and previous across every slide and a "Read" link on linked slides, and the carousel follows where the lightbox stopped. (ST-205)
- Grid and masonry galleries open every image in the lightbox, and a linked image shows its "Read" link there instead of opening a new tab. (#208)

#### Fixed
- The image carousel has visible arrows, advances on a click of the peeking slide instead of opening its post, and has captions that pass contrast. (ST-201)
- The lightbox "Read" link is lime on light and dark pages, because the lightbox now carries the dark theme. (#207)
- Dark-mode article filter counts meet the contrast minimum, clearing the red axe check on `/articles`. (#203)

### packages/design-system

#### Changed
- Dark-theme token values now also apply to any element marked dark, so a dark surface inside a light page resets every token. (#207)

### Sanity production data

- The CV / Resume page carries the full six-page resume with a new hero and no phone number. (ST-193)

### Other

- `pnpm check:release` flags a release with steps left undone, and `/ship` reports "incomplete" until they are done. (#191)
- The ship prompt picks the right release tag, no longer stops early on a release-landing run, bounds the milestone window, and lists branch cleanup instead of deleting. (#192)
- Related issues for a release come from GitHub's "Relates to" field, replacing three fuzzy tests. (commit `63e7fd65`)
- The project export update ran after v0.39.0 and swapped in the release notes. (#190)
- The CV / Resume draft text is updated to resume r23 across the summary and roles. (docs)

---

## [0.39.0] — 2026-11-02

Axe and link coverage widened to eight routes in both themes, and a PRD-to-epic skill chain with a project export. Aggregates everything in `[Unreleased]` since v0.38.0.

### Other

- The axe gate runs all 8 routes in light and dark (16 tests) and fails if the dark theme did not apply (#186). (local `pnpm test:smoke`: 28 passed)
- Smoke runs axe and the link crawl on the first case study, node and glossary term from each archive, and the crawler resolves same-page anchors (ST-166). (local `pnpm test:smoke`: 19 passed; CI run 41447469534: success)
- Three accessibility findings are filed and allowlisted in the axe gate (#184, #185, #187).
- Four new skills chain human PRD, AI PRD, prototype, FSD and epic: `/sugartown-prd-ai-writer`, `/sugartown-fsd-writer`, `/sugartown-prototype-writer`, `/sugartown-project-export`; run once end to end on #166.
- `/sugartown-project-export` packages a project's documents into a share folder with README, glossary and manifest; update mode adds changes, shipping release notes and linked issues; `docs/conventions/project-artifacts.md` lists where each artifact lives.
- `/release` prompt v8: each release note ends with an "Issues in this release" list, and the v0.36.0 to v0.38.0 notes are backfilled.

---

## [0.38.0] — 2026-10-31

AI image labelling end to end (on-site label, stamped file copies, cards, gallery, lightbox and share images), the label rebuilt as a Chip-based `MediaLabel`, contrast and link test gates, and a diagram drift check. Aggregates everything in `[Unreleased]` since v0.37.0.

### apps/web

#### Added
- Images flagged AI-generated show an "AI-generated" label lower-left on body images, the detail-page hero, card-builder thumbnails, gallery images and the lightbox, with the tool name on hover (SUG-178, ST-179, ST-181, #180).
- Flagged images and share images (og:image) are served from stamped copies that carry the baked mark and IPTC metadata, because the Sanity image CDN strips embedded metadata (ST-178, ST-181).

#### Changed
- Current-release links (footer, hero stat rail, governance tile) and each version in the governance page's recent releases open that version's release note.
- Preheader banner is pink-600 with white text, 4.80:1 instead of 3.62:1 (#163).

#### Fixed
- The lightbox sizes images from their dimensions, so SVG diagrams fill the view instead of rendering at about 258 x 150 (#180).

### apps/studio

#### Added
- Inline, hero, card-builder, gallery and share images gain AI-Generated, AI Tool, AI Tool Version and Stamped copies fields, with a warning when an AI image has no stamped copies; the tool list covers ChatGPT, Claude, Claude Code, Gemini, Adobe Firefly, Photoshop Generative Fill, Canva AI, Microsoft Copilot and Stable Diffusion (SUG-178, ST-178, ST-179, ST-181).

#### Changed
- The AI-Generated field description links the rule for when an image counts as AI-generated (#180).

### packages/design-system

#### Added
- `MediaLabel`: a label laid over an image, with width tiers and an expandable detail, built on Chip (ST-181, ST-183).
- Chip `tone="inverse"` and `size="fluid"` (ST-181).

#### Changed
- **Breaking:** `AiLabel` is removed; Media takes `label` instead of `aiGenerated` and `aiTool`, and Card takes `thumbnailLabel` instead of `thumbnailAiGenerated`. The AI wording now comes from the caller (ST-183). No rendered change.
- Neutral chip borders reach 3:1 non-text contrast in light and dark Pink Moon (SUG-164; light 3.20:1, dark 4.91:1).

#### Fixed
- Responsive tables show each column name above its value on a phone, where the header row was hidden and cells were unlabelled (#175).

### apps/storybook

#### Changed
- AiLabel's 17 stories became 4 multi-case MediaLabel stories; Chip gains one `FluidInverse` story (ST-181, ST-183).

### Sanity production data

- Article "Bait and Switch, or Just a Bug" published, then republished after a second red-pen pass with links from the K'snag, ATS and Funnel glossary terms; ATS and Funnel added (ST-173, #176).
- `/ai-ethics` Principle 13 states Article 50's duties as the sources read; changelog entries for 2026-10-30 and 2026-10-31 (ST-181).
- Case study "Sugartown: The Platform Is the Portfolio" diagrams replaced with the corrected sources, legends out of the label corner, tool recorded on all three (#180).

### Other

- Smoke tests run axe on five routes and crawl 294 internal links; a weekly workflow checks outbound links; Lighthouse accessibility below 0.9 fails the stats run (ST-159).
- `pnpm validate:contrast` fails CI when a token colour pair drops below WCAG 2.2 AA; 25 existing failures allowlisted (#160).
- `scripts/ai-provenance/stamp.py` stamps sized and share copies with the mark and IPTC metadata, and suggests the tool from a file's metadata (ST-178, ST-181; 21 tests).
- `pnpm validate:diagram-assets` checks that published diagrams match their committed sources (#182).
- Process rules from the 2026-10-31 post-mortem: existing-system check at start review, reuse and naming check at Phase 0, one story per variant, On Hold sweep in `/morning`, GROQ nested-match rule, diagram label corner.
- ST-95 liveness probes verdict is no; #96 and #97 cancelled; probes kept. ST-101 closed without per-group QA profiles.

---

## [0.37.0] — 2026-10-11

Pink Moon accessibility passes 1 and 2, the Release Note content type and `/releases` archive, cookie consent and `/code` landing page, and the cloud-run workflow. Aggregates everything in `[Unreleased]` since v0.36.0.

### apps/web

#### Added
- `/releases` archive and `/releases/<slug>` pages with Author and Type filters; Library lists release notes and v0.36.0's old URL redirects (#147).
- `/code` landing page and a consent-guarded `cta_click` GA4 event from every CMS button; `/github` redirects to it (#145).
- Glossary terms are one tab stop that opens its popover, and citation markers and notes are announced as citations with a back-link (#151).
- apps/web lints its 33 TypeScript files; the web-must-not-import-studio rule is proven live on `.tsx` (#86).

#### Changed
- Cookie consent banner is white with a strong edge in light theme and a brighter edge in dark, and no longer covers the footer's version and toolchain rows (#146).
- Content Terms rows show only glossary terms linked in the text; articles read inline terms from sections, so 11 live articles gain a Terms row (#136).
- `llms.txt` role now matches the resume and LinkedIn, with location, surname, profile link and review date (October 2026) corrected.

#### Fixed
- Prerendered article, node and case-study pages are written as `<slug>.html`, so canonical no-slash URLs answer 200 instead of a 301 (#127).
- Release note dates render on the right day and the archive honours its display style (#147).

### apps/studio

#### Added
- `releaseNote` document type (#147).
- `lint` and `typecheck` scripts, so `pnpm lint`, `pnpm typecheck`, pre-commit and CI cover Studio; 0 lint errors, 7 schema type errors fixed, schema unchanged (#85, #22).
- Subtle and Subtle Centered per-block rich-text styles (#135).

#### Removed
- `textSection` tone and align fields, replaced by the per-block styles (#135).
- Content-level `relatedTerms` field (#136).

### packages/design-system

#### Changed
- Pink is the one hot colour: small pink text on light is maroon, the primary button and accent table header use pink-600 with white labels, chips and the featured tag are neutral with a pink hover, status dots are pink with draft as a ring (#150).
- Inline code is maroon (light) and pink (dark), glossary terms are ink on a pale pink fill with a pink dotted underline, body links carry a thin pink underline (#151).
- Card status badges are the neutral chip with a pink dot, the dark card label row is a shade darker than the page, release-type badges and the imageless hero eyebrow pass contrast, and only weight 700 and above counts as bold for large text (#152).
- Callout banner text sits centred on its row (#146).
- All 144 raw `var(--st-*, value)` fallbacks removed from app and design-system CSS, no rendering change expected (#74).

#### Fixed
- ScoreRing follows a reduced-motion change mid-session and never counts up under reduced motion (#91).

### apps/storybook

#### Added
- Multi-line Callout and Banner stories (#146).

#### Fixed
- Controls now work on Table, Chip, SegmentedControl and Citation (#150).

### Sanity production data

- 17 release notes v0.20.0 to v0.36.0 drafted as backdated articles, then moved to the Release Note type; the other 16 moved in #147 after v0.36.0 was published as an article (#135, #140, #147).

### Other

- `validate:tokens` fails any raw `var(--st-*, value)` fallback of every value type (#74).
- Cloud runs launch with `/cloud-launch` and finish with `/handback`; a read-only reviewer checks every cloud branch; the procedure gains a starting-branch rule, schema guard and first-run corrections (#144, #141, #142).
- Seven dead `pnpm validate:*` allowlist entries and 17 links to retired `governance-coverage.md` removed (#133).

---

## [0.36.0] — 2026-09-19

Cookie consent for Google Analytics, a WCAG AA fix for Callout banners, the epic lifecycle made
one checked loop, Linear retired, and multi-repo operations.

### apps/web

#### Added
- Cookie consent for Google Analytics: Consent Mode v2 defaults to denied, GA loads only after
  accept via `src/lib/consent.js`; prerendered pages now load GA post-consent too (#128). SUG-202 (#65).

#### Fixed
- `Header.jsx`/`Footer.jsx` linted again after 7 months on the ESLint ignore list; 0 findings.

### packages/design-system

#### Added
- Callout: optional `role`/`ariaLabel` props (consent bar uses `role="region"`). SUG-202 (#65).

#### Fixed
- Callout banner label moved off pink (2.85:1, below AA) to `--st-color-text-brand` (4.82:1). SUG-202.

#### Changed
- Callout banner body fills the row; label stacks above it below 640px. SUG-202.

### apps/storybook

#### Added
- Regions/ConsentBanner stories (first visit, mobile); labelled-region Callout example. SUG-202.

### tooling

#### Added
- Epic lifecycle unified into one loop: start review, Phase 0 sign-off, required close-out review,
  post-ship checks read by `/ship`. ST-130 (#130).
- `scripts/check-epic-doc.js`: checks an epic doc against `docs/epic-template.md` at start; seven
  required sections plus a `Visual: yes | no` line. ST-129 (#129).
- Liveness probes (`pnpm validate:liveness-probes`): six file-based gates proven against deliberate
  violations, 13 gates covered total; wired into CI. ST-95, extended by ST-129/ST-130.
- `/new-tool`: files tooling work as an issue-only spec with eight required answers, including a
  kill criterion.
- `guard-ip-paths` hook: blocks any Read/Edit/Write/Glob/Grep/Bash into `cms-eval/bound/` or
  `resume-factory/private/`, registered at the user level. ST-110.
- Claude Code settings relayered: sugartown-specific `autoMode` moved into a tracked
  `.claude/settings.json`; curated 33-entry allowlist replaces 828 accreted local entries. ST-111.

#### Changed
- `CLAUDE.md` split from ~1000 to ~630 lines: 30 file-scoped sections moved into seven
  `.claude/rules/*.md` files that load on matching file reads. ST-112.
- `/sweep`: one command reporting every repo under `SUGARTOWN_DEV`, clearing stale git locks and
  pushing the three private repos on approval; never pushes `sugartown`. ST-108.
- `/ship --release` no longer costs two Netlify deploys — `/release`'s commit now rides out with
  the next `/ship` instead of pushing separately. ST-103.
- `/release` now tags its version-bump commit; `/ship` pushes the tag, creates/closes a GitHub
  milestone, and offers to publish a GitHub Release from that version's CHANGELOG section. #107.
- Linear retired as issue tracker; GitHub Issues + project 1 is the only tracker. Stats collector
  reads GitHub Projects v2 instead of Linear. ST-117.
- `/morning` reads the wip mirror log and flags a failed mirror as unfinished business.

#### Fixed
- `/new-epic` now applies labels to created issues (previously gathered but never passed to GitHub).
- Wip mirror: fixed two silent failure modes (missing day-branch fetch, rebase double-firing). ST-109, ST-113.
- Wip mirror: fixed a race where a branch switch right after commit logged `OK` for a commit that
  never reached origin. ST-114.
- Wip mirror: now one ref per branch per day (`wip/<date>-<branch>`) instead of one ref per day,
  which lost same-day work on a second branch. ST-115.
- `docs/ai/README.md` and `docs/ai/skills-index.md` corrected: broken link, stale skill list, wrong
  gate count. ST-103.

### docs

#### Added
- Drafts audit: all 71 `docs/drafts/` files classified; 6 issues filed (#121–#126), 57 archived
  locally. ST-120 (#120).
- Brand mini manifesto; specs-tooling position review (2 gaps filed).

#### Changed
- Todo backlog re-verified against the repo (9 issues rewritten, dead Linear links removed).
- Issue status rules clarified for directly-executed issues and default assignee.
- Instructions written for Bex now follow the shared human-instruction-style convention.
- Data-handling note v1.1 records consent-gated analytics. SUG-202.

---

## [0.35.0] — 2026-08-21

Dev-server boot time, a silent security-stats bug, an XSS risk decision, a CI flake, and the
epic close-out process consolidated into `/ship --release`.

### apps/web

#### Fixed
- Dev-server cold boot cut from 95.4s to 7.4s: the stats collector's blocking `pnpm audit` call
  rewritten with `spawn`/`detached: true` and a process-group kill.
- Security stats had silently reported zero vulnerabilities (real count: 211) since pnpm 9.1.0
  changed its audit output format; parser now tries a whole-output parse first.

#### Changed
- `htmlSection`'s script-execution path documented as an accepted risk rather than sanitized,
  after auditing all 6 documents / 11 instances that use it (one real `<script>` tag, a trusted
  Vimeo embed).

### apps/contentful-poc

#### Fixed
- CI type-check flake (duplicate `@types/react` resolution) fixed with a `pnpm.overrides`
  selector scoped to `contentful-poc`.

### Other

#### Changed
- Epic close-out consolidated into `/ship --release`, run live for the first time; `Done`/`Shipped`
  split now applied to itself. `linearRoadmap`'s `shipped` bucket renamed to `completed` (had zero
  consumers).

---

## [0.34.0] — 2026-08-19

Governance post-mortem rules, the Linear→GitHub tracker migration trial, and the epic close-out
consolidated into one ship command. Aggregates v0.33.1 (the patch mini-release since the last
MINOR).

### docs

#### Added
- Six governance post-mortem rules applied to `CLAUDE.md` and `docs/epic-template.md`'s
  Pre-Execution gate (name the reader before building the writer; a guard is never widened to fit
  a breach; a register is generated or it does not exist; and three more). ST-98.
- Rule-file followability walkthrough made mandatory before any commit to a rule-defining file. ST-99.

#### Changed
- Tracker writes moved to GitHub only for a trial through 2026-09-09: 58 issues migrated to GitHub
  Projects, the Linear board cleared; new epics keyed as `ST-{n}`.
- Epic lifecycle split into `Done` (committed, local smoke green) and `Shipped` (on `origin/main`,
  CI green), closing the gap where closed epics sat disk-only.

### tooling

#### Added
- `/ship --release`: consolidates the twelve-step close-out sequence into one command — pushes
  once, verifies deploy and CI, transitions `Done` → `Shipped`, and with `--release` invokes `/release`.
- `post-commit` hook mirrors every commit to a remote `wip/<date>` branch automatically, at no
  Netlify cost.

#### Removed
- `/eod` and `/mini-release` retired, consolidated into `/ship --release`.

#### Fixed
- `linearRoadmap`'s `shipped` bucket renamed to `completed` (bucketed Linear's own state, not
  deploy status; had zero consumers).

---

## [0.33.0] — 2026-08-15

Governance layer built and withdrawn, WordPress ID migration, and the retirement of the
backlog priority stack. Aggregates v0.32.1–v0.32.3.

> Entries marked **⊘ Withdrawn in this release** describe work that shipped in a
> 0.32.x patch and was removed again by SUG-284 before this release was cut. They are
> recorded because they happened, not because they exist. Nothing marked ⊘ is present
> on `main` at 0.33.0.

### apps/web

#### Fixed
- 110 published documents were invisible to unauthenticated readers for 158 days (Sanity read dots
  in `_id` as path segments); 111 ids migrated, 612 references rewritten atomically, verified at
  0 hidden docs / 0 dangling refs. INC-012. SUG-260.
- `collectLinear()` silently truncated at 250 issues with no pagination and dropped `triage`-state
  issues; now pages through the full set. SUG-262.

#### Changed
- `/platform/governance` no longer publishes the "30 checkpoints · 0 gaps" tally (undated,
  measurably false for 3 claims). SUG-256.
- **⊘ Withdrawn in this release.** The tally moved to `/platform/governance-draft`, then removed
  entirely by SUG-284.

### docs

#### Added
- User Story Decomposition: epics with more than 5 Scope items decompose into a scope-to-phase
  mapping in the epic doc. SUG-238.

#### Changed
- Sizing gate recalibrated: `>5 Scope items` is now the only decomposition trigger (`numbered
  phases` dropped — near-universal, so inoperative).
- Linear sub-issues withdrawn as the decomposition mechanism; one epic stays one Linear issue.
  SUG-277/278/279 cancelled.
- Backlog priority stack retired (`sugartown-backlog-priorities.md`, 499 lines, deleted); Linear is
  the single priority queue.
- Tier 1/2/3 gate model in `human-gate-conventions.md` retained deliberately for the Content Write
  Gate and Human-Publishes Rule. SUG-281.
- **⊘ Withdrawn in this release.** A CLAUDE.md gate-tiering note (Tier 2 default, Tier 3 for
  validators) removed by SUG-284; every count in it had been wrong. SUG-281.

#### Fixed
- `AUTOMATED CHECKS · 18` tile corrected from "enforced by code and pre-commit hooks" to "6 at
  pre-commit, rest CI-only" (measured). SUG-256.

### tooling

#### Removed
- The governance/verification-review layer built 2026-07-21 to 2026-08-13 removed wholesale:
  Tier 1/2/3 register machinery, the verification-review subagent, `control-register.md`,
  `rule-register.md`, `governance-coverage.md`, the doc-budget word cap, `validate:enforcement-liveness`,
  the SUG-268 governance data layer (zero consumers), and SUG-281's gate tiering. Moved to
  `zArchive/` via `git mv`, not deleted. SUG-284, superseding SUG-243/256/262/268/276/281/282.

#### Added
- 15 orphaned Linear issues backfilled with `docs/backlog/` stubs. SUG-262.
- `validate:urls`/`validate:filters`/`validate:taxonomy` classified as structurally unprobeable
  (they judge published Sanity documents, not repo files). AOP-0.
- **⊘ Withdrawn in this release.** `validate:epic-docs` CI check, `governance/source/` schema
  layer, two enforcement-liveness probes, and warn-gate CI annotations — all built, all removed by
  SUG-284.

---

## [0.32.0] — 2026-07-30

Enforcement liveness and instruction-surface governance. Aggregates v0.31.1–v0.31.2.

### apps/web

#### Changed
- `/platform/governance` no longer asserts "0 gaps". The published claim carries a liveness caveat until enforcement liveness is measured.
- `EntityDetailPageDocs` relocated from `apps/storybook` into `apps/web`, the app that owns it. `content-models.json` updated to match.
- Boundary ESLint config uses glob-free scope keys.

### apps/studio

#### Fixed
- Duplicate `description` keys in `seoMetadata`, `linkItem` and `navigation` meant the later key silently overwrote the earlier one, so stated validation limits never reached editors in Studio. Keys merged.

### packages/eslint-config

#### Changed
- `boundaries.js` replaced by `boundary-rules.js` and `boundaries-for.js`. Scope keys are now glob-free and shared across the ESLint v8/v9 config split.

#### Fixed
- All four architectural boundary rules now fire. Glob-matched overrides silently matched nothing, leaving the rules inert for 176 days while reporting as configured.

### packages/storybook-docs

#### Added
- New package holding shared Storybook doc helpers, so `apps/storybook` no longer reaches across package boundaries to reach them.

### apps/storybook

#### Changed
- Four doc helpers (`ArchiveGridDocs`, `ChipDocs`, `FilterBarDocs`, `docs`) removed and relocated to `packages/storybook-docs`.

#### Fixed
- Build-time globals frozen in `main.ts`. `__APP_VERSION__` was unfrozen, so every version bump produced a Chromatic diff on the Footer story with no visual change.

### packages/design-system

#### Changed
- Chip and PageHeader stories updated for the doc-helper relocation.

### packages/mcp-server

#### Fixed
- `sugartown_check_boundary` reported boundary status from rules as documented rather than as enforced, returning a pass where the ESLint config matched nothing. It now reports enforced behaviour.

### apps/contentful-poc

#### Fixed
- Lint errors resolved; `pnpm lint` exits 0 repo-wide.

### Other

#### Added
- `validate:enforcement-liveness` — probes gates against deliberately broken input to prove they fail, rather than confirming they exist. 13 gates proven live.
- `validate:controls` and a control register of every gate, validator, deploy path and published claim (25 rows), each naming its probe, its reader and its next-read date.
- `verification-reviewer` subagent, run before building any gate, validator, test, deploy path or published claim.
- `validate:doc-budget` — caps the session-loaded instruction surface at 20,150 words, measured across CLAUDE.md plus the `docs/conventions/` files it references. Wired into CI with a liveness probe.
- `ci-failure-alert.yml` — surfaces a red CI run on `main` via a rolling issue.
- `scripts/mttn.js` — computes Mean Time To Notice from the incident log.
- Rule register: all 60 CLAUDE.md rules given stable `RULE-NNN` IDs and classified by enforcement (54 `convention`, 6 `enforced-by-code`). Nine incident narratives moved out of CLAUDE.md and keyed by rule ID.
- Conventions added: instruction writing style, user story conventions, verification review.

#### Changed
- CLAUDE.md reduced from 907 to 811 lines and 12,855 to 10,331 words. The session-loaded surface fell from 21,757 to 18,906 words.
- Pre-commit lint scope widened; `lint`, `typecheck` and `build` now report every failing package instead of stopping at the first.

#### Fixed
- CI passed on `main` for the first time in the workflow's existence (run `30365991635`, 212 runs since 2026-02-20).

#### Removed
- Strikethrough convention for retired rules. Retired rules now live in the rule register with their IDs preserved.

---

## [0.31.0] — 2026-07-27

MCP server v1, GovernancePage accuracy pass, enforcement-visibility hardening, and workflow gate conversions. Aggregates v0.30.1–v0.30.10.

### packages/mcp-server

#### Added
- New package exposing 8 read-only MCP tools over stdio for repo-aware Claude Code sessions: `sugartown_get_schema`, `sugartown_get_tokens`, `sugartown_get_component`, `sugartown_check_boundary`, `sugartown_get_rule`, `sugartown_validate_field`, `sugartown_get_epic`, `sugartown_get_changelog`. `sugartown_get_gate_status` deferred to v2.

#### Fixed
- Corrected 3 of 6 governance rules exposed by `sugartown_get_rule` against live repo state rather than the original spec: `web-adapter-rule` marked retired (SUG-224 made `apps/web` consume `@sugartown/design-system` directly, reversing the original prohibition); `orient-before-acting` and `four-slug-queries` re-sourced to their actual current files instead of a stale CLAUDE.md citation.
- `packages/eslint-config/boundaries.js`'s architectural-boundary ESLint rules were never actually firing for any package under `pnpm lint`, due to glob-path anchoring resolving relative to the linting package's own config directory rather than repo root. Fixed locally for `packages/mcp-server` (rules redeclared in its own `.eslintrc.cjs`). The same defect remains unfixed for the other 3 boundary rules repo-wide — flagged as a follow-up, not fixed in this release.

### apps/web

#### Changed
- GovernancePage: 8-phase, layer-tagged workflow lifecycle diagram replaces the six-layer table; added a governance doc-index table mapping each phase to its governing doc and output artifact.
- GovernancePage: AI Governance Coverage tiles rewritten in plain language matching `outcomeItem`'s field intent; Release Process diagram gate numbering corrected to match the real 7-gate table.

### packages/design-system

#### Fixed
- Grid/Card/Columns/Metric CSS-module class lookups were silently missing in the built package (hyphenated class names vs. esbuild's camelCased compiled class map), dropping Grid's hairline dividers/accent rule, Card's variant styling, Columns' count/collapse layout, and Metric's trend colour. Renamed to camelCase with explicit lookup maps.

### apps/studio

#### Fixed
- `validate:schema-parity` now runs a real local-vs-deployed schema diff instead of an always-passing stub.
- Corrected a stale pre-rename `cardSection` title, `outcomeItem.ts`'s stale header comment, and `impactStatement`'s field description.

### Other

#### Added
- Playwright route smoke tests (homepage, archive, detail, taxonomy, 404) run against a built preview, wired into CI to block merge on red — first Playwright install in the repo.
- `validate:validators` meta-check catches unwired validators going forward.
- Monthly product-evidence loop reads real `stats.json` into a dated evidence block in the backlog priorities file.

#### Changed
- `validate:css-names` wired into pre-commit; `validate:taxonomy` wired into CI.
- Remaining human-gate skills (`/mini-release`, `/morning`, `/eod`, `/switch`, `/new-epic`, `/glossy`, `/chromatic`, `/update-cwv`, epic-template) converted to `AskUserQuestion`; approval gates added to `sugartown-prd-writer` and `sugartown-epic-writer`.
- Linear workflow status sync: Backlog/Todo/In Progress/Done transitions wired into epic lifecycle; backfilled 3 missing `blockedBy` relations, fixed 2 priority drifts.
- Phase 0 artifact renamed from "mock" to "vspec" across CLAUDE.md and convention/agent files; added a `docs/shipped/` durability rule and a prototype-fidelity trigger.
- Epic close-out now records a friction-line + three-strike retrospective trigger.

#### Fixed
- Priority-vocabulary drift fixed on 8 process-hardening epic docs.

---

## [0.30.0] — 2026-07-24

Design system consolidation: apps/web now consumes @sugartown/design-system directly, retiring the hand-synced mirror-component pattern. Aggregates v0.29.1–v0.29.6.

### apps/web

#### Changed
- apps/web now depends on `@sugartown/design-system` directly; 42/44 web-tree DS component copies replaced with direct package re-exports (26 pure mirrors, 5 router-seam conversions, 7 diverged components, 4 promoted primitives: Grid, PageHeader, SectionLabel, Sidebar). `SidebarNav` and `Tile` remain web-only (real app coupling, no package equivalent).
- `LinkProvider` mounted at the app root, supplying react-router's `Link` to the DS package's link seam.

#### Fixed
- `/dev/tables` debug page set to noindex.

### packages/design-system

#### Added
- `Card`, `Chip`, `Breadcrumb`, `IndexCell`, and `List` navigate through an injectable `LinkProvider` instead of hard-coded `<a href>`; falls back to `<a href>` when nothing is injected, and bypasses the injected component for external, protocol-relative, and fragment hrefs.
- `Breadcrumb`, `ButtonGroup`, and `IconButton` added to the package barrel (previously unimportable).
- `Button` gained an `href` prop with external-link `target`/`rel` handling (previously could not navigate at all).
- `Card` gained `children`, `footerChildren`, `thumbnailClassName`, and `thumbnailStyle` props.
- `Media` gained a `hotspot` prop; `parseOverlay`, `getOverlayStyles`, and `ensureSvgFilter` are now exported (previously internal-only).

#### Fixed
- 9 smaller drifted component CSS mirrors plus `Card` reconciled to byte-identical across `apps/web` and the package; `KNOWN_DRIFT` emptied from 11 entries to 0.
- `FilterBar` was missing its clear-all button/header.
- `CodeBlock`'s `showLineNumbers` prop was inert.
- `Breadcrumb` marked a still-linked trailing crumb `aria-current="page"`, announcing the wrong element as the current page on every detail page.
- `List` rows without an `href` were focusable links navigating nowhere.

#### Breaking
- `Callout` replaced with web's row-format design; the `icon` prop and `default` variant are removed. Affected the package's barrel export; 0 consumers at time of change.

### apps/storybook

#### Added
- Package stories added for `Accordion`, `Breadcrumb`, `ButtonGroup`, `Callout`, and `IconButton`.
- A dead-reference validator, catching undefined `styles.X` references and unused destructured props.

#### Fixed
- `__APP_VERSION__` frozen in `viteFinal` (previously re-resolved on every build, causing the Footer story to diff on every mini-release regardless of actual changes).
- Chromatic skip-gate now diffs against `origin/main` instead of `HEAD~1` — the old logic silently skipped VRT for an entire batch of changes whenever an epic's tip commit was docs-only.

### apps/contentful-poc

#### Changed
- Now navigates client-side via `next/link` injected into the DS link seam; no longer nests anchors inside `Card`.

### Other

- Added a 5-category human-response-gate taxonomy and an `AskUserQuestion` conversion standard (`docs/conventions/human-gate-conventions.md`); piloted on `/release` (7 gates) and `/red-pen` (batch multi-select approval).
- Fixed the `/glossy` skill's documented write shape, which had drifted from the deployed schema: `relatedTerms[]` no longer accepts tag/category/tool references (`glossaryTerm` only, since an earlier field split), and added missing revise + code-block paths.

---

## [0.29.0] — 2026-07-19

Glossary/taxonomy display fixes, case study schema cleanup, AI governance tooling, and the Rules & Tools Audit. Aggregates v0.28.1–v0.28.14.

### apps/web

#### Added
- §05 AI Governance Coverage block on `/platform/governance`
- Inline glossary linking on Services page card 4; card copy refresh (cards 1, 2, 4, 5)
- MarTech tool-type label
- `glossaryTermRef` annotation renders in `CardBuilderSection` body

#### Changed
- Glossary chips prefer `abbreviation` over full `term` (MetadataCard Terms row, GlossaryTermPage Related Terms); Option E inline-term treatment — annotation trigger takes the lime/pink pill, inline `code` recolored to a recessive seafoam treatment site-wide
- Same-origin absolute URLs normalize to relative SPA paths (`toInternalPath()` in `linkUtils.js`), so internal nav routes client-side instead of full-reloading
- Consolidated the case study challenge block to a single `calloutSection` path; extracted shared `getSidebarRowStart()`

#### Fixed
- `/categories/:slug` no longer falsely reports "no content" for categories only referenced by glossary terms — dedicated `glossaryTermsByCategoryQuery` surfaces them in a "Glossary Terms" section
- `/glossary` archive filter chips gained `colorHex` dots + description reveal
- All 4 `calloutSection` GROQ projections (article/node/page/caseStudy) now resolve `glossaryTermRef` — 4 previously-inert Challenge-callout tags on "Sugartown: The Platform Is the Portfolio" render as working links
- `cardSection` outcome tiles were rendering blank on all 7 case studies — `items[]` had been orphaned to the renamed `statTileSection` since SUG-151
- Gallery thumbnail radius mismatch across image/duotone/scrim/galleryItem clips
- Mermaid diagrams not rendering on design-system, monorepo, and governance pages
- 2 diagram-rendering bugs: missing explicit width/height on case-study SVGs; `&nbsp;` entities replaced with positioned text in the AI-governance legend diagram

### apps/studio

#### Added
- `citationRef` annotation added to `summaryPortableText`
- `glossaryTermRef` annotation added to `cardBuilderItem` body
- MarTech tool-type option
- `page.ts` `relatedTerms`/`related` fields (schema-only, no rendering wired yet)
- Field char/count limits surfaced in schema support text

#### Changed
- `page.ts` `categories`/`tags` unhidden

#### Removed
- Dead legacy fields (`keyQuestions[]`, `outcomes[]`, `challengeSummary`) retired from the `caseStudy` schema, replaced by the consolidated `calloutSection` path

#### Fixed
- Investigated a claimed `citationRef` footnote-lock in `sections[].content` — not reproducible under either well-formed or malformed test conditions; corrected the unverified CLAUDE.md claim that originated it; no schema change needed

### packages/design-system

#### Added
- `--st-posture-{strong,partial,inherited,na}` semantic tokens with dark-pink-moon overrides
- `--st-glossary-annotation-*` tokens; `--st-code-inline-*` reassigned for the recessive seafoam treatment

### apps/storybook

#### Added
- `validate:style-mirror` now diffs DS component `.module.css` mirrors (pass 2); allowlist ratchet blocks new/regressed drift; 11 pre-existing drifts grandfathered on `KNOWN_DRIFT`

#### Changed
- Chromatic story-count audit closed — 39→19 stories across Callout, StatCard, ScoreRing, FilterBar, Accordion, PageSections
- Callout `default`/`info` variant merge (content migration + schema)

#### Fixed
- Callout body/label vertical-centering
- Pinkmoon theme rebuilds not triggering on `apps/web/src/components/` changes
- CI: bumped `.nvmrc` to 20.19.0 (Storybook 9 requires Node 20.19+ or 22.12+)

### Sanity production data

- Tool Taxonomy Metadata & Logo Backfill — 50/60 tools now have description + url + logo live (4 original + 30 simple-icons matches + 16 individually-sourced); 2-tool scoping gap flagged (Celum, ChatGPT (Canvas))
- 4 AI-governance glossary terms published (NIST AI RMF, ISO/IEC 42001, Model Card, Policy-as-Code)
- 6 documents migrated from three inconsistent orphaned Portable Text markDef types to canonical `glossaryTermRef`

### Other

- Extracted write-time rules duplicated across write-node/write-blog/write-casestudy/glossy prompts into a shared `docs/write-pipeline-prompt.md`; verified metadata reference field matrix
- `docs/ai/` added (agentic-caucus methodology, failure modes, skills index, README); `docs/workflows/` created; `Title — Subtitle` heading exception added to the em-dash rule
- Read-only design-reviewer VQA subagent added, producing Match/Drift/Missing tables in a fresh context
- `/red-pen` editorial review skill added, plus show-don't-tell/theme-discipline self-checks and length/appeal gates in the write-* skills
- `/write-casestudy` authoring skill added
- Rules & Tools Audit runbook stood up; calibration run 1 executed full-corpus — 24 mechanical staleness findings and 15 gate-efficacy dispositions applied (Taxonomy pre-flight merged into Atomic Reuse Gate; Atomic Reuse Gate scoped down to schema objects + utilities; 3 retirements: orphaned `storybook-docs` skill, stale root token-validator duplicate, orphaned Lit/Shadow-DOM doc); contradiction sweep clean; 154 of 184 shipped docs archived to `zArchive/2026/`; priority-stack header capped

---

## [0.28.0] — 2026-06-23

Taxonomy surface expansion, Chromatic optimisation, Contentful POC Stage 1, and DS
multi-brand theming. Aggregates v0.27.2–v0.27.11.

### apps/web

#### Added
- MetadataCard glossary Terms row: two-source merge of inline PT markDefs
  (auto-extracted from body) and explicit `relatedTerms[]` array, deduped by `_id`;
  Terms+Tags rendered as `chipRowPair` grid mirroring the existing Tools|Category pair;
  chip label names link to archive indexes (`/glossary`, `/tags`, `/tools`,
  `/categories`) (SUG-193)

#### Changed
- Content taxonomy audit complete — glossary term-linking across 14/15 articles,
  52/53 nodes, 39/65 terms; structured taxonomy sweep (zero field gaps across 75 docs);
  author field backfill confirmed (SUG-189)

#### Fixed
- GSC crawled-not-indexed: `robots.txt` blocks `/*?*` filter URLs; thin-content
  `noindex` threshold on taxonomy/tool archive pages (`MIN_INDEXABLE_ITEMS=3`);
  broken `/gem/` link fixed in Sanity (SUG-184)
- `/people/beehead` → `/people/bex` 301 redirect added
- SiteGraphPage white screen on Knowledge Graph node click — `Link` was used at
  lines 316 and 383 but missing from the `react-router-dom` import
- Prerendered pages rendering with partial dark mode — theme-init script was absent
  from prerendered route HTML
- Vercel ignore script: switched to `VERCEL_GIT_*_SHA` env vars; contentful-poc
  build now skips when no relevant files changed

### apps/studio

#### Added
- `relatedTerms[]` (array of `glossaryTerm` references) added to `article`, `node`,
  and `caseStudy` schemas; deployed to production (SUG-193)
- `glossaryTerm` schema: `relatedTerms` narrowed to glossaryTerm-only refs;
  `relatedTags` and `relatedTools` fields added; `SyncRelatedAction` triggers
  bidirectional related-field sync on publish; 39-doc backfill applied (SUG-186)
- `project` schema: Assigned content panel via `defineIncomingReferenceDecoration`;
  Referenced by view pane added (SUG-180)

### packages/design-system

#### Changed
- `theme.pink-moon.css` attribute selectors changed from `=` to `~=`
  (includes-word) to support additive `data-theme` values (SUG-180)
- `theme.shop.css` added to both style dirs (`apps/web` and `packages/design-system`);
  `validate:style-mirror` extended to check 6 files (SUG-180)

#### Fixed
- Unused React imports removed across DS components (TS6133); `cloneElement` cast to
  `ReactElement<any>` for aria prop compatibility (TS2769)

### apps/storybook

#### Added
- `chromatic-conventions.md` authored documenting snapshot budget rules (SUG-191)

#### Changed
- TurboSnap (`--only-changed`) enabled to reduce Chromatic snapshot consumption (SUG-191)
- CI skip gate added; `disableSnapshot` applied to all docs stories (SUG-191)
- Story count reduced to ≤4 per component on: Hero, PageSidebar, SidebarNav, Chip,
  Media, Grid, DescriptionList, Button, CodeBlock, Avatar (SUG-191)

### Other (apps/contentful-poc)

#### Added
- SiteHeader + SiteFooter Next.js adapters wired to Contentful nav data;
  `normalizeSiteSettings` flattening layer (SUG-179)
- 4 Contentful content types added (navigationItem, navigationMenu, socialLink,
  ctaButton); siteSettings extended with 12 nav/footer/SEO fields; homepage entry
  seeded; TypeScript types updated (SUG-188)
- Vercel Speed Insights added

#### Changed
- Shop amber theme applied (`data-theme="light-pink-moon light-shop"`) (SUG-180)

#### Fixed
- `suppressHydrationWarning` added to `<html>`; stale localStorage theme cleared on
  load to prevent theme flash

---

## [0.27.1] — 2026-06-18

SUG-183 — Build-time static HTML prerendering for article, node, and case-study routes. Fixes Medium importer failure and improves AEO crawler visibility for all published content.

### apps/web

#### Added
- `scripts/prerender-content.mjs` — post-build script that fetches all published articles, nodes, and case studies from Sanity and writes `dist/<prefix>/<slug>/index.html` with full `<head>` (title, description, canonical, OG tags) and serialised article body; Vite bundle tags injected so React re-renders on client load
- Lightweight Portable Text → HTML serialiser covering `heroSection`, `textSection`, `calloutSection`, `accordionSection`, `cardSection`, `htmlSection`, `richImage`; inline marks (strong, em, code, links) and annotation marks (citationRef stripped to text)
- `build` script updated to run `prerender-content.mjs` after `vite build` and before `build-sitemap`

---

## [0.27.0] — 2026-06-17

DS primitive expansion cycle: IconButton, form controls, Button redesign, Glossary system, mobile drawers, PageHeader, ContentList, SEO auto-generation, design-code pipeline. Aggregates v0.26.1–v0.26.26.

### apps/web

#### Added
- `IconButton` primitive: square/circle shapes, muted border at rest, pink hover, solid `--st-icon-button-bg` token (avoids glassmorphism from `--st-color-bg-surface`)
- `Select`, `Checkbox`, `Radio`, `Switch` form control components
- Ghost tertiary Button variant; token cascade: lime dark / pink light
- `icon` and `iconAfter` props on all Button variants for inline icon rendering
- `--st-icon-button-bg` token: solid `neutral-50` (light) / `midnight-700` (dark); used for both rest and hover backgrounds
- `--st-code-inline-bg` token; inline code background → lime-100 in light theme; dark theme unchanged
- KG dark-pink-moon token block: `--st-graph-bg`, `--st-kg-node-*`, `--st-kg-legend-*`, `--st-kg-edge-*`
- `FilterBar` mobile drawer: sticky FILTERS chip with active-filter count badge; Drawer with full FilterBar, Clear All, Done footer; inline FilterBar hidden below 768px; desktop unchanged
- Mobile sidebar drawer: `ContentsStrip` trigger chip, `Drawer` shell, `mobileStyle="drawer"` on `Sidebar`; `PageSidebar` + `PlatformSidebar` wired; `--st-header-height` dynamic via ResizeObserver
- `Callout` banner variant
- `PageHeader` component: full-width identity band for archive/entity/taxonomy pages; `italic`, `eyebrow`, `children`, `tint` props; 6 production pages migrated
- `--st-font-page-h1` token (48px)
- `glossaryTerm` Sanity schema wired; `/glossary` archive and `/glossary/:slug` detail pages
- `glossaryTermRef` PT annotation with hover popover; `AlphaFilter` and `LetterSectionHeader` reused on glossary archive
- `ContentList`/`ListItem` web adapter: content-agnostic list primitive replacing card-as-list-row in archive list mode, entity pages, and taxonomy detail; dark hover lime-100; vertical column rule repainting on hover
- `+categories`/`+status` GROQ projections added to content queries
- `RichText` canonical renderer
- Design-code documentation pipeline: `docs/conventions/design-handoff-template.md`; CLAUDE.md evaluation gate; content-model codegen script (11 types, 176 fields); `/platform/design-system/content-models` page
- Archive page component inventory: `docs/conventions/archive-page-patterns.md`
- Preview banner: dev-only "Edit this in Studio" deep-link wired across all detail/content page types
- `SeoHead` shorthand props; `resolveSeo` multi-field title (term/name/shortName) + definition body fallback
- Glossary content: 17 → 41 terms; Category metadata row; ContentNav alphabetical prev/next footer; Status row removed; categories excluded from Related Terms; Bextionary category; 8 coined node-voice terms

#### Changed
- Button baseline rule (3px border-bottom) removed from all three variants
- `ThemeToggle` and hamburger button migrated from bespoke elements to `IconButton`
- Archive layout toggle buttons (grid/list/KG) migrated to `IconButton` on `ArchivePage` and `SiteGraphPage`
- KG canvas zoom buttons migrated to `IconButton`; bespoke `.zoomBtnCanvas` overrides and `--st-kg-zoom-*` tokens removed
- KG zoom controls container scoped to `data-theme="dark-pink-moon"` (canvas is always dark regardless of page theme)
- `statTileSection` migrated to `cardSection`
- `StatCard` `titleSize`/`body` API extended; `Swatch` dark mode added; `Toolbar`/`Drawer` renamed
- `Chip` tag+color mode and dark mode contrast fixes; white-50 transparent background
- `GlossaryTermPage` refactored to shared page components (pageStyles, SectionLabel, Grid, ContentCard)
- Glossary term detail redesign: `DescriptionList` ledger variant, `Blockquote` lead definition, metadata ledger with chips
- Folios (Tool/Person/Glossary/Series) migrated off `.narrativeHeading`; dead archive components and entity-folio CSS removed
- `Stack` responsive `direction.lg` breakpoint fix applied to web adapter mirror
- `GlossaryTermPage` SEO wiring fixed; 55-doc `autoGenerate` rollout

#### Fixed
- KG toolbar active button: `disabled` attribute removed (was applying `opacity:0.45` via IconButton primitive CSS, washing out pink active state)
- `--st-icon-button-bg` hover state: was `--st-color-bg-surface-strong` (`rgba(255,255,255,0.10)` in dark-pink-moon glassmorphism); now solid `--st-icon-button-bg`
- `filterStrip` border-bottom weight and `position: sticky` (was incorrectly `position: fixed`)

#### Removed
- `ContactForm` and `TwoColumnLayout` components deleted
- `.narrativeHeading` CSS class deleted
- Dead archive components and entity-folio CSS removed

### apps/studio

#### Changed
- `Epistemic Status` field removed from `glossaryTerm` schema (all terms are evergreen); schema deployed

### packages/design-system

#### Added
- `IconButton` primitive (square/circle shapes)
- `Select`, `Checkbox`, `Radio`, `Switch` form controls
- `DescriptionList` ledger variant
- `Blockquote` component
- `RichText` component
- `ContentList`/`ListItem` components
- `Callout` banner variant
- `PageHeader` component with `italic`/`eyebrow`/`children`/`tint` props
- `Container`, `Stack`, `Columns`, `Surface`, `Page`, `AppShell` layout primitives
- Divider tokens: `--st-color-pt-divider-{light,dark}-2x`
- Table border tokens standardised: `--st-table-cell-border` (neutral-300), `--st-table-wrap-border`

#### Changed
- `StatCard` `titleSize`/`body` API extended; `Swatch` dark mode added
- `Chip` tag+color mode added; dark mode contrast fixes
- `Toolbar`/`Drawer` renamed

### apps/storybook

#### Added
- `Pages/` Storybook category introduced; `ArchiveLayout` retired
- `ArchivePage`, `ContentDetailPage`, `EntityDetailPage`, `TaxonomyDetailPage`, `TaxonomyArchivePage` production-accurate stories
- `ArchiveGridDocs`, `FilterBarDocs`, `FilterBar` (→ Patterns), `PageHeader Guidelines` stories
- `IconButton`, `Pill`, `SegmentedControl` stories
- Storybook Documentation Template System: `helpers/docs.tsx` (`DocSection`, `DoDontGrid`, `TokenGroup`), `stories.boilerplate.tsx`, 14-section reference story

#### Fixed
- DS story lint: 11 errors across 10 stories resolved
- Drawer stories: inline iframe rendering fix, apostrophe escape fix, fixed panel contained per story

#### Removed
- Divider/Link dark-mode stories removed in favour of topbar theme dropdown

---

## [0.26.5] — 2026-06-04

SUG-149: DS Phase 3 — core layout primitives, Card re-codification, Storybook re-bucket.

### packages/design-system

#### Added
- Container: `size` prop (reading/760px, detail/1080px, archive/960px, bleed/unconstrained) maps to `--st-width-*` tokens only; polymorphic `as` prop
- Stack: one-axis flex spacing; `gap` = spacing-token key; `direction` accepts responsive object `{ base, md, lg }`; absorbs Flex
- Columns: N-column grid (2/3/4); `collapse` breakpoint (sm/md/lg); replaces TwoColumnLayout
- Surface: elevation container (0–3) mapping to `--st-shadow-sm/md/lg/elevation-float`
- Page: header/main/footer slots; composes Container; no `maxWidth` prop
- AppShell: header/sidebar/main/footer slots; sidebar collapses to full-width below 768px
- Storybook stories for all six at `Components/Layout/*`

#### Changed
- Card: `variant` type extended — adds `elevated` (canonical alias for `default`) and `accent` (3px brand-primary left rule + tinted header bg)

### apps/web

#### Added
- Web adapters for Container, Stack, Columns, Surface, Page, AppShell
- All exported from `apps/web/src/design-system/index.js`

#### Changed
- Card web adapter: accepts new `elevated` and `accent` variants; CSS synced
- Tile: `console.warn` on import — use Card + Metric/Meter
- Storybook: Header/Footer/Hero/Preheader/MobileNav moved `Layout/*` → `Regions/*`
- Storybook: PageSections moved `Layout/PageSections` → `Patterns/PageSections`
- TwoColumnLayout story deleted — superseded by Columns story

---

## [0.26.4] — 2026-06-04

SUG-147: DS Phase 1 foundations — layout drift audit + Input codification verify.

### docs

#### Added
- `docs/briefs/design-system/audit-26-06-03/drift-catalogue.md` — layout drift catalogue covering flex patterns, grid usages, max-width values (760/960/1080px), margin-inline: auto, and box-shadow; candidate tokens identified for Container and Stack primitives
- Input codification status confirmed: Input story present at ship time; Input included as SUG-148 deliverable
- 1164px container decision recorded in drift catalogue

---

## [0.26.3] — 2026-06-04

SUG-148: DS Phase 2 leaf primitives codified.

### packages/design-system

#### Added
- 12 new DS primitives: Avatar, Box, DescriptionList, ErrorMessage, Field, HelperText, Input, Label, Meter, Metric, Skeleton, Textarea — each with TypeScript component, CSS module, and Storybook story
- Avatar: sm/md/lg/xl sizes (16/40/60/88px via `--st-space-4/6/7/9`); image or initials fallback; `role="img"` a11y; circular via `--st-radius-full`
- Box: token-driven layout base; polymorphic `as` prop; padding/margin/background/radius/border via inline CSS custom properties
- Field: composes Label + control slot + HelperText + ErrorMessage; owns all a11y wiring via `React.cloneElement` (`htmlFor`, `aria-describedby`, `aria-invalid`)
- Meter: `role="meter"` value-in-range bar; distinct from Progress (`role="progressbar"`)
- `--st-space-9: 88px` token added for Avatar xl size

### apps/web

#### Added
- Web adapters for all 12 new DS primitives (JSX mirrors in `apps/web/src/design-system/components/`)
- Storybook stories moved from `Primitives/*` to `Components/*`; Grid moved to `Components/Layout/Grid`

#### Changed
- PersonProfilePage: raw square `<img>` replaced with `<Avatar size="xl">` (round, token-driven)
- ContactForm: migrated from raw HTML form controls to DS Field/Input/Textarea; CSS reduced from 125 to 52 lines
- component-registry.md: 12 new primitive rows added; updated to v0.26.3

---

## [0.26.2] — 2026-06-04

- SUG-142: AI Ethics doc v2026.06.01 — Magnifica Humanitas update; Principle 2 Tolkien quote + citation [1]; Principle 4 Pope data ownership quote; Principle 8 external accountability; Humanitarian & Institutional Ethics reference section added; blockquote style added to compactPortableText; DM Sans italic font loaded
- SUG-141: DS Usage Docs — H1 italic/roman rule shipped as first usage doc; usage doc template + style guide written; tool folio roman fix (.narrativeHeadingItalic modifier pattern); person shortName italic fix

---

## [0.26.0] — 2026-06-02

Design system expansion, Library unification, AEO content pass, and Trust Report pipeline. Aggregates v0.25.1–v0.25.16.

### apps/web

#### Added
- KG graph canvas set to `midnight-800` (#141830); category node colour lifted to `softgrey-300`, case node to `maroon-400`; 13 new `--st-kg-*` tokens for zoom controls and legend overlay chrome
- Section Module Showcase page at `/platform/design-system/sections` — public Sanity `page` doc showing all section types and variants
- `ButtonGroup` DS primitive and web adapter; `CTASection` and `Hero` migrated to use it; full-width stacked layout on mobile (≤520px)
- `Breadcrumb` DS primitive replacing ad-hoc `backLink`/`eyebrowCurrent` pattern across 8 Library pages
- `/library` unified archive — article, node, and caseStudy combined; Type facet in FilterBar; graph view toggle; breadcrumb nav across all taxonomy surfaces
- `/series/:slug` landing page (`SeriesPage`) with type badges and pink part numbers; series block above TOC with gray bounding box; `parts[]` array on series doc; series field on article/node/caseStudy; Series added to Taxonomy index
- Trust Report `recentlyShipped` and `miniReleases` renderers; `latestPatches` sourced from git log (10 entries); `trustReportSection` replaces `recentContentSection` on homepage
- Person JSON-LD on `/about` via `primaryPerson` GROQ sub-query
- KG empty-hub filter — project/category hub nodes excluded from filtered views when no connected items exist for the active type
- `tableBlock` subdued/accent tone toggle — `tone` prop wired through `PageSections.jsx`; `--st-table-wrap-border` token; light-theme override to `neutral-400`; responsive card layout fixes (padding-inline on wrap)
- `htmlSection` full-width iframe support

#### Changed
- Ledger Button: `border-bottom` replaces `border-top` (Baseline Rule); `sm`/`lg` size prop added; hover lift `-3px`; `aria-disabled` support added
- Taxonomy listview audit — archive and detail convergence, flat 3-col tags grid, letter filter, SEO pass

#### Fixed
- `DataTable` shim deleted; 3 callsites migrated to `Table tone="subdued"`; `KindBadge` inlined
- KG wrap bug fixed (Breadcrumb migration)
- KG toolbar ALL-filter fix; series back-link updated
- Dark-pink-moon card hover tokens synced to DS package

### apps/studio

#### Added
- `tableBlock` schema: `tone` field (accent/subdued radio); `TableBlockInput` updated with Tone select in both empty-state and grid controls
- Series `parts[]` array field; series field added to article/node/caseStudy schemas

### packages/design-system

#### Added
- 13 `--st-kg-*` tokens: `st-kg-legend-bg`, `st-kg-legend-border`, `st-kg-legend-color`, `st-kg-legend-shadow`, `st-kg-legend-dot-outline-border`, `st-kg-zoom-bg`, `st-kg-zoom-border`, `st-kg-zoom-color`, `st-kg-zoom-shadow`, `st-kg-zoom-hover-color`, `st-kg-zoom-hover-border`
- `--st-table-wrap-border` token
- `ButtonGroup` primitive
- `Breadcrumb` primitive

### Sanity production data

- AI category patched to 3 content docs (article + 2 nodes) via Content Write Gate
- AEO content pass: Agentic Caucus article published; direct-answer leads added to `/about`, homepage, and `/services`; FX Networks and Backroads case studies rewritten outcome-first; Webby nomination cited; KG archive preamble added
- TL;DR standardisation — 14 documents patched to canonical heading + blockquote pattern
- Authority building: `/now` page published; Medium mirror with rel=canonical; Three Agents section added to AG article
- Platform selection risk article published with 4 citations and series addendum
- Contentful POC DS token parity: hero, RTE, and article list sections fully tokenised

---

## [0.25.0] — 2026-05-25

Contentful + Vercel PoC: full three-phase build proving DS agnosticism and hybrid vendor model.
Aggregates v0.24.1–v0.24.3.

### apps/contentful-poc

#### Added
- Next.js app bootstrapped on Vercel; Contentful rich text pipeline rendering through DS tokens (Table, Code, blockquote)
- Atomic content model: Contentful singleton page type, section builder pattern (hero, RTE, callout sections), tag taxonomy as content type, atomic migration script
- DS agnosticism audit: 15 ADRs, coupling point map with real findings; hybrid vendor model confirmed (Netlify for Vite/web, Vercel for Next.js/Contentful)
- Theme toggle: DS-controlled light/dark mode, no system preference override
- Rich text renderer: table and code nodes wired to DS accent tokens
- Tag seed content and tag-articles migration script
- `/articles` archive route: CMS-controlled ordering via `articleListSection` content type, fallback to `getAllArticles()` sorted by date
- Custom domains `poc.sugartown.io` (production) and `poc-preview.sugartown.io` (preview/main) on Vercel; DNS CNAME records set via Pair

#### Changed
- Article sections rewired from `body` RTE field to `sections` linked entries; `body` field retired in Contentful content model
- Homepage wired to Contentful `home` page entry sections (hero + RTE)

#### Fixed
- Table hydration error in rich text renderer resolved

### packages/design-system

#### Fixed
- Emit type declarations on build; align `@types/react` peer dependency to v19

---

## [0.24.0] — 2026-05-18

Design system infrastructure pass, platform hub build-out, and editorial surface depth.
Aggregates v0.23.1–v0.23.39.

### apps/web

#### Added
- Table primitive: `tone` prop (`accent`/`subdued`), caption-above-thead cross-browser fix, 6 `--st-table-*` zone tokens, pink hairline leader, outer border, differentiated cell/last-row borders
- Platform Stats Page II: RoadmapTable (sticky thead, bg tokens, priority chips), LaneHeader pinned-state rewrite (hairline accent, backdrop blur), SectionLabel geometric centering, `--st-shadow-thead-stuck` and `--st-shadow-subhead-pinned` shadow tokens
- Case study outcomes narrative: outcomes schema + GROQ projection + StatTile layout render
- `calloutSection` in `sections[]`: replaces legacy `challengeSummary` field; folio number inherits `--_callout-accent` per variant; Accordion trigger labels use Cormorant Garamond; `PageSections` `context="full"` wraps in `.fullContext` for gap-based spacing; `recentContentSection` constrained to 1080px
- `TrustReportSection` renderer + `StatTile` + `DataTable` DS primitives; hero rail epics swap; DS stats grid
- Tags archive: flat 3-col grid + letter filter (`AlphaFilter`); taxonomy audit convergence pass; archive layout aligned with Phase 0 mock
- Semantic CSS naming audit: `tax*`/`alpha*` classes renamed to `indexGroup`/`indexCell`/`listItem` vocabulary; `TaxonomyDetailPage` migrated to shared classes; `accentBar` + `detailHeader` promoted to `pages.module.css`; `validate:css-names` guardrail added
- `IndexGroup` + `IndexCell` DS primitives; `AlphaFilter` extracted as `Patterns/AlphaFilter`; `Pagination` refactored to use `IndexCell`; `--st-index-cell-inactive-color` token; `AlphaFilter` "All" clear cell; `TaxonomyDetailPage` empty-state full-width
- Registry ↔ ERD bridge: `?type=` URL param for deep-linking; schema column cells link to ERD with auto-select; ERD detail panel "Rendered by" DS component link; `IndexGroup`/`IndexCell` filter strip in ERD; `sections` group in manifest (12 new types); `deprecated` group hides `footer`/`header`/`hero`/`contentBlock` with badge count
- Component registry page at `/platform/design-system/registry`: auto-generated from `component-registry.md` at build time; coverage key legend; source-of-truth callout
- `schemaManifest.js` auto-generated from Studio schema at build time; gitignored; entity count assertion
- LHCI mobile throttling fixed (Lighthouse 10+ flags); form-factor toggle re-enabled in `CwvSnapshot`; uncalibrated data detection with `PERF_BACKUP` fallback; `CwvSnapshot` added to GovernancePage §04
- `StatGrid` + `SectionContainer` deleted; all callsites migrated to `Grid spacing="0" accentTop`; `Grid` gains `accentColor` and `tabletColumns` props
- `ToolDetailPage` at `/tools/:slug` — dedicated entity detail page for tool taxonomy
- `useScrollspy` hook (`lib/useScrollspy.js`): IntersectionObserver-based active-section tracking
- `SidebarNav` web adapter: anchor-link list with scrollspy, collapsible, sub-item support
- `Sidebar` primitive: sticky shell and mobile disclosure (`side`, `breakpoint`, `mobileStyle` props)
- `TwoColumnLayout`: flex shell for two-column pages (`placement`, `breakpoint` props)
- Platform section hub pages: `CmsPage`, `DesignSystemPage`, `DesignSystemRegistryPage`, `GovernancePage`, `MonorepoPage`
- `PlatformHero` component with hero slot
- `scripts/linear.js`: Linear API collector for roadmap data
- `stats.json` pipeline: PortableText `{{stats.*}}` variable interpolation; Footer version badge; Platform hero stat rail; `RecentContentSection` ticker
- `KnowledgeGraph` interactive force-graph canvas (`react-force-graph-2d`); archive page graph/grid toggle
- `FilterBar` compact density mode for archive pages
- `validate-tokens.js --strict-colors` flag; `--check-sync` flag; Husky pre-commit hook blocks token violations
- `--st-color-canvas` token; `--st-color-bg-surface-alt` added; Ledger Tradition neutral + ink primitive scale; H1 size token bumped; inline code white surface treatment
- Dynamic reporting pipeline: `linearRoadmap` query fix, CWV `stale:false` + mobile inference, CrUX static-label
- Platform DS remediation: hero theme-awareness, folio numbers on all `SectionLabel`s, `CodeBlock` for pre-blocks, Mermaid hex overrides stripped, sidebar font tokens, ~80 lines dead CSS removed

#### Changed
- `PlatformLayout` refactored to `TwoColumnLayout` + `Sidebar`; `PlatformSidebar` + `PageSidebar` refactored to use `Sidebar` primitive
- Linear roadmap rendered inline on `GovernancePage`; standalone `RoadmapPage` removed
- Archive pages: header and toolbar consistency pass; max-width cap removed from archive description
- `diagramBlock` uses `<pre>` for whitespace preservation
- `SchemaERD` refactored to DS primitives — no hardcoded radius, color, or background values
- All component and page CSS: hardcoded hex/rgba/hsla replaced with `--st-*` token references
- `Card`: title font → Cormorant Garamond, title size 16px → 18px, `--st-card-hover-border` wired
- Legacy `[data-theme="light"]` / `[data-theme="dark"]` selectors removed; all consumers use `[data-theme="light-pink-moon"]`
- `DraftBadge` refactored to use `Chip` internally; standalone CSS module and stories deleted
- Studio schema field group audit: migration tab consolidated into legacy tab across `article`, `node`, `page`, `caseStudy`; `legacySource` marked deprecated; retrieval group added
- 43 ESLint errors resolved; `.husky/pre-commit` ESLint gate activated

#### Fixed
- Four empty ERD entity cards (`logo`, `media`, `navigationItem`, `socialLink`): fields wrapped with `defineField()`
- `generate-schema-manifest.mjs`: `mkdirSync` added before `writeFileSync` — Netlify build failing ENOENT on first-run when `data/` directory absent
- Linear stats collector: switched to `teams` query to locate SUG team (was using invalid `team(key:)` form, returning null)
- GitHub Actions `stats.yml`: `LINEAR_SUGARTOWN_STATS` secret wired to Linear collector
- CI: LHCI config fixes — `autorun` failure, flattened `collect` config, switched to `--settings.preset`
- `CwvSnapshot`: corrected `PERF_BACKUP` Best Practices value; added `mobile`/`desktop` sub-keys
- `siteGraph.nodes` guarded against stale/error `stats.json` shape

#### Removed
- `EditorialCard` component deleted
- `CardGrid` web-adapter component deleted; consolidated into DS-layer `CardGrid`
- AI sub-categories collapsed into single top-level "AI" category

### apps/studio

#### Added
- `recentContentSection.ts` schema: section-builder-insertable trust ticker type
- `validate-schema-parity.js`: checks object/document schema pairs for value drift

#### Changed
- Studio schema field group audit: migration tab removed, contents consolidated into legacy tab across `article`, `node`, `page`, `caseStudy`; `legacySource` marked deprecated; retrieval group added
- `challengeSummary` field deprecated with migration warning
- Project type added to `tag` schema assigned-content panel

#### Removed
- Parent category relationship removed from `category` schema

### packages/design-system

#### Added
- Ledger Tradition neutral scale + ink primitive tokens added to both `tokens.css` files
- Token pipeline: `tokens/source/tokens.json` as source of truth; Style Dictionary v5; `pnpm tokens:build` regenerates both `tokens.css` files
- `IndexGroup` + `IndexCell` primitives: CSS + stories
- `StatTile` and `DataTable` primitives
- `CardGrid.stories.tsx`, `Pill.stories.tsx`, `IconButton.stories.tsx` added

#### Changed
- `theme.light.css` and `theme.pink-moon.css` updated with Ledger Tradition token overrides
- `SegmentedControl.stories.tsx` moved to `Patterns/`; `SidebarNav.stories.tsx` moved to `Patterns/SidebarNav`

#### Fixed
- `theme.pink-moon.css`: `--st-segmented-*` light-theme token overrides added — `SegmentedControl` appeared dark in light mode

### apps/storybook

#### Added
- `Sidebar.stories.tsx` (`Components/Sidebar`): RightRail, LeftRail, MobileAppendix, MobileStrip stories
- `TwoColumnLayout.stories.tsx` (`Layout/TwoColumnLayout`): SidebarLeft, SidebarRight, MobileLeftSidebar stories

#### Changed
- `BUILD_DATE` frozen to stable sentinel in `viteFinal` — eliminates Chromatic snapshot churn on every build
- Netlify ignore command widened to include `packages/design-system/` and `apps/web/src/design-system/` — was skipping Storybook builds on every non-Storybook push
- `DataTable` story marked deprecated (3 active callers remain before delete)

---

## [0.23.0] — 2026-04-27

Trust data pipeline, Ledger Tradition design system structural pass, dynamic Knowledge Graph,
legacy theme selector retirement, and DS contract enforcement tooling.
Aggregates 0.22.1–0.22.13.

### apps/web

#### Added
- `collect-stats.js` build-time pipeline: aggregates DS token/component/story counts, Sanity
  content counts, GitHub repo stats, CrUX/Lighthouse performance, security headers, and recent
  releases into `apps/web/src/generated/stats.json`
- PortableText `{{stats.*}}` variable interpolation (`portableTextStatsVars.js`) — stat values
  injectable inline into article/node/page body text at render time
- `lib/stats.js` utility for consuming `stats.json` in components
- `TRUST_LINKS` named constants added to `routes.js` for trust-surface canonical links
- Footer version badge: links to `/platform`, pulls live version and build date from `stats.json`
- Platform hero stat rail: 5 live trust stats from `stats.json` (DS tokens, components, stories,
  performance score, epics shipped)
- `RecentContentSection` ticker component: displays most-recent release version + date from
  `stats.release.latestN`
- `KnowledgeGraph` interactive force-graph canvas component (`react-force-graph-2d`)
- Knowledge Graph archive page: graph/grid toggle; canvas fills viewport, zoom controls,
  all-node content rail
- Card folio layout variant: hairline section dividers, canvas footer, category in footer row
- FilterBar compact density mode for archive pages
- Responsive stat rail on archive page header
- `validate-tokens.js --strict-colors` flag: detects hardcoded color values in non-token CSS files
- `validate-tokens.js --check-sync` flag: diffs `:root` values between both token source files;
  exits 1 on any mismatch
- `validate:tokens:sync` script added to root and `apps/web` `package.json`
- Husky pre-commit hook: blocks commits with token reference errors or hardcoded color violations
- `--st-color-canvas` token introduced as semantic background token (replaces `--st-color-paper`)
- `--st-color-bg-surface-alt` added to `theme.light.pink-moon` (was missing, causing silent fallback)
- Ledger Tradition neutral scale tokens: `--st-color-neutral-*` and `--st-color-ink-*` primitives
  added to both token files
- H1 size token bumped for Cormorant Garamond optical weight compensation
- Inline code white surface treatment for Ledger Tradition light theme

#### Changed
- All component and page CSS files: hardcoded hex/rgba/hsla values replaced with `--st-*` token
  references across every CSS file
- Card title font migrated to Cormorant Garamond (`--st-font-family-narrative`)
- Card title size token bumped 16px → 18px
- `--st-card-hover-border` token wired to card `:hover` state (pink border on hover)
- `MetadataCard` Ledger Tradition treatment: 2px ink column rule, chip container padding, scalar
  field grid, call-number padding alignment
- `Chip` Ledger Tradition treatment: opacity/border tuning; active state in light-pink-moon fixed
  (was invisible)
- Ticker Ledger Tradition treatment: typography and spacing updated
- Card body padding standardized; excerpt border bleeds to full card width
- `DraftBadge` refactored to use `Chip` internally; standalone CSS module and stories deleted
- Legacy `[data-theme="light"]` / `[data-theme="dark"]` selectors removed from all web app CSS;
  all consumers now use `[data-theme="light-pink-moon"]`
- `index.html` legacy theme class removed
- AI sub-categories collapsed into single top-level "AI" category; content re-tagged
- Taxonomy CSV export script: `name` field (not `title`), project column on tags, parent/toolType
  columns corrected
- Archive page max-width cap removed from archive description
- WCAG AA contrast fixes across component tokens (token-only pass, no hardcoded values)
- `Callout` dark mode: `info` variant color changed to lime, font size bumped, dark mode
  legibility corrected
- FilterBar dark mode token fix applied
- `aiTool` Card prop removed
- `categoryPosition` Card prop removed
- Nav dropdown dark mode fixed
- `validate-content.js` client fixed to use `perspective: 'published'` (was including draft
  documents in content queries)

#### Removed
- `EditorialCard` component deleted (dead code post-convergence)
- `CardGrid` web-adapter component deleted; consolidated into DS-layer `CardGrid`

### apps/studio

#### Added
- `recentContentSection.ts` schema: section-builder-insertable trust ticker type, registered in
  `page`, `article`, `caseStudy`, and `node` doc types
- `validate-schema-parity.js` script: checks object/document schema pairs for value drift
- Project type added to `tag` schema assigned-content panel (Studio preview view)

#### Removed
- Parent category relationship removed from `category` schema

### packages/design-system

#### Added
- Ledger Tradition neutral scale + ink primitive tokens added to `tokens.css` (both files synced)
- `theme.light.css` and `theme.pink-moon.css` updated with Ledger Tradition token overrides
  (both files)
- `CardGrid.stories.tsx` added for Chromatic baseline coverage

#### Changed
- All DS component CSS files tokenized: hardcoded values replaced with `--st-*` tokens across
  Accordion, Button, Callout, Card, Chip, CodeBlock, FilterBar, Media, Table, Blockquote,
  Citation (DS package and web adapter layers)
- Callout CSS module updated with Ledger Tradition structural treatment
- Card DS primitive: folio variant CSS and FilterBar density CSS added; `aiTool` and
  `categoryPosition` props removed from `Card.tsx`
- Legacy `[data-theme="light"]` / `[data-theme="dark"]` selectors removed from DS component
  CSS pairs (Accordion, Button, Callout, CodeBlock, Chip)
- `tokens.css` (DS package) synced to web canonical: spacing values converted rem → px,
  dark-first `:root` values aligned for card shadows and code-inline tokens

#### Removed
- `Callout.stories.tsx` deleted from DS package; story moved to web design-system layer to
  resolve duplicate Storybook story IDs

### apps/storybook

#### Added
- `RecentContentSection.stories.tsx`
- `Callout` stories: all variants and Chromatic snapshot
- Ledger Tradition fonts self-hosted in `public/fonts/` for reliable Chromatic VRT baselines
- `@storybook/addon-a11y` added for accessibility warnings in Chromatic builds

#### Changed
- Stories glob updated to include `apps/web/src/design-system`
- Card DS stories slimmed; `CardGrid` added as separate primitive story
- Dead/redundant stories retired to `Legacy` group

### Other

#### Added
- `.github/workflows/stats.yml`: CI workflow running stats pipeline on push and daily schedule
- `component-registry.json` + `scripts/registry-build.js`: machine-readable DS component registry
- `lighthouserc.js`: Lighthouse CI configuration
- `.claude/skills/chromatic` + `docs/chromatic-prompt.md`: `/chromatic` VRT skill
- `.claude/skills/new-epic` + `docs/new-epic-prompt.md`: `/new-epic` skill
- `docs/conventions/schema-conventions.md`: taxonomy name field rules, schema pair conventions
- `docs/conventions/stats-pipeline.md`: stats pipeline architecture reference
- Husky pre-commit hook (`.husky/pre-commit`)

---

## [0.22.0] — 2026-04-22

Pink Moon design system implementation, Ledger Tradition font stack, page layout
overhaul (margin column + sidebar TOC), AI search optimization, Mermaid improvements,
structured content fields, footer rebuild, and build-time version injection.
Aggregates 0.21.1–0.21.6.

### apps/web

#### Added
- `PageSidebar` component: TOC panel, related content list, and AI disclosure rail;
  wired into article, node, case study, and root page templates
- JSON-LD structured data (`lib/jsonLd.js`): Organization, WebSite, and BreadcrumbList
  schemas injected via `SeoHead`
- `/llms.txt` at public root for AI crawler discoverability
- `lib/buildInfo.js`: build-time `__APP_VERSION__` and `__BUILD_DATE__` injection via
  Vite config; consumed by footer version strip
- 13 new CSS tokens in both token files: `--st-color-warning`,
  `--st-color-bg-elevated`, `--st-card-thumb-position`, `--st-card-hover-border`,
  `--st-callout-icon-color`, `--st-code-font-size`, `--st-table-max-width`,
  `--st-table-min-width`, `--st-media-duotone-shadow`, `--st-media-duotone-grayscale`,
  `--st-media-overlay-gradient`, `--st-media-overlay-color`,
  `--st-media-overlay-opacity`, `--st-media-overlay-blend`, `--st-header-bg`,
  `--st-hero-bg-image`
- `scripts/audit/export-taxonomy-csv.js`: build-time GROQ → CSV export for taxonomy
  audit (SUG-74 Phase 0); outputs to `output/audit/`

#### Changed
- Default theme switched to Pink Moon Light; Classic modes deprecated
- Font stack migrated to Ledger Tradition (AB-001): Cormorant Garamond replaces EB
  Garamond (narrative), DM Sans replaces Fira Sans (UI), IBM Plex Mono replaces
  Courier Prime (mono/labels); both token files updated in sync
- `h2` and `h3` heading size tokens bumped to compensate for Cormorant Garamond
  x-height difference
- Section spacing refactored: per-child `padding-block` removed; parent flex container
  (`detailContext`) now owns spacing via `gap` with semantic spacing tokens
- Detail pages: 2-column margin column layout added; content in primary column,
  sidebar rail in secondary column
- `MetadataCard` field audit: publish date, word count, project reference, TOC
  extraction from PortableText headings, card-catalog aesthetic applied
- Wide tables now scroll horizontally inside detail page containers (previously broke
  out of column without scroll)
- `detailContext`: width stretch and overflow containment corrected
- Footer rebuilt: colophon (mission + copyright), IA reordered, legal utility link row,
  version + build date strip
- Homepage hero, scroll-triggered header transparency, and footer nav sourced from
  `siteSettings.primaryNav` GROQ projection
- Header: scroll transparency threshold and frosted blur applied
- `robots.txt` updated with AI crawler rules (GPTBot, ClaudeBot, PerplexityBot, etc.)
- `index.html`: placeholder title and meta description replaced with real site values
- Mermaid diagrams: ELK ORTHOGONAL layout engine and linear curve applied; Studio
  width field wired (standard / wide / full-bleed); wide breakout aligned to centered
  `.detailPage` frame; token-driven colour palette; inline `style` and `classDef`
  directives stripped before render
- `CardBuilderSection`: greyscale-panel overlay wired; panel/width split driven by
  Studio field
- `CardBuilderSection`: `tools[]` chips rendered in card footer
- `PageEyebrow` spans both grid columns when sidebar rail has no content
- GA4 tracking suppressed on localhost and dev environments (was firing during
  development)

#### Fixed
- Button font-weight corrected: 400 → 700 (was rendering regular weight)
- Chip visibility and alignment corrected for Ledger Tradition font metrics
- Card title link: hover/focus-visible underline added (was missing)
- Hero overlay: moved to `::after` pseudo-element to isolate CSS filter from child
  content; greyscale-panel preset wired
- Hero eyebrow: Courier Prime, 12px, drop shadow on image heroes (was misaligned)
- Callout `<aside>` external margin zeroed in detail context (was adding double
  spacing against parent gap)
- Citation superscript: pill-style marker replaced with plain superscript
- 51 CSS token references resolved across component and page files (were referencing
  undefined `--st-*` variables, causing silent UA fallbacks)
- 4 stale token references in `SitemapPage.module.css` replaced: `--st-color-border`
  → `--st-color-border-default`, `--st-font-family-heading` →
  `--st-font-family-narrative`, `--st-color-link` → `--st-color-link-default`,
  `--st-color-surface-raised` → `--st-color-chip-bg`

### apps/studio

#### Added
- `aiDisclosure` field on `node` and `page` schemas
- `relatedNodes[]` reference array on `node` schema
- Colophon fields on `siteSettings`: mission statement, copyright line, social links
- `width` field on `mermaidSection` schema (standard / wide / full-bleed)
- Greyscale-panel overlay preset in `mediaOverlay` schema

#### Changed
- `hero`: panel boolean and overlay type separated into distinct fields (was a single
  combined field; prevented independent control)
- `ctaSection`: heading field made optional (previously required; blocked
  buttons-only layouts)
- `cardBuilderItem`: `tools[]` reference array added; inline `code` decorator added
  to richText
- `accordionPortableText` renamed to `compactPortableText`; upgraded with list marks,
  inline code, and citation marks
- `richImage` schema updated for media overlay field compatibility
- `eyebrow` field: validation advisory and editorial description updated
- `ctaButton` and `ctaButtonDoc` paired schemas kept in sync (label/URL fields
  aligned)
- Deprecated fields hidden across `article`, `caseStudy`, `node`, `page` schemas
  (`cardImage`, `postType`, legacy metadata fields)

#### Fixed
- `keyTakeaway` field: added then immediately deprecated and hidden in Studio (Single
  Field Authority — `excerpt` is canonical)

### packages/design-system

#### Added
- 13 new CSS tokens (in sync with `apps/web` — see apps/web Added section)

#### Changed
- Font stack tokens switched to Ledger Tradition (Cormorant Garamond / DM Sans /
  IBM Plex Mono) in `tokens.css`
- `Button`: weight 400 → 700; "Due Date Slip" variant added (stacked 2-line layout
  for action + date callout)
- `Card`: hover/focus-visible underline on title link; grey default border, pink hover
  border; frost surface applied; glow removed
- Zero border-radius applied across all components (Chip, Callout, Card, Button,
  Accordion, Citation, CodeBlock)
- `Callout`, `Chip`, `Table`, `CodeBlock`, `FilterBar` styles updated for Pink Moon
  token alignment
- `Media` component: overlay treatment wired to `mediaOverlay` token slots

### apps/storybook

#### Added
- Snapshot composite stories for Chromatic VRT baselines
- Chromatic visual regression testing integration

#### Changed
- App title renamed to "Pink Moon Design System"
- Google Fonts updated to Ledger Tradition stack in `preview-head.html`
- `__APP_VERSION__` and `__BUILD_DATE__` defined in Vite config (resolves undefined
  variable errors in version-aware stories)
- Legacy theme options removed; Pink Moon Light is the only default
- `Typefaces` story updated to document Ledger Tradition stack
- `ComponentContracts` and `Welcome` story content updated

#### Fixed
- Nested `MemoryRouter` removed from Footer Snapshot story (was causing crash on
  render)

---

## [0.21.0] — 2026-04-06

Storybook v10 upgrade, Accordion component, full story coverage, argTypes audit. Aggregates 0.20.1.

### apps/web

#### Added
- Accordion web adapter component (`Accordion.jsx`, `Accordion.module.css`), wired into `PageSections.jsx` as `accordionSection` renderer
- GROQ projection for `accordionSection` in `queries.js`
- Accordion exported from `design-system/index.js`
- 18 Storybook story files for web components: ContentCard, DraftBadge, MetadataCard, Pagination, TaxonomyChips, ThemeToggle, Footer, Header, Hero, MobileNav, Preheader, CardBuilderSection, CardGrid, ContactForm, ContentBlock, EditorialCard, ImageLightbox, PreviewBanner, PageSections
- Shared Storybook fixtures: `__fixtures__/siteSettings.ts`, `__fixtures__/portableText.ts`
- Explicit `argTypes` on 10 web story files (ContentCard, DraftBadge, MetadataCard, Pagination, TaxonomyChips, Footer, Header, Hero, MobileNav, Preheader)

#### Fixed
- Accordion item IDs changed from `Math.random()` to deterministic generation
- CardBuilderSection story crash — added missing `MemoryRouter` decorator (`useContext` null error)
- All placeholder images (placehold.co) replaced with Sanity CDN URLs
- Logo fixture updated to real Sugartown wordmark from Sanity CDN

### apps/studio

#### Added
- `accordionSection` schema (`schemas/sections/accordionSection.ts`)
- `accordionSection` registered in schema index
- Accordion section added to section builder arrays in article, caseStudy, node, page document schemas

### packages/design-system

#### Added
- Accordion primitive component (`Accordion.tsx`, `Accordion.module.css`, `Accordion.stories.tsx`, `index.ts`)
- Accordion exported from package barrel (`src/index.ts`)
- Explicit `argTypes` added to 7 DS story files: Accordion, Button, Card, Chip, CodeBlock, FilterBar, Media

#### Changed
- Card story argTypes expanded from 10 to 22 props; `metadata` variant added to select options
- Chip story argTypes: `grey` preset added, `undefined` option removed
- CodeBlock story argTypes: `filename` text control added
- All placeholder images (placehold.co, picsum.photos) replaced with Sanity CDN URLs

### apps/storybook

#### Added
- Storybook upgraded from v7 to v10.3.4 (new config format, React 19 compatibility)
- Custom Sugartown manager theme (`manager.ts`)
- Sidebar reorganized into 4 groups: Foundations, Primitives, Patterns, Layout
- 5 documentation stories: Welcome, ThemeGuide, TokenReference, ComponentContracts, Contributing
- Vite config (`vite.config.ts`) with alias mocks for Sanity client and contentState
- Storybook mocks for `urlFor()` and `contentState` (`mocks/sanity.js`, `mocks/contentState.js`)
- Netlify deployment config (`netlify.toml`) for pinkmoon.sugartown.io

#### Changed
- Welcome page intro copy updated to match new sidebar organisation (Foundations/Primitives/Patterns/Layout) and Pink Moon theme direction (2 modes, not 4)
- Sanity mock `urlFor()` returns Sanity CDN URL instead of placehold.co
- Storybook version reference updated to 10

### Other

#### Added
- Monorepo architecture diagram (`docs/architecture/architecture-diagram.md`)
- Post-mortem guardrails in `CLAUDE.md`: feature branch push rule, Linear Done gate, merge conflict cleanup, environment detection
- Browser-testing pre-flight and no-speculative-fix rules in `CLAUDE.md`
- Local-only directory convention in `CLAUDE.md` (`docs/drafts/`, `docs/brand/` gitignored, never committed)
- Tooling upgrade template (`docs/tooling-upgrade-template.md`)
- Desktop app cloud/local visibility feedback (`docs/feedback/`)

#### Changed
- `docs/brand/` and `docs/drafts/` untracked from git (were tracked despite gitignore)
- `.gitignore` updated for `docs/drafts/`, `docs/brand/`
- Morning housekeeping prompt updated with runtime environment detection
- Epic template updated
- SUG-38, SUG-41, SUG-46 epic docs shipped to `docs/prompts/`

---

## [0.20.0] — 2026-04-01

Responsive mobile nav, image treatments & gallery, detail hero refinement, table authoring UX, sitemap, mermaid diagrams, and WordPress media import. Aggregates 0.19.1–0.19.8.

### apps/web

#### Added
- Responsive mobile navigation — hamburger button + slide-out drawer with nav links, CTA button, footer legal/social/copyright (SUG-37)
- Mermaid diagram section renderer with theme-aware brand colours (SUG-13)
- XML sitemap (`/sitemap.xml`), `robots.txt`, and visual HTML sitemap page at `/sitemap` (SUG-15)
- Image gallery with carousel, masonry, and grid layouts plus lightbox overlay with scroll restoration, caption, and credit (SUG-30)
- Hero enhancements — eyebrow field, image treatment system (duotone standard, extreme duotone, scrim), up to 3 CTA buttons (SUG-30/33)
- Card builder thumbnail overlays using mediaOverlay treatment system
- PortableText image overlay and lightbox integration in content sections
- Detail page hero and MetadataCard compact grid layout with right-column alignment (SUG-33)
- Google Analytics 4 tracking (`G-00MF2Q9YJW`)
- Contact form reCAPTCHA v3 (invisible, score-based) spam protection — replaced earlier v2 and Netlify reCAPTCHA attempts

#### Changed
- Table wide-variant breaks out of content column to near-full viewport width
- Node legacy `content` field migrated to `sections[]` textSection on the frontend
- Structural redirects added for `/gem/*` and `/case-study/*`; dead `netlify.toml` query-param redirects removed
- Homepage hero section temporarily hidden

#### Fixed
- Table column wrapping — removed `white-space: nowrap` and greedy `width: 100%` first-column pattern; all cells now use `overflow-wrap: break-word` for dynamic width distribution
- PortableText rendering — empty block detection for React element children, h1→h2 downgrade, empty heading suppression, equalised HR spacing, collapsed top margin in textSection when heading absent
- Scroll to top on SPA route changes
- Hero background image not filling container on narrow viewports
- Border token opacity increased for visibility

### apps/studio

#### Added
- Custom `TableBlockInput` — spreadsheet-style grid editor with clipboard paste (TSV + HTML), keyboard navigation, row/column controls, header row toggle, variant selector (SUG-34)
- HTML table migration script — converts 26 legacy `htmlSection` tables to `tableBlock` within `textSection` (SUG-34)
- Mermaid section schema (`mermaidSection`) for diagram embedding (SUG-13)
- Image treatment schemas — `mediaOverlay` extended with duotone/extreme/scrim variants, `galleryImage` schema, hero eyebrow field (SUG-30)
- Hero tab on article, caseStudy, node, and page schemas with inline CTA buttons (SUG-33)
- Tool type taxonomy expanded with `toolType` field + reassignment migration
- `colorHex` migrated from plain string to `@sanity/color-input` object with migration script (SUG-8)
- Generated `schema.json` added
- `richImage` asset ref migration script

#### Changed
- Title fields relabeled to "Internal Title" on page and detail doc schemas (SUG-33)
- Archive description upgraded from string to `summaryPortableText` (PortableText)
- Node metadata fields (challenge, insight, actionItem) migrated to PortableText, then deprecated in favour of narrative sections
- `richImage` `linkUrl` migrated to `linkItem` object
- Section preview subtitles show type labels
- Sanity upgraded to 5.17.1

#### Fixed
- `navItem` / `childNavItem` schema types now registered
- Redundant `TaxonomyRefItem` X button removed

### packages/design-system

#### Changed
- Table CSS — wide-variant viewport breakout; dynamic column wrapping replaces nowrap/greedy first-column pattern
- Media overlay treatment variants (duotone standard, extreme via SVG `feComponentTransfer`, scrim)
- Card thumbnail overlay scoped to thumb container with hover zoom
- Button tertiary colour changed from pink to lime
- Duotone standard preserves image colour depth
- Border token opacity increased

### Other

#### Added
- `/eod` skill for end-of-day push/deploy workflow
- `/restart` command for dev server health checks
- Image naming convention documented (`docs/conventions/image-naming-convention.md`)
- Brand voice guide; brand style guides moved to `docs/brand/` and gitignored
- 12 migration scripts in `scripts/migrate/`
- WordPress media import artifacts (audit CSVs, inventories, rename plans)
- Dev server start script

#### Changed
- Linear-first epic workflow adopted — backlog files use `SUG-*` naming
- `docs/drafts/` gitignored for local scratchwork
- Sanity MCP no-AI-rewriting rule added to CLAUDE.md

---

## [0.19.0] — 2026-03-19

Preview UI, PortableText polish, contact form, card convergence, image optimization, content metadata governance, and taxonomy refinement. Aggregates 0.18.1–0.18.7.

### apps/web

#### Added
- PreviewBanner (lime green) and DraftBadge (amber chip) on archive cards and all detail pages; rawClient + useDraftIds/useDocHasDraft hooks for draft detection (EPIC-0177)
- Contact form with Netlify Forms integration: name/email/message fields, client-side validation, honeypot spam protection, fetch() POST; hidden static form in index.html for SPA detection; renders on /contact via RootPage (EPIC-0179)
- SanityImage component with responsive srcset (400w/800w/1200w) and Sanity CDN auto-format for WebP/AVIF (EPIC-0182)
- Hero image `<link rel="preload">` on detail pages (EPIC-0182)
- `loading="lazy"` + `decoding="async"` on all `<img>` elements (EPIC-0182)
- Breakpoint tokens (`--st-breakpoint-sm/md/lg`) with annotated `@media` queries across 13 CSS files (EPIC-0182)
- Content metadata audit script (`audit-content-metadata.js`) for taxonomy coverage gap reporting (EPIC-0183)
- Validator checks H (minimum taxonomy coverage), I (author attribution), J (SEO metadata completeness) added to `validate-content.js` with `--strict` and `--report` flags (EPIC-0183)
- Favicon injection from Sanity siteSettings via useEffect in App.jsx — replaces Vite default
- Tools taxonomy wired through projectDetailQuery, allProjectsQuery, projectBySlugQuery GROQ projections; MetadataCard on ProjectDetailPage renders tools

#### Changed
- Card adapter converged: CSS parity sync between DS Card and web Card (title token); configurable `toolsLabel`/`tagsLabel` props (EPIC-0180)
- cardImage thumbnail chain in ContentCard: `cardImageUrl → imageOverride → heroImageUrl → null` (EPIC-0181)
- Background PNGs converted to WebP (2.4 MB → 383 KB) (EPIC-0182)
- Filter nav default facet order standardized: Author → Project → Status → Tools → Category → Tag
- `@sanity/image-url` import updated from deprecated default export to named `createImageUrlBuilder`

#### Fixed
- citationRef mark handler added to PageSections — was missing, causing `unknown__pt__mark__citationRef` (EPIC-0178)
- Code block horizontal overflow fixed (EPIC-0178)
- SocialLink: mailto and tel links handled correctly
- Button component: `type` prop fix for form submission (EPIC-0179)

### apps/studio

#### Added
- Inline code decorator added to Studio portableTextConfig (EPIC-0178)
- `cardImage` field (image + hotspot + alt) added to article, caseStudy, node schemas (EPIC-0181)
- Tools taxonomy (`tools[]` reference array to `tool` documents) added to project schema Profile tab
- Taxonomy field order standardized across article, node, caseStudy, project schemas: Author → Project → Status → Tools → Category → Tag

#### Changed
- CTA button: deprecated `text` field hidden, `link.label` is canonical source
- Global inline code styling: lime pill (dark), magenta pill (light) (EPIC-0178)
- Shared portableTextComponents.jsx for page-level PT rendering (EPIC-0178)

### packages/design-system

#### Added
- Breakpoint tokens (`--st-breakpoint-sm/md/lg`) added to tokens.css (EPIC-0182)

#### Changed
- CSS parity sync with web Card: title token, configurable toolsLabel/tagsLabel props (EPIC-0180)

#### Fixed
- CodeBlock horizontal overflow fix (EPIC-0178)

### Sanity production data

- 9 unused taxonomy entries deleted (categories and tags with zero references) (EPIC-0183)
- 18 content documents backfilled to taxonomy minimums (≥1 category, ≥3 tags, ≥1 tool, ≥1 author) and published (EPIC-0183)

### docs

- Epic prompts added: EPIC-0177 through EPIC-0183; backlog prompts for brand color picker, mermaid diagrams, studio UX polish
- Node style guide and platform behaviors documentation added
- Linear integration added to epic, mini-release, and morning housekeeping workflows
- Post-mortem system: 8 process guardrails documented
- Hosting decision: Netlify selected; evaluation report at `docs/reports/hosting-evaluation.md`

---

## [0.18.0] — 2026-03-15

IA brief delivery, schema consolidation, content tooling, and content state governance. Aggregates 0.17.1–0.17.7.

### apps/web

#### Added
- Footer nav items resolve via `resolveNavLink()` — fixes broken external links; column headings use editor-controlled `header` field only; brand column centered with pink separator (EPIC-0170)
- SVG icon components (Simple Icons + Lucide) replace emoji icons across SocialLink, ThemeToggle, NodesExample, PersonProfilePage; social icons default brand pink with muted hover (EPIC-0171)
- Nav dropdown menus: hover-triggered when parent has URL, click-triggered when label-only; keyboard/Escape/click-outside support (EPIC-0171)
- Interactive Schema ERD page at `/platform/schema` — 30 entities, 44 relationships from static manifest with group filter tabs, click-to-select cards, and pink reference links (EPIC-0172)
- GROQ projections and components updated for `linkItem` schema; calloutSection renders body via PortableText with backward compat for plain text (EPIC-0173)
- Content perspective logic extracted into `contentState.js` — Sanity client delegates draft/published decision to centralized helper (EPIC-0176)
- Build-time safety plugin blocks production builds when `VITE_SANITY_PREVIEW=true` is set (EPIC-0176)
- Draft-only document detection added to `validate-content.js` (check G) — warns when docs exist only as drafts with slugs that would 404 in production (EPIC-0176)

#### Changed
- CTA style maps updated with `tertiary` as canonical; `ghost` retained for backward compat (EPIC-0172)
- Schema manifest updated for linkItem fields, socialLink relationships, deprecated homepage singleton (EPIC-0173)
- Citation renderer/queries updated for `citations[]` array; card footer layout, citation numbering, callout width fixes; NodesExample removed

#### Fixed
- Replaced 14 broken legacy token names in App.css with canonical equivalents — error states, loading, and empty states now render correctly (EPIC-0175)
- Migrated 24 legacy alias references to canonical names across 12 component CSS files (EPIC-0175)
- Deleted orphaned `design-tokens.css` (legacy parallel token file with no consumers) (EPIC-0175)

#### Removed
- Legacy `typeof` string-type guards from ContentCard/MetadataCard tool rendering (EPIC-0174)
- Legacy author string fallback from `getAuthorByline()` and `legacyAuthor` prop from MetadataCard/ArticlePage (EPIC-0174)
- Audited and corrected `NODE_EVOLUTION_MAP` and `STATUS_LABELS` to match current schema enum values (EPIC-0174)

### apps/studio

#### Added
- Navigation document gains optional `header` field for column headings (EPIC-0170)
- All icon/platform option lists consolidated into shared `iconOptions.ts` — single source across link, socialLink, person schemas (EPIC-0171)
- Nav internal page picker now includes archivePage documents (EPIC-0171)
- `linkItem` extended with `label`, `openInNewTab`, expanded URL validation; active schemas swapped from `link` → `linkItem` across ctaButton, ctaButtonDoc, preheader, homepage, siteSettings (EPIC-0173)
- `calloutSection` body upgraded from plain text to Portable Text with inline link support (EPIC-0173)

#### Changed
- CTA button icon field hidden (was exposing social icon list) (EPIC-0171)
- CTA button style enum renamed `ghost` → `tertiary` on both `ctaButton` and `ctaButtonDoc` paired schemas (EPIC-0172)
- Homepage singleton deprecated (EPIC-0173)
- `citation` → `citations[]` array with `linkItem` on `cardBuilderItem`

### packages/design-system

#### Fixed
- Migrated legacy alias references (`--st-font-mono`, `--st-font-sans`) to canonical names in Chip and Button CSS (EPIC-0175)
- Registered `--st-transition-fast`, `--st-color-surface-subtle`, and `--st-page-gutter` in tokens.css (synced with web) (EPIC-0175)

### scripts

#### Added
- `cleanup-tag-tool-duplicates.js`: migrated 7 tag→tool refs, deleted 25 duplicate tags (EPIC-0174)
- `cleanup-orphan-tags.js`: deleted 132 zero-reference orphan tags (256 → 92) (EPIC-0174)
- `backfill-default-author.js`: set default author on 35 node docs (EPIC-0174)
- `link-to-linkItem.js` migration script with `DRY_RUN=1` support (EPIC-0173)
- Token validator scans all CSS files for unknown `var(--st-*)` references with component-scoped API token allowlist (EPIC-0175)

### docs

#### Added
- Content state policy document (`docs/content-state-policy.md`) covers published-only contract, preview mode, unpublish implications, build-time enforcement (EPIC-0176)
- Backlog priorities converted from HTML to Markdown; shipped epics marked
- Legacy PRDs curated into canonical `docs/briefs/` library

---

## [0.17.0] — 2026-03-12

Content authoring expansion, section parity, and rendering unification. Aggregates 0.16.1–0.16.4.

### apps/web

#### Added
- Hero-first layout on detail pages — hero image renders flush to header, above back-nav/title
- Tools taxonomy wired end-to-end: GROQ dereferencing, `/tools` archive, `/tools/:slug` detail, filter facet, validators (EPIC-0162)
- Chip group labels (TOOLS / TAGS) rendered inline with baseline-aligned chips; list-layout cards stretch to full width (EPIC-0162)
- `tableBlock` PortableText renderer for structured tables in rich text (EPIC-0163)
- `calloutSection` GROQ projection and renderer (EPIC-0164)
- `categoryPosition` wired through queries and ContentCard — archive pages and card builders control chip placement (EPIC-0166)
- `linkUtils.js` utility (`isExternalUrl`, `getLinkProps`) shared by Button, Link atom, and NavigationItem (EPIC-0168)
- Shared PT renderer handles `citationRef` mark → `CitationMarker` superscript; detail pages render `CitationZone` + `CitationNote` list when citations present (EPIC-0169)
- `citations[]` projected in article, node, and caseStudy detail queries (EPIC-0169)
- Shared PortableText serializer for inline code marks
- MetadataCard redesigned as catalog card layout with Storybook stories
- Themed background images (dark/light flourish PNGs) added to public assets, then commented out for design iteration

#### Changed
- Button renders React Router `<Link>` for internal hrefs and `<a target="_blank">` for external; callers no longer pass manual `target`/`rel` (EPIC-0168)
- Header CTA renders through Button component; seafoam `.ctaButton*` CSS rules removed (EPIC-0168)
- `context="detail"` prop added to PageSections with detailContext CSS overrides for consistent section spacing (EPIC-0167)
- `.detailContent` typography tokenised to DS font/size/weight tokens instead of hard-coded values (EPIC-0167)
- Card builder grid layout updated: tags rendering fix, citations support, reusable linkItem

#### Fixed
- `imageGallery` GROQ projections fixed to resolve images via `asset->url` across all detail queries (EPIC-0167)
- HTML entity decoding added to PortableText content spans
- EPIC-0162 validator, redirect, and documentation gaps closed

### apps/studio

#### Added
- `tool` document type added as 5th taxonomy primitive (name, slug, description) (EPIC-0162)
- `toolType`, `url`, `logo` fields added to tool schema
- `tableBlock` schema for Portable Text tables (EPIC-0163)
- `calloutSection` schema created and wired to all doc types (EPIC-0164)
- `cardBuilderSection` added to article, caseStudy, node section builders (EPIC-0165)
- `citationRef` annotation added to `standardPortableText` — inline citation markers available in all rich text fields (EPIC-0169)
- `citationItem` reusable object schema for endnote definitions (EPIC-0169)
- `citations[]` array field added to article, node, and caseStudy (EPIC-0169)
- Reusable `linkItem` object schema
- `RemoveReferenceAction` and `TaxonomyRefItem` custom Studio components (EPIC-0162)

#### Changed
- `tools[]` on article, caseStudy, node converted from string enum to reference array (EPIC-0162)
- `categoryPosition` field added to content docs, then refactored to archive/cardBuilder (EPIC-0166)
- Standalone `content` field on node and article deprecated — moved to Legacy group with migration guidance (EPIC-0167)
- `ctaButton` label corrected from "Secondary (Seafoam)" to "Secondary (Lime)" (EPIC-0168)
- AI Context and Agentic Caucus tabs merged into single tab on node schema

### packages/design-system

#### Changed
- Card CSS and stories updated for alignment with web Card typography and chip label changes

### scripts

#### Added
- `migrate-tools.js`: seeds 30 tool documents, migrates 49 content docs from string to reference, reports 25 tag-tool overlaps (EPIC-0162)
- `migrate-content-to-sections.js`: batch-converts standalone content[] blocks into textSection entries (EPIC-0167)
- `backfill-tool-type.js`: backfills toolType field on tool documents

### Other

- Epic prompts added for EPIC-0162 through EPIC-0169
- Backlog priorities updated
- Epic template updated with lifecycle guidance

---

## [0.16.0] — 2026-03-07

Content primitives, hero layout control, and archive grid rework. Aggregates 0.15.1–0.15.4.

### apps/web

#### Added
- `CardBuilderSection` renderer — editors compose freeform card grids from Sanity with per-card editorial content and optional citations (EPIC-0160)
- Citation web adapter at `design-system/components/citation/` bridges DS Citation into the web app (EPIC-0160)
- Grid/list layout toggle on archive pages with `sessionStorage` persistence per archive slug (EPIC-0161)

#### Changed
- Detail pages use canonical `--st-width-detail` (760px) token; archive pages use `--st-width-archive` (1140px) token — retired `--st-page-max` and `--st-content-width` references removed (EPIC-0153)
- HeroSection reads `imageWidth` from Sanity: content-width (constrained, default) or full-width (viewport breakout via `calc(-50vw + 50%)`); `border-radius: 0` enforced on all hero surfaces and overlay pseudo-elements (EPIC-0153)
- Hero text forced to white on image-bearing heroes; ghost CTA button maps to tertiary variant (EPIC-0153)
- Card titles changed from Playfair Display 1.4rem/700 to Fira Sans (`--st-font-family-ui`) 1rem/600 via `--st-card-title-size` component token (EPIC-0161)
- Chip rows render group labels ("Tools ·" / "Tags ·") via passthrough props from ContentCard (EPIC-0161)

#### Fixed
- Archive layout: `container-type: inline-size` removed (interfered with flex-grow negotiation); replaced with media queries; sidebar uses `flex-wrap` instead of rigid CSS grid; 420px 2-up grid breakpoint, 640px list breakpoint, unified title styling across grid and list variants

### apps/studio

#### Added
- `heroSection` schema gains `imageWidth` radio field (`content-width` | `full-width`, default `content-width`) (EPIC-0153)
- `cardBuilderItem` object and `cardBuilderSection` section type registered for page builder use (EPIC-0160)

#### Changed
- 8 deferred `archivePage` fields moved to "Advanced (coming soon)" tab; display tab fields also deferred (none currently wired)
- Hero section on `archivePage` moved to Advanced tab
- CTA button secondary label renamed from "Seafoam" to "Lime"

### packages/design-system

#### Added
- `CitationMarker`, `CitationNote`, and `CitationZone` components with 8 semantic `--st-citation-*` tokens (EPIC-0159)
- `--st-width-detail` (760px) and `--st-width-archive` (960px) width tokens added and synced across both token files (EPIC-0153)
- `--st-card-title-size` component token for card title typography (EPIC-0161)
- Chip rows support `toolsLabel` / `tagsLabel` props for group label rendering (EPIC-0161)
- 3 new Card stories: CardTypography, NarrowContext, CardChipLabels; 5 Citation stories (EPIC-0159, EPIC-0161)

### Other

- Epic briefs added for EPIC-0153, EPIC-0159, EPIC-0160, EPIC-0161
- Archive deferred fields backlog and backlog priorities export added
- Morning housekeeping prompt updated with Vite cache staleness check

---

## [0.15.0] — 2026-03-05

Design system foundation: Card primitive, Chip primitive, light/dark theme system,
URL redirect implementation, and card adapter migration across all archive surfaces.
aggregates 0.14.1–0.14.5.

### apps/web

#### Added
- `ThemeToggle` component in Header — toggles `[data-theme]` on `<html>`, persists to `localStorage`; `index.html` defaults to `data-theme="dark"`
- Light theme stylesheet (`theme.light.css`) deployed to design system; semantic/base/component token JSON files updated with theme-aware values
- Web Chip adapter (`design-system/components/chip/`) — mirrors DS Chip, uses react-router-dom `<Link>`
- `validate:tokens` script — checks all `var(--st-*)` references in CSS resolve to defined tokens
- 326 legacy WordPress URLs classified and redirected via `netlify.toml` (5 decision batches)

#### Changed
- Web Card adapter rewritten to DS Card named-prop API (`variant`, `density`, `status`, `evolution`, `category`, `tags[]`, `tools[]`, `href`)
- `ContentCard` maps Sanity document fields to DS Card props; derives chips from `projects[]`, `categories[]`, `tools[]`, `tags[]`
- `MetadataCard` uses `variant='metadata'` with structured label/value rows and per-type chip rows
- `TaxonomyChips` refactored to use web Chip adapter with `tag`/`tool`/`category` variants
- `ArchivePage` wires `displayStyle` field to Card `variant` prop (`grid` → `default`, `list` → `listing`)
- Dark-mode overrides applied to all web design system component CSS modules
- `theme.pink-moon.css` updated to new token structure; token JSON files extended with theme-aware values

#### Fixed
- `NodePage` content section rendering corrected
- `validate:content` extended with additional integrity checks
- `--st-radius-1/2/3` numeric series added to web token file to match DS package

### apps/studio

#### Changed
- Node `Status` field renamed to `Evolution`; project lifecycle stages expanded (Seed → Sunset)
- `archivePage`: `displayStyle` field added (`grid` | `list`); `cardOptions` expanded to structured object (`showExcerpt`, `showHeroImage`, `compact`, `defaultImage`); legacy `listStyle` hidden
- `article` and `caseStudy`: `status` field removed — editorial lifecycle handled by Sanity document state
- Sanity + `@sanity/vision` bumped 5.12 → 5.13

### packages/design-system

#### Added
- `Card` component: named-prop API (`variant`, `density`, `category`, `tags[]`, `tools[]`, `metadata[]`, `accentColor`, `href`, `thumbnailUrl`, `status`, `evolution`); 17 Storybook stories; card-specific token layer
- `Chip` component: polymorphic `<span>`/`<a>`, variants `tag` (filled pink), `tool` (outlined seafoam), `category` (neutral); optional `colorHex` accent via `color-mix()`; 5 stories
- `Button/index.ts` export (was missing)
- Light theme stylesheet (`theme.light.css`); `theme.pink-moon.css` updated to new token structure

#### Changed
- Dark-mode overrides applied across all DS component CSS modules (Blockquote, Button, Callout, CodeBlock, Media, Table)
- Token layer extended with theme-aware semantic tokens and card-specific tokens

#### Fixed
- Token drift resolved: 54 tokens missing from DS package added pre-release (spacing `--st-space-7/8`; semantic radius aliases; background, text, link, state color aliases; font heading aliases; spacing stack/inline/inset/gutter aliases; shadow semantic aliases; Pill/Tag component tokens; media component tokens; legacy aliases)
- `--st-button-radius` corrected from `var(--st-radius-sm)` (8 px) to `var(--st-radius-button)` (= 4 px, matching web)

### apps/storybook

#### Changed
- Docs canvas background matches active theme (`docs-overrides.css`); `preview.ts` wires `withTheme` decorator to docs canvas

### Other

#### Added
- Mini-release cadence established (two-tier: PATCH per epic, MINOR aggregating patches); `CLAUDE.md` created with epic close-out sequence and studio schema isolation rule; epic template updated with pre-execution completeness gate and post-epic close-out section

---

## [0.14.0] — 2026-03-01

Taxonomy entity pages, detail-page metadata consolidation, content tooling, and routing fixes. Branch: `epic/taxonomy-governance` → `main`

### apps/web

#### Added
- TaxonomyArchivePage (`src/pages/TaxonomyArchivePage.jsx`): linked listing at `/people`, `/categories`, `/tags`, `/projects` — people render avatar (or initial fallback) + name + primaryTitle; categories/projects render colour dot + name + description; tags render name + description; replaces previous 404/placeholder routes
- PersonProfilePage (`src/pages/PersonProfilePage.jsx`) at `/people/:slug`: profile header with name rendered as "Full Name (Short Name)" in brand pink, bio, expertise chips (linked category refs), roles/titles section, social links, backreferenced content grouped by type via ContentCard
- ProjectDetailPage (`src/pages/ProjectDetailPage.jsx`) at `/projects/:slug`: colour accent bar derived from project colour, status badge, categories/tags chips, priority with emoji label, KPI list (metric / current / target), unified content timeline via ContentCard
- MetadataCard component (`src/components/MetadataCard.jsx`): sidebar surface consolidating content type, status, AI tool, conversation type, client, role, published date, authors, and taxonomy chips (per-type rows: Project / Category / Tags); project-specific fields: projectId, priority with PRIORITY_LABELS map, KPI list; replaces inline metadata blocks in NodePage, ArticlePage, CaseStudyPage
- ContentNav component (`src/components/ContentNav.jsx`): prev/next sequential navigation at the bottom of NodePage, ArticlePage, CaseStudyPage; adjacent items resolved via GROQ using `^.publishedAt` — no extra API round-trips; renders null when neither neighbour exists

#### Changed
- ContentCard: `cardOptions` prop wired — compact/full size variants and `showMeta` toggle driven by `archivePage.cardOptions`
- Card web adapter: `'metadata'` variant added (suppresses hover lift and min-height for sidebar context)
- ProjectDetailPage: custom inline metacard div replaced with MetadataCard; projectId, priority, kpis props added to MetadataCard; PRIORITY_LABELS and STATUS_LABELS centralised in MetadataCard; duplicate local style rules removed

#### Fixed
- Sanity web client (`src/lib/sanity.js`): `perspective: 'published'` added — raw-mode queries were returning `drafts.*` documents before published ones when both shared a slug, causing the empty draft to shadow published content
- MetadataCard display labels: conversationType and aiTool raw Sanity keys now resolve to full display titles (e.g. `"architecture"` → `"🏗️ Architecture Planning"`, `"claude"` → `"🤖 Claude"`); node status map extended with validated / implemented / deprecated / evergreen; taxonomy display split from single "Classification" row into per-type rows
- TaxonomyDetailPage back-link URL: `type + 's'` computation replaced with explicit `archivePath` per TAXONOMY_CONFIG entry — was producing `'categorys'` and `'persons'` instead of `'categories'` and `'people'`
- Person profile image: `personProfileQuery` now projects `hotspot` and `crop` fields; `urlFor` receives full image object (not `.asset`) — hotspot/crop was previously ignored

### apps/studio

#### Added
- autoTimestamps plugin (`plugins/autoTimestamps.ts`): wraps the Publish action for article, node, caseStudy, page; `publishedAt` auto-set to now() on first publish only (user-set values preserved); `updatedAt` always set to now() on every publish; `initialValue` pre-fills `updatedAt` on new document creation

#### Changed
- person schema: Basics and SEO field groups added; `expertise` field migrated from `string[]` to `category` reference array; 7 new fields: `headline`, `location`, `pronouns`, `featured`, `socialLinks[]`, `seo`; preview format updated to `"Full Name (Short Name)"`
- project schema: Basics, Profile, and SEO field groups added; `categories[]` (category reference array) added; `seo` object field added
- archivePage schema: `cardOptions` object field added — `size` (compact | full) and `showMeta` (boolean) allow editors to set card density per archive
- sanity + @sanity/vision bumped 5.11 → 5.12

#### Fixed
- 'Schedule publish' action suppressed via `document.actions` filter in `sanity.config.ts` — Sanity was injecting the platform-level scheduling action on the free-tier project even without `@sanity/scheduled-publishing` installed, displacing the standard Publish button

### packages/design-system

#### Added
- `ContentNav/ContentNav.stories.tsx`: 4 variant stories (both / prev-only / next-only / neither) using plain `<a>` tags to keep DS package self-contained

#### Changed
- `Card/Card.tsx`: `'metadata'` added to variant union; `title` prop made optional; header block made conditional — aligns TypeScript types with web adapter behaviour
- `Card/Card.stories.tsx`: Metadata variant stories added (Node full, Article minimal, CaseStudy with client/role, MetadataProject with projectId / priority / KPI list / taxonomy chip rows)
- `Button/`: Button component moved from flat component root into own subdirectory (`Button.tsx`, `Button.module.css`, `Button.stories.tsx`) — no behaviour change

### Other

#### Added
- `scripts/bulk/`: field-contract-driven CSV export (`pnpm bulk:export`) and re-import (`pnpm bulk:import`) — `field-contract.js` as single source of truth; `export-csv.js` with `--type`, `--fields`, `--published-only` flags; `import-csv.js` with validation pipeline (enum, date, ref resolution), dry-run diff preview, backup snapshots, patch-only writes
- `scripts/audit/wp-url-spider.js` (`pnpm audit:urls`): crawls WordPress REST API + sitemap, cross-references Sanity docs and existing redirects, classifies all legacy URLs; first run: 326 WP URLs found, 59 matched, 266 taxonomy
- `.claude/commands/morning.md`, `.claude/skills/morning/SKILL.md`: morning housekeeping skill added

#### Changed
- `apps/web/scripts/validate-taxonomy.js`: 5 new checks added (E–I) covering person/project slug+name coverage and dangling `authors[]` / `projects[]` references; 9 checks total (was 4)
- `MEMORY.md`: component-check rule, URL pluralization rule (archivePath requirement), Sanity client `perspective` rule, and validate-content.js path added
- `docs/epic-template.md`: route smoke-test acceptance criteria added to standard Acceptance Criteria section
- `docs/backlog/EPIC-tool-doctype.md`, `docs/studio-setup.md`, `docs/tasks/url-audit-spider-spec.md` added

---

## [0.13.0] — 2026-02-25
Design system component library, adapter layer, htmlSection rendering, and filter model hardening. Branch: `feat/v7c-legacy-components`

### packages/design-system

#### Added
- Card component (`src/components/Card/`): 4 variants (default, compact, listing, dark), polymorphic `as` prop for SPA routing, slots for eyebrow (`ReactNode`), title, subtitle, children, footer; hover lifts -4px with brand pink glow shadow
- Chip component (`src/components/Chip/`): renders as `<span>`, `<a>`, or `<button>` based on props; `color-mix()` color system via single `--chip-color` custom property; `colorHex` override; `isActive` state with solid fill; sm/md sizes; 4px squircle border-radius
- FilterBar component (`src/components/FilterBar/`): sidebar facet UI rendered as `<aside>`; accepts `FilterModel` array of facets with options; native checkboxes with `accent-color` brand tinting; color swatches for taxonomy options; `onFilterChange`/`onClearAll` callbacks; renders `null` when filter model is empty
- Table component (`src/components/Table/`): 3 variants (default, responsive, wide); zebra striping; pink accent header; responsive card collapse at ≤860px; exports `Table` and `TableWrap`
- Blockquote component (`src/components/Blockquote/`): 3px pink left border (`--st-color-brand-primary`), italic text, muted grey; optional `citation` prop renders as `<footer><cite>`
- Callout component (`src/components/Callout/`): 5 variants (default/info/tip/warn/danger) with Lucide React icons; optional `title` prop; variant-specific background colors from tokens
- CodeBlock component (`src/components/CodeBlock/`): Prism.js syntax highlighting with 12 language grammars (JS, TS, CSS, HTML, JSON, Bash, Python, JSX, TSX, Markdown, YAML, SQL); custom Sugartown Prism theme (pink keywords, seafoam strings, lime comments); `filename` prop; meta bar with language label; also exports `InlineCode` sibling component for inline `<code>` in prose
- Media component (`src/components/Media/`): responsive `<figure>` with duotone overlay (3 presets: standard, featured, subtle; plus custom mode) and color overlay mode (arbitrary CSS color + opacity); hover zoom; optional `<figcaption>` caption
- `COMPONENT_CONTRACTS.md`: authoritative visual spec for Chip, FilterBar, Card — anatomy diagrams, sizing tables, color system details, state tables, Figma guidance, do/don't rules, production migration status, web adapter sync workflow
- `VISUAL_AUDIT.md`: component visual audit tracking document
- Foundation documentation stories: `Colors.stories.tsx` (brand palette, neutral palette, status colors, all swatches grid) and `Typefaces.stories.tsx` (font families, type scale, weights, line heights) under `Foundations/` Storybook path

#### Changed
- Button visual contract overhauled (`Button.tsx`, `Button.module.css`): primary uses correct brand pink (`#ff247d`) with hover lift (-2px) and `--st-shadow-pink-glow`; secondary changed from grey ghost to lime accent (`#D1FF1D`) with hover lift and `--st-shadow-lime-glow`; new tertiary variant (transparent background, brand-pink border and text, hover fills with 8% pink); Pink Moon theme adaptation added (frosted-glass substrate, `backdrop-filter: blur(14px)`, pill `border-radius`, inner glow rings per variant)
- Brand pink corrected from `#FF69B4` (hot pink) to `#ff247d` (canonical Sugartown brand pink) across all token references
- Token system (`tokens.css`) restructured from flat variables to explicit 3-tier architecture: Tier 1 raw primitives (full color scales including void-900 through white neutral ramp, 8-point rem spacing, 3 font family stacks, 7-step type scale, shadow primitives with brand-colored glows), Tier 2 semantic aliases (role-named: `--st-color-brand-primary`, `--st-color-text-primary`, `--st-color-bg-surface`, etc.), Tier 3 component tokens (Card, Button, Table, Blockquote, Callout, Code, Media groups); legacy flat aliases retained for back-compat

### apps/web

#### Added
- DS adapter layer: JSX mirrors of all 8 DS components in `src/design-system/components/` (card, blockquote, callout, codeblock, table, media adapters created; button adapter updated) — bridges DS primitives to the web app via `src/design-system/index.js` barrel export
- ContentCard data adapter (`src/components/ContentCard.jsx`): replaces inline card functions previously duplicated in ArchivePage and TaxonomyDetailPage; standardizes docType derivation via `DOC_TYPE_MAP`, SPA routing via `as={Link}` with `getCanonicalPath()`, eyebrow composition with status badges (`STATUS_DISPLAY` map), dot-separated meta line (aiTool for nodes, client + role for case studies, publishedAt for all), taxonomy chips in footer, HTML entity decoding for excerpts; always uses `variant="listing"` for archive density
- HtmlSection component in PageSections: renders raw HTML via `dangerouslySetInnerHTML` with class `st-html-section` for scoped CSS targeting
- Legacy HTML styles (`PageSections.module.css`): 200+ lines scoped to `:global(.st-html-section)` for WordPress-migrated content — container (max-width 800px centered), typography resets (p, h2-h4, ul/ol, hr, a with brand pink), table styles matching DS Table (pink accent thead, zebra striping, thumbnail cells, column width utilities, responsive card layout at 860px breakpoint), blockquote matching DS Blockquote, code block matching DS CodeBlock, inline code matching DS InlineCode
- 3 new filter model enum facets: `client` (order 5), `tools` (order 6), `status` (order 7) — with enum-specific handling in `buildFilterModel()` and `applyFilters()`
- `htmlUtils.js`: HTML entity decoder utility for excerpt rendering
- Pink Moon theme CSS file (`src/design-system/styles/theme.pink-moon.css`)
- SEO field migration script (`scripts/migrate-seo-fields.js`): migrates legacy `seo.metaTitle`/`seo.metaDescription` → canonical `seo.title`/`seo.description`; sets `autoGenerate` based on whether content had real Yoast overrides
- Array key migration script (`scripts/migrate-add-array-keys.js`): adds missing `_key` to `tags[]` on WP-imported documents
- Content validator script (`scripts/validate-content.js`)

#### Changed
- PageSections (`src/components/PageSections.jsx`) wired to DS components: Sanity blockquote blocks route through `<Blockquote>`; inline code marks route through `<InlineCode>`; `@sanity/code-input` blocks route through `<CodeBlock>` with Prism highlighting; hero/CTA buttons use DS `<Button>` with `variant="primary"`/`"secondary"` instead of raw `<button>` elements
- Button adapter (`src/design-system/components/button/`) updated to match new DS visual contract (lime secondary, tertiary variant, Pink Moon theme)
- Media adapter (`src/design-system/components/media/`) updated with duotone and color overlay support
- seoMetadata field descriptions updated for editorial clarity in Studio UX

#### Fixed
- FilterBar rendered `option.title` (undefined) instead of `option.label` — filter option labels were blank
- FilterBar enum facets used `option.slug` (undefined for enums) as URL param value — filter checkboxes produced empty URL params; now falls back to `option.id`
- `ARCHIVE_QUERIES` were not projecting `client`, `status`, `tools` fields — `buildFilterModel()` received no data for these facets, producing empty enum options

### apps/studio

#### Added
- `htmlSection` schema (`schemas/sections/htmlSection.ts`): section type for raw HTML content with `label` and `htmlContent` fields; HTML-stripping preview via `prepare()`
- `mediaOverlay` schema (`schemas/objects/mediaOverlay.ts`): per-image overlay configuration with `overlayType` (none/duotone/color), duotone presets (standard/featured/subtle), custom duotone colors, color overlay (CSS color + opacity 0–100)
- `sections[]` field added to `node` schema (`schemas/documents/node.ts`): array of heroSection, textSection, imageGallery, ctaSection, htmlSection — bringing node into section builder parity with page and caseStudy
- `sections[]` field added to `article` schema (`schemas/documents/article.ts`): same 5 section types — completing section builder parity across all 4 content types (page, caseStudy, node, article)
- `htmlSection` and `mediaOverlay` registered in schema index (`schemas/index.ts`)

#### Changed
- `richImage` schema (`schemas/objects/richImage.ts`) updated to embed `mediaOverlay` object for per-image overlay configuration
- Node `aiTool` option "Mixed" renamed to "Agentic Caucus"
- `@sanity/code-input` updated 7.0.7 → 7.0.8

### apps/storybook

#### Added
- Google Fonts loading via `<link>` tags in `preview-head.html` (Playfair Display: 400/700 normal + 400 italic; Fira Sans: 400/500/600/700) — resolves unreliable CSS `@import url()` in Storybook's Vite config
- Stories for all 8 new DS components (Card, Chip, FilterBar, Table, Blockquote, Callout, CodeBlock, Media) and updated Button stories

### Sanity production data

- 62 documents: SEO fields migrated from legacy `seo.metaTitle`/`seo.metaDescription` to canonical `seo.title`/`seo.description` with `autoGenerate` set based on Yoast override detection
- 50 WP-imported documents: missing `_key` property added to `tags[]` arrays, restoring Studio editability (tags were read-only without `_key`)

### Other

- Stylelint config (`.stylelintrc.json`): enforces `--st-*` custom property namespace, forbids `!important`, limits nesting depth to 3, whitelists CSS Modules pseudo-classes and `color-mix()`
- Token validator script (`scripts/validate-tokens.js`): detects drift between `apps/web/src/design-system/styles/tokens.css` and `packages/design-system/src/styles/tokens.css`; reports missing or mismatched tokens; exits non-zero on errors
- Epic template (`docs/epic-template.md`): structural template with lessons from htmlSection post-mortem
- Post-mortem prompt template (`docs/post-mortem-prompt.md`)
- Migration scripts added: `scripts/migrate/backfill-html-section.js` (appends legacy HTML as sections), `scripts/migrate/featured-to-hero.js` (migrates featuredImage to heroSection)
- `.claude/launch.json` added for dev server configurations (web on 5173, studio on 3333)

---

## [0.12.0] — 2026-02-22
SEO auto-extraction and resolver system. Branch: `main` (direct)

### apps/web

#### Added
- `src/lib/seo.js` — `extractPlainText(body, maxLength)` added as a named export: pure-JS Portable Text walker; extracts text from `children[].text` of `_type: 'block'` blocks only; skips `style: 'code'` blocks and embedded non-block objects; strips HTML tags; collapses whitespace; sentence-safe truncation (backs up to last space before maxLength cut; hard-truncates only when no space exists in the segment); returns `''` for null/undefined/empty body without throwing

#### Changed
- `src/lib/seo.js` — `resolveSeo()` fully rewritten:
  - **Signature change:** `resolveSeo({ docSeo, docTitle, docType, docSlug, siteDefaults })` → `resolveSeo(doc, siteSettings)` — full document object passed; resolver reads `doc.seo`, `doc.title`, `doc.excerpt`, `doc.body`, `doc._type`, `doc.slug` directly
  - **Auto mode** (`doc.seo.autoGenerate !== false`, or field absent — treated as `true`): title = `"${doc.title} | Sugartown Digital"`
  - **Manual mode** (`doc.seo.autoGenerate === false`): title = `doc.seo.title` (exact, as entered)
  - **Fallback** (both modes): empty title → `siteSettings.defaultMetaTitle ?? 'Sugartown Digital'`
  - **Description chain** (auto mode): `doc.seo.description` (explicit override, respected in both modes) → `doc.excerpt` → `extractPlainText(doc.body, 160)` → `siteSettings.defaultMetaDescription` → `''`
  - **Description chain** (manual mode): `doc.seo.description` → `siteSettings.defaultMetaDescription` → `''`
  - All descriptions passed through `normaliseDescription()`: HTML stripped, sentence-safe 160-char trim
  - Canonical URL derivation updated to read `doc._type` and `doc.slug` (string or object) from doc directly
  - `SEO_FRAGMENT` updated to include `autoGenerate` field in the `seo {}` GROQ projection
  - Backward-compatible: documents without `autoGenerate` set behave identically to `autoGenerate: true`
- `src/lib/queries.js`:
  - `nodeBySlugQuery` — added `_type`, `"body": content[]` (alias for Portable Text body; enables `extractPlainText` fallback in auto description mode)
  - `articleBySlugQuery` — added `_type`, `"body": content[]`
  - `caseStudyBySlugQuery` — added `_type` (no body alias; caseStudy body is `sections[]`, not a Portable Text field; `excerpt` covers auto-description fallback)
  - `pageBySlugQuery` — added `_type`
  - `archivePageBySlugQuery` — added `_type`
- `src/pages/ArticlePage.jsx`, `NodePage.jsx`, `CaseStudyPage.jsx`, `RootPage.jsx`, `HomePage.jsx`, `ArchivePage.jsx` — all six `resolveSeo()` call sites migrated to new `resolveSeo(doc ?? null, siteSettings)` signature
- `src/components/SeoHead.jsx` — JSDoc usage example updated to new signature (no runtime logic change)

### apps/studio

#### Added
- `schemas/objects/seoMetadata.ts` — `autoGenerate` boolean field added as the first field in the `seoMetadata` object: `type: 'boolean'`, `initialValue: true`; description instructs editors that disabling switches title/description to exact manual override mode; all existing fields (`title`, `description`, `canonicalUrl`, `noIndex`, `noFollow`, `openGraph`) left unchanged and in original order

### Validator state at release

```
pnpm validate:urls    ✅  All checks passed — URL authority is clean.
pnpm validate:filters ✅  All filter models produced successfully. No WP-era keys.
pnpm --filter web build  ✅  341 modules transformed. Built in ~1s. Zero errors.
```

---

## [0.11.0] — 2026-02-22
Taxonomy architecture refactor, controlled vocabulary, routing hardening, and URL namespace protection. Branch: `main` (direct — multiple micro-epics)

### apps/web

#### Added
- `scripts/validate-taxonomy.js` — taxonomy integrity validator; 4 checks: (A) WARN on >2 categories per doc, (B) WARN on 0 categories, (C) FAIL on non-canonical `tools[]` values, (D) FAIL on dangling `tags[]` refs pointing to non-existent tag documents; exits 1 on FAIL, 0 on clean
- `"validate:taxonomy"` pnpm script registered in `apps/web/package.json`

#### Changed
- `src/lib/queries.js` — fixed `allTagsQuery` bug: `slug` was returning raw Sanity slug object `{current: "..."}` instead of aliased string; changed to `"slug": slug.current`; added `description` to `allTagsQuery` projection
- `src/lib/queries.js` — added `status` and `tools` to `facetsRawQuery`, `allArticlesQuery`, `allCaseStudiesQuery`; added `tools` to `allNodesQuery`

#### Fixed
- `scripts/validate-urls.js` — added `RESERVED_PAGE_SLUGS` constant and check block (C) "Reserved Namespace Collision Check"; detects when a `page` document slug would collide with an archive route namespace (`articles`, `case-studies`, `knowledge-graph`, `nodes`, `tags`, `categories`, `projects`, `people`); collision count wired into error tally (hard fail, exits non-zero); summary sections re-labelled C→D, D→E

### apps/studio

#### Added
- `schemas/documents/tag.ts` — added `description` field (text, max 300 chars) to tag documents; enables editors to document vocabulary intent and usage guidelines
- `schemas/documents/article.ts` — added `status` field (string enum: draft/published/archived, initialValue: published, radio layout) and `tools[]` field (array of strings, 30-item controlled enum matching schema across all content types)
- `schemas/documents/caseStudy.ts` — same `status` and `tools[]` additions as article
- `schemas/documents/node.ts` — added `tools[]` field (same 30-item enum; note on relationship to existing `aiTool` field)

#### Changed
- `schemas/documents/tag.ts` — expanded doc comment to document controlled vocabulary rules; `name` max length raised from 30 → 50 characters
- `schemas/documents/article.ts` — `categories[]` validation changed from `max(3)` → `max(2)` with updated warning text; `tags[]` gained `Rule.unique()` and controlled vocabulary comment
- `schemas/documents/caseStudy.ts` — same `categories[]` and `tags[]` changes as article
- `schemas/documents/node.ts` — `categories[]` validation changed from `max(3)` → `max(2)`; `tags[]` gained `Rule.unique()`

### scripts

#### Added
- `scripts/migrate-taxonomy.js` — full taxonomy migration script; `TAG_MAP` object (~200 entries mapping 256 WP-era tag IDs to `tool | keep | remap | archive` actions); `CANONICAL_TOOLS` Set (30 values, matches schema enums); dry-run by default (`--execute` for live writes); 5-second abort window in execute mode; per-document change log with action types (TOOL/KEEP/REMAP/ARCHIVE/UNMAPPED); summary counters; exits non-zero on unmapped tags in execute mode
- Root `"migrate:taxonomy"` and `"validate:taxonomy"` scripts registered in root `package.json`

### App.jsx (routing hardening)

#### Added
- `NodeSlugRedirect` component — thin wrapper using `useParams()` to interpolate `:slug` into redirect target; required because `<Navigate>` cannot reference URL params directly
- `/knowledge-graph/:slug` route — canonical node detail route was entirely missing; added with `<NodePage />`

#### Fixed
- `/nodes/:slug` was routing directly to `<NodePage />` instead of redirecting to `/knowledge-graph/:slug`; fixed by replacing with `<NodeSlugRedirect />`

### Sanity production data

- 53 content documents patched via `migrate-taxonomy.js --execute`:
  - 77 tool-type tags extracted into `tools[]` arrays (e.g. `"contentful" → tools["contentful"]`)
  - 26 near-duplicate tags remapped to canonical IDs (e.g. `"design systems" → wp.tag.234 "design system"`)
  - 62 garbage/status/client-name tags archived (removed from content)
  - 191 conceptual/thematic tags retained in controlled vocabulary
  - 9 previously unmapped tags (omnichannel, PRD, alt text, content-as-code, content audit) resolved as controlled-vocabulary keeps

### Filter Model Architecture (Archive Filter System epic)

#### apps/web

##### Changed
- `src/lib/filterModel.js` — major update:
  - Added JSDoc output contract (`FilterModel`, `FilterModelFacet`, `FilterModelOption` typedefs) at top of file
  - Added `FACET_TYPE` map distinguishing `'reference'` (author, project, category, tag) from `'enum'` (tools, status)
  - Added `tools` and `status` as enum-type facet dimensions to `DEFAULT_FACET_LABELS`, `extractFacetItems()`, `normalizeTaxonomyItem()`
  - Enum facets synthesize `{_id, name}` objects from raw string values; normalized to `{id, label}` shape (no `slug`)
  - `normalizeTaxonomyItem()` now attaches `parent` to category options (for hierarchy support)
  - `buildFilterModel()` now accepts optional `options` param: `{ groupByParent?: boolean }` (default `false`)
    - When `groupByParent: true`: category facet gains `grouped: true`; each category option carries a `parent` property if the category has one; flat behavior is fully preserved when `false`
  - Facets with 0 options are **omitted** from output (previously emitted as empty arrays)
  - Each facet in output now carries a `type` field (`'reference' | 'enum'`)
  - `fetchFilterModel()` updated to pass `options` through to `buildFilterModel()`
  - Added field naming disambiguation comment: `filterConfig` (Stage 4, read by this file) vs `frontendFilters` (legacy Studio UI booleans, NOT read here)
- `src/lib/queries.js` — `CATEGORY_FRAGMENT` extended with `"parent": parent->{ _id, name, "slug": slug.current }` to support optional groupByParent hierarchy in FilterModel
- `scripts/validate-filters.js` — hardened for v0.11.0 taxonomy:
  - Added `VITE_SANITY_TOKEN` for reading `wp.*` dot-namespace docs
  - WP-era key guard: `detectWpKeysInString()` checks GROQ query strings at startup; `detectWpKeys()` recursively checks FilterModel output per archive; **hard fail (exit 1)** if any `wp_category`, `wp_tag`, `gem_status`, or `gem_related_project` key detected
  - Updated inline `CATEGORY_FRAGMENT` to include `parent->` (parity with queries.js)
  - Updated inline `facetsRawQuery` to project `status` and `tools` (parity with queries.js)
  - Updated inline `extractFacetItems()`, `normalizeTaxonomyItem()`, `buildFilterModel()` to match new filterModel.js (tools/status enum facets, parent on categories, empty facet omission, `type` field)
  - Added tools/status coverage warnings (⚠️) when a facet is configured but returns 0 options
  - Added ℹ️ report of facets configured but empty (omitted from model) per archive
  - Updated facet display to show `[ref]` / `[enum]` type labels and parent annotation

#### apps/studio

##### Changed
- `schemas/documents/archivePage.ts`:
  - Added canonical field naming disambiguation comment (filterConfig vs frontendFilters vs enableFrontendFilters)
  - Added `tools` (`Tool / Platform`) and `status` (`Status`) to `filterConfig.facets[].facet` options enum — editors can now configure these as facets for any archive
  - Updated `preview.prepare` facetLabels map to include `tools` and `status`

### Validator state at release

```
pnpm validate:urls
──────────────────
✅  /knowledge-graph  →  [node]  "Knowledge Graph"
✅  /case-studies  →  [caseStudy]  "Case Studies"
✅  /articles  →  [article]  "Articles"
✅  No docs with missing slugs
✅  No duplicate canonical URLs detected
✅  No page slugs collide with reserved namespaces
✅  All checks passed — URL authority is clean.

pnpm validate:taxonomy
───────────────────────
✅  All tools[] values are in the canonical enum
✅  All tags[] refs point to existing tag documents
⚠️  1 WARNING: Beauty Retail case study has 3 categories (editorial fix)
    (exits 0 — warning only, not a schema error)

pnpm validate:filters
──────────────────────
✅  No WP-era keys in GROQ query strings
✅  FilterModel produced for /knowledge-graph  (4 facets: author, project, category, tag)
✅  FilterModel produced for /articles         (4 facets: author, project, category, tag)
✅  FilterModel produced for /case-studies     (4 facets: author, project, category, tag)
    (No filterConfig on archivePage docs yet — default 4-facet fallback active.
     tools/status facets will appear once configured in Studio filterConfig.facets[].)
✅  All filter models produced successfully.
```

---

## [0.10.0] — 2026-02-21
Taxonomy detail pages, redirect infrastructure, WP→Sanity migration pipeline, and frontend content fixes. Branches: `epic/taxonomy-detail`, `epic/redirect-infrastructure`, `epic/wp-migration` → `main`

### apps/web

#### Added
- `TaxonomyDetailPage` (`src/pages/TaxonomyDetailPage.jsx`, `TaxonomyDetailPage.module.css`) — single component handles all four taxonomy types (`tag`, `category`, `project`, `person`); taxonomy type derived from URL path segment; renders taxonomy header (name, description, optional `colorHex` accent bar) + paginated content listing of associated articles, case studies, and nodes; 404 for unknown slugs; empty state for valid taxonomy with no content
- `scripts/build-redirects.js` — build-time script that queries Sanity for all published `redirect` documents and writes `apps/web/public/_redirects` (Netlify/Cloudflare format); run as part of the pre-build step
- `apps/web/public/_redirects` — generated redirect file committed for CI reproducibility; contains WP legacy URL rules derived from migration parity report
- `VITE_SANITY_TOKEN` wired into `src/lib/sanity.js` — read-only viewer token required to query documents with `wp.*` dot-namespace IDs (system namespace, invisible to unauthenticated queries even on a public dataset)

#### Changed
- `TaxonomyPlaceholderPage.jsx` — replaced entire content with re-export shell: `export { default } from './TaxonomyDetailPage'`; no `App.jsx` route changes needed
- `TaxonomyChips.jsx` + `TaxonomyChips.module.css` — chips now link to canonical taxonomy URLs via `getCanonicalPath()`; previously chips were non-interactive display-only elements
- `App.jsx` — added legacy WP redirect: `/articles/%f0%9f%92%8e-luxury-dot-com-%f0%9f%92%8e` → `/articles/luxury-dot-com` (WP post 814 had a percent-encoded emoji slug)
- `CaseStudyPage.jsx` — added `featuredImage` rendering and `sections` rendering via `<PageSections>`; previously case study detail pages showed title/metadata only with no body content
- `ArticlePage.jsx` — minor cleanup pass

#### Fixed
- Case study detail pages (`/case-studies/:slug`) were blank below the metadata block — `featuredImage` and `sections` were never rendered; fixed by wiring both into `CaseStudyPage`

### apps/studio

#### Added
- `redirect` document schema (`schemas/documents/redirect.ts`) — fields: `from` (source path), `to` (destination URL or path), `statusCode` (301/302), `note` (editorial context); registered in `schemas/index.ts`
- `legacySource` object schema (`schemas/objects/legacySource.ts`) — migration metadata object embedded in `article`, `caseStudy`, `node`, `page`; fields: `platform` (`wordpress`), `wpId`, `wpType`, `wpSlug`, `importedAt`; populated by import script, read-only in Studio
- `slug` field added to `project` schema — projects now have a `slug.current` field alongside `projectId`; allows `getCanonicalPath({ docType: 'project', slug })` to work without special-casing

#### Changed
- `article`, `caseStudy`, `node`, `page` schemas — each gained a `legacySource` field (Migration group, read-only in Studio) to carry WP provenance data
- `project` schema — `slug` field added; `projectId` retained as legacy identifier
- `schemas/index.ts` — registered `redirect` and `legacySource`
- `sanity.config.ts` — desk structure updated: Knowledge Graph moved into Content section

### scripts/migrate (new workspace)

#### Added
New pipeline at `scripts/migrate/` — complete WordPress → Sanity migration system. Seven scripts, run in order:

| Script | Role |
|---|---|
| `export.js` | WP REST API → raw JSON export for all CPTs, pages, media, users, categories, tags |
| `transform.js` | Raw WP JSON → Sanity document shape; 7 type transformers (`transformArticle`, `transformPage`, `transformNode`, `transformCaseStudy`, `transformCategory`, `transformTag`, `transformPerson`); includes `sanitiseSlug()` (decode percent-encoding, strip non-ASCII, collapse dashes) |
| `import.js` | Batch-upsert transformed documents into Sanity via `createOrReplace()` transactions |
| `images.js` | Download WP media, upload to Sanity CDN, patch image refs in published docs |
| `redirects.js` | Generate `redirect` Sanity documents from WP permalink → Sanity slug mapping |
| `parity.js` | Post-import parity check: queries Sanity for each expected doc, reports missing/slug-mismatched items; writes `artifacts/parity_report.md` |
| `lib.js` | Shared utilities: WP REST client, Sanity mutation helpers, slug normalization, CPT field mappers |

`transform.js` includes `sanitiseSlug()` wired into all 7 transformers — decodes percent-encoded WP slugs (e.g. `%f0%9f%92%8e`) and strips non-ASCII characters to produce clean URL slugs.

#### Added (artifacts)
- `artifacts/migration_report.json` — machine-readable import summary (counts per type, error list)
- `artifacts/parity_report.md` — human-readable parity check output from post-import `parity.js` run
- `artifacts/image_manifest.json` — map of WP media ID → Sanity asset ID for all uploaded images
- `artifacts/image_failures.csv` — list of images that failed to upload with error reasons
- `artifacts/.gitkeep` — ensures `artifacts/` directory is committed

### docs

#### Added
- `docs/migration/wp-freeze-cutover.md` — WP freeze and DNS cutover runbook: pre-cutover checklist, content freeze procedure, DNS swap steps, rollback plan, post-cutover verification
- `docs/release-notes/RELEASE_NOTES_v0.9.0.md` — archived release notes for v0.9.0
- `docs/release-notes/README.md` — index of all archived release note files

### Sanity production data

- 327 documents imported from WordPress: articles (posts + custom nodes), case studies, pages, taxonomy (categories, tags, people, projects)
- All imported documents use `wp.*` dot-namespace IDs (e.g. `wp.article.1804`) — requires authenticated client to query; resolved by `VITE_SANITY_TOKEN` read-only viewer token in `apps/web`
- Article `wp.article.814` slug patched: `%f0%9f%92%8e-luxury-dot-com-%f0%9f%92%8e` → `luxury-dot-com`
- `archivePage` documents remain: `articles`, `case-studies`, `knowledge-graph`

### Validator state at release

```
pnpm validate:urls
──────────────────
✅  /knowledge-graph  →  [node]  "Knowledge Graph"
✅  /case-studies  →  [caseStudy]  "Case Studies"
✅  /articles  →  [article]  "Articles"
✅  No docs with missing slugs
✅  No duplicate canonical URLs detected
✅  All checks passed — URL authority is clean.

pnpm validate:filters
──────────────────────
✅  FilterModel produced for /knowledge-graph  (4 facets)
✅  FilterModel produced for /articles         (1 facet)
✅  FilterModel produced for /case-studies     (4 facets)
✅  All filter models produced successfully
```

---

## [0.9.0] — 2026-02-21
Repository stabilization and URL-driven archive filtering. Branch: `epic/repository-stabilization` → `main`

### apps/web

#### Added
- `FilterBar` component (`src/components/FilterBar.jsx`, `FilterBar.module.css`) — renders taxonomy facet groups as checkbox lists with option counts, color swatches for project/category facets, and a "Clear all" button; fully controlled via props, no internal data fetching
- `Pagination` component (`src/components/Pagination.jsx`, `Pagination.module.css`) — page navigation with prev/next buttons, page number buttons, ellipsis for large page counts; semantic `<button>` elements throughout; `aria-current="page"` on current page
- `useFilterState` hook (`src/lib/useFilterState.js`) — reads and writes filter selection and current page exclusively via URL query params (`useSearchParams`); exposes `activeFilters`, `currentPage`, `hasActiveFilters`, `setFilter`, `clearFacet`, `clearAll`, `setPage`; filter changes reset page to 1 automatically
- `applyFilters` function (`src/lib/applyFilters.js`) — pure client-side filter function; AND logic across facets, OR logic within a facet; returns all items when no filters are active; unknown/invalid slugs silently ignored
- `paginateItems` function (`src/lib/applyFilters.js`) — pure slice function; returns `pageItems`, `totalPages`, `totalItems` for a given page and page size (12)

#### Changed
- `ArchivePage`: wired FilterModel → `FilterBar` → `applyFilters` → `paginateItems` → `Pagination`; passes `archiveDoc` to `ArchiveListing` for filter config; fetches `facetsRawQuery` in addition to content listing query to build FilterModel
- `ArchivePage`: removed `[0...50]` GROQ slice cap from all three content type queries (`article`, `node`, `caseStudy`) — full item set now fetched for client-side filtering accuracy
- `pages.module.css`: added two-column archive layout (`.archiveLayout`: 220px sidebar + `1fr` content column, collapses to single column at ≤640px), `.archiveContent`, `.archiveResultCount`, `.clearFiltersLink`
- `eslint.config.js`: scoped browser globals to `src/**` only; added separate config block for `scripts/**` with Node.js globals; disabled `react-hooks/set-state-in-effect` rule (pre-existing intentional pattern in `useSanityDoc`)

#### Fixed
- ESLint reported `'process' is not defined` errors on `scripts/validate-urls.js` and `scripts/validate-filters.js` — root cause: ESLint config applied `globals.browser` to all `.js` files including Node scripts; fixed by scoping browser globals to `src/**` and adding a `scripts/**` config block with `globals.node`
- ESLint reported `react-hooks/set-state-in-effect` errors on `useSanityDoc.js` — `setLoading(true)` at the top of `useEffect` before async fetch is intentional; suppressed with rule disable and explanatory comment

### apps/studio

#### Changed
- `README.md`: replaced Sanity scaffold default content with current-state documentation covering dev URL, schema file locations, and Sanity project coordinates

#### Removed
- `schemas/INTEGRATION_GUIDE.md` — superseded by `docs/schemas/schema-reference.md` and `docs/queries/groq-reference.md`
- `schemas/QUICK_REFERENCE.md` — superseded by canonical docs
- `schemas/README.md` — superseded by canonical docs
- `schemas/SCHEMAS_COMPLETE.md` — superseded by canonical docs
- `schemas/legacy/SCHEMAS_COMPLETE.md` — superseded by canonical docs
- `schemas/sugartown_architecture_blueprint.md` — superseded by `docs/architecture/sanity-data-flow.md`
- `schemas/sugartown_sanity_mvp_prd.md` — superseded by canonical docs

### Other

#### Added
- `.github/workflows/ci.yml` — GitHub Actions pipeline runs on push and PR to `main`; sequential steps: install (`pnpm install --frozen-lockfile`) → lint → typecheck → validate:urls → validate:filters → build; any step failure halts pipeline; Sanity env vars injected from repository secrets
- `RELEASE_CHECKLIST.md` — 9-section pre-merge checklist covering branch hygiene, version bump, CHANGELOG, validation scripts, lint, build, smoke test, CI status, and post-merge deployment verification
- `docs/architecture/monorepo-overview.md` — workspace structure, tooling versions, enforced boundaries, Turbo pipeline, key commands
- `docs/architecture/sanity-data-flow.md` — system diagram, data flow steps, Sanity project coordinates, key source files, architectural constraints
- `docs/schemas/schema-reference.md` — canonical inventory of all schema types, taxonomy fields, registry location
- `docs/routing/url-namespace.md` — full canonical route map, legacy redirects, `TYPE_NAMESPACES`, deferred routes, archive-as-Sanity-doc pattern
- `docs/queries/groq-reference.md` — taxonomy fragments, all major query patterns, query conventions
- `docs/operations/ci.md` — pipeline order, fail conditions, script definitions, environment variables, Turbo pipeline explanation
- `validate:urls` and `validate:filters` scripts added to root `package.json` as `pnpm --filter web` wrappers

#### Changed
- Root `README.md`: replaced scaffold default with current-state index (workspaces table, key commands, architectural boundaries, docs directory index, Sanity project coordinates)
- `apps/web/README.md`: replaced Vite scaffold default with current-state documentation covering dev URL, key commands, key file locations, and links to `/docs`
- Root `package.json`: version `1.0.0` → `0.9.0`; added `validate:urls` and `validate:filters` scripts
- `apps/web/package.json`: version `0.0.0` → `0.9.0`

#### Removed
- `QUICK_START.md` — superseded by workspace READMEs and `docs/`
- `IMPLEMENTATION_SUMMARY.md` — superseded by `docs/`
- `apps/web/SCHEMAS_COMPLETE.md` — superseded by `docs/schemas/schema-reference.md`
- `apps/web/schemas/INTEGRATION_GUIDE.md` — superseded by canonical docs
- `apps/web/schemas/QUICK_REFERENCE.md` — superseded by canonical docs
- `apps/web/schemas/README.md` — superseded by canonical docs

---

## [0.8.0] — 2026-02-19

Stages 0–7: CMS parity, routing, taxonomy, and unified classification surface.
Branch: `integration/parity-check` → `main`

### apps/studio

#### Added
- `seoMetadata` object schema; embedded in `page`, `article`, `caseStudy`, `node`
- `colorHex` string field on `category` and `project` schemas
- `archivePage` document schema: `slug`, `contentTypes[]`, `title`, `description`, `hero`, `filterConfig`, `listStyle`, `sortBy`, `showPagination`, `enableFrontendFilters`, `featuredItems[]`, `seo`
- `person` document schema: `name`, `shortName`, `slug`, `titles[]`, `bio`, `image`, `links[]`; hidden legacy fields `role`, `email`, `website`
- `article` document schema (replaces `post`); registered in `schemas/index.ts`
- `authors[]`, `categories[]`, `tags[]`, `projects[]` reference fields on `article`, `caseStudy`, `node`, `page`

#### Changed
- `sanity.config.ts` desk structure: `'post'`/`'Blog Posts'` → `'article'`/`'Articles'`
- `archivePage` schema: `contentTypes` option and preview label updated `post`→`article`
- `person` preview: replaced computed `prepare()` with plain `select`; changed `image` → `image.asset` in select projection
- All doc type slug fields: removed async GROQ uniqueness validators
- All `authors[]` reference fields: removed `options: { filter: '!(_id in path("drafts.**"))' }`
- Upgraded `sanity` and `@sanity/vision` 5.9.0 → 5.10.0

#### Removed
- `@sanity/color-input` dependency; replaced with plain `colorHex` string field
- `post` removed from desk structure and schema registry (file kept as dead reference)

### apps/web

#### Added
- `src/lib/routes.js` — canonical URL registry: `TYPE_NAMESPACES`, `getCanonicalPath()`, `validateNavItem()`, archive/taxonomy path constants
- `src/lib/sanity.js` — Sanity client configured from Vite env vars
- `src/lib/useSanityDoc.js` — `useSanityDoc()` and `useSanityList()` React hooks
- `src/lib/seo.js` — `SEO_FRAGMENT`, `SITE_SEO_FRAGMENT`, `resolveSeo()` merge helper
- `src/lib/SiteSettingsContext.jsx` — React context for site-wide settings
- `src/lib/person.js` — `getPrimaryAuthor()`, `getAuthorDisplayName()`, `getAuthorByline()`, `getAuthorImageUrl()`, `getLinkByKind()`
- `src/lib/filterModel.js` — `buildFilterModel()`, `fetchFilterModel()`, `extractFacetItems()`, `normalizeTaxonomyItem()`
- `src/lib/queries.js` — centralized GROQ library: `PERSON_FRAGMENT`, `CATEGORY_FRAGMENT`, `TAG_FRAGMENT`, `PROJECT_FRAGMENT`, `TAXONOMY_FRAGMENT`; all content-type queries; taxonomy browse queries; `facetsRawQuery`; `archivePageWithFilterConfigQuery`
- `src/components/SeoHead.jsx` — renders `<title>`, `<meta description>`, OG tags
- `src/components/TaxonomyChips.jsx` + `TaxonomyChips.module.css` — generic chip renderer for projects → categories → tags; `--chip-color` CSS custom property for `colorHex` fields
- Page components: `HomePage`, `RootPage`, `ArticlePage`, `CaseStudyPage`, `NodePage`, `ArchivePage`, `ArticlesArchivePage`, `CaseStudiesArchivePage`, `KnowledgeGraphArchivePage`, `TaxonomyPlaceholderPage`, `NotFoundPage`
- `scripts/validate-urls.js` (`pnpm validate:urls`) — duplicate URL detection, missing slug report, nav item validation
- `scripts/validate-filters.js` (`pnpm validate:filters`) — derives and reports FilterModel for each archive

#### Changed
- `App.jsx`: full `<Routes>` tree with all page components; legacy redirects `/blog`, `/blog/:slug`, `/posts`, `/post/:slug` → `/articles`
- `Header.jsx`, `Footer.jsx`: migrated from hardcoded markup to `siteSettings`-driven rendering
- `queries.js`: `allPostsQuery` → `allArticlesQuery`; `postBySlugQuery` → `articleBySlugQuery`; `_type == "post"` → `_type == "article"` throughout; added `TAXONOMY_FRAGMENT`
- `routes.js`: `TYPE_NAMESPACES` `post: 'articles'` → `article: 'articles'`; `getArchivePath` updated
- `ArchivePage.jsx`: fixed `post`→`article` in `ARCHIVE_QUERIES` and `CONTENT_TYPE_TO_DOC_TYPE`; upgraded all three content-type queries with taxonomy projection; `TaxonomyChips` wired into `ItemCard`
- `ArticlePage.jsx`: replaced inline category text span + separate tag list with `<TaxonomyChips>`
- `CaseStudyPage.jsx`: replaced inline category list with `<TaxonomyChips>`; tags now rendered
- `NodePage.jsx`: replaced inline category list with `<TaxonomyChips>`; tags now rendered
- `validate-urls.js`: `TYPE_NAMESPACES` updated; GROQ query keys and coverage label updated `post`→`article`
- `vite.config.js`: `historyApiFallback: true` for SPA deep linking

### Sanity production data

- `archivePage` "articles" document: `contentTypes` updated `["post"]` → `["article"]`
- Old `post` document (ID: `6de2bd5f`) deleted; replaced with `article` document (ID: `article-placeholder`)

### Canonical route namespace (final)

```
/                              → HomePage
/:slug                         → RootPage (page type)
/articles                      → ArchivePage (contentType: article)
/articles/:slug                → ArticlePage
/blog, /blog/:slug             → redirect → /articles
/posts, /post/:slug            → redirect → /articles
/case-studies                  → ArchivePage (contentType: caseStudy)
/case-studies/:slug            → CaseStudyPage
/knowledge-graph               → ArchivePage (contentType: node)
/nodes                         → redirect → /knowledge-graph
/nodes/:slug                   → NodePage
/tags|categories|projects|people(/:slug) → TaxonomyPlaceholderPage
*                              → NotFoundPage (404)
```

### Taxonomy surface (all top-level content types)

```
authors[]    → person refs
projects[]   → project refs (colorHex chip accent)
categories[] → category refs (colorHex chip accent)
tags[]       → tag refs (neutral chip)
```

---

## [0.0.0] — 2026-01-31 — Monorepo baseline

Initial monorepo scaffold: `sugartown-frontend` and `sugartown-sanity` imported as git
subtrees into a pnpm workspaces + Turborepo root. History from both repos preserved intact.
Tag: `baseline-2026-02-01` (named `v1.0.0-baseline` until 2026-12-28, #359)

Repos merged:
- `sugartown-frontend` (Jan 19–31) → `apps/web`
- `sugartown-sanity` (Jan 18–31) → `apps/studio`

> See `[Pre-monorepo / v1]` below for the full history of what was imported.

---

<!-- ============================================================ -->
<!-- PRE-MONOREPO HISTORY                                         -->
<!-- Reconstructed from preserved git repos. Not SemVer releases. -->
<!-- Live site = WordPress throughout both eras below.            -->
<!-- ============================================================ -->

## [Pre-monorepo / v1] — 2026-01-18 to 2026-01-31 — Dual-Repo React + Sanity MVP

**Repos:** `sugartown-frontend` · `sugartown-sanity`
**Stack:** React 19 + Vite 7 · Sanity Studio v3 · separate git repos
**Status:** Dev only — never deployed to production. WP live site unchanged.

This era established the React + Sanity stack and the foundational content model.
Both repos were created Jan 18–19, developed in parallel through Jan 31, then
merged into the monorepo via git subtree on the same day.

### sugartown-frontend

#### Added
- Initial React + Vite app with Sanity client integration (`ae05d2c` 2026-01-19)
- Design System setup: media split, `SanityMedia` component (`f20eb6b` 2026-01-19)
- Design tokens extracted from legacy CSS; components migrated to token architecture (`8e62c3c`, `a5213dc` 2026-01-24)
- Duotone image effect utility (`6649f74` 2026-01-24)
- Complete Sanity CMS schema architecture — Phase 1: `node`, `post`, `page`, `caseStudy`, taxonomy (`db6d192` 2026-01-24)
- `NodesExample` component to display Knowledge Graph Nodes (`1f46649` 2026-01-25)
- `siteSettings` integration: preheader and CTA button wired to frontend (`9f7af5c` 2026-01-25)
- Homepage migrated to new Sanity schema (`2c48b58` 2026-01-25)
- New Sanity content model for pages and site settings (`3447b7f` 2026-01-31)

#### Changed
- DS color: seafoam → green (`627eae3` 2026-01-19)
- Hero: load button array (`04f5088` 2026-01-19)
- Various layout and background fixes (2026-01-20)
- `siteSettings` homepage schema with deprecations merged from branch `reverent-herschel` (`5d39793` 2026-01-25)

### sugartown-sanity

#### Added
- Sanity Studio bootstrapped (`1c62923` 2026-01-18)
- Initial Studio with atomic design schemas (`7f3f07a` 2026-01-19)
- `preheader` and `ctaButtonDoc` schemas; `siteSettings` updated (`6542514` 2026-01-25)
- `homepage` schema; legacy schemas deprecated (`b429e00` 2026-01-25)
- `heroSection` updated to use `ctaButtonDoc` references (`f897d9f` 2026-01-25)
- Legacy schemas deprecated; `editorialCard` object introduced (`3ff91b0` 2026-01-31)
- Legacy MVP docs added; V1 CMS strategy PRD published (`0cfae4e`, `13454c1` 2026-01-31)
- Architecture and schema reference docs consolidated via PRs #1–4 (`2026-01-31`)
- `siteSettings` schema updated (`f3bba7a` 2026-01-31)

#### Schema registry at merge (from `schemas/index.ts`):
- **Objects (new):** `link`, `richImage`, `ctaButton`, `editorialCard`
- **Objects (legacy):** `logo`, `media`, `navigationItem`, `socialLink`
- **Sections:** `heroSection`, `textSection`, `imageGallery`, `ctaSection`
- **Documents — taxonomy:** `category`, `tag`, `project`
- **Documents — content:** `node`, `post`, `page`, `caseStudy`
- **Documents — infrastructure:** `navigation`, `siteSettings`, `preheader`, `ctaButtonDoc`, `homepage`
- **Documents — deprecated:** `header`, `footer`, `hero`, `contentBlock`

#### GROQ queries at merge (from `sugartown-frontend/src/lib/queries.js`):
- `siteSettingsQuery`, `homepageQuery`, `allNodesQuery`, `nodeBySlugQuery`
- `allPostsQuery`, `postBySlugQuery`, `pageBySlugQuery`, `allCaseStudiesQuery`
- `allCategoriesQuery`, `allTagsQuery`, `allProjectsQuery`
- Legacy deprecated: `headerQuery`, `footerQuery`, `heroesQuery`, `contentBlocksQuery`

---

## [Pre-monorepo / v0] — 2025-11-27 to 2026-01-17 — WordPress + Python Pipeline

**Repos:** `repos/sugartown-pink` (WP Block Theme) · `repos/sugartown-cms` (Python pipeline)
**Stack:** WordPress Block Theme (PHP) · Python content pipeline (`publish_gem.py`) · no frontend framework
**Status:** Production — live site throughout this era and all subsequent eras.

The original platform. A custom WordPress Block Theme delivering the public site,
with a Python-based content pipeline (`publish_gem.py`) for publishing gems to WP via API.
Six named releases shipped to production during this era.

### repos/sugartown-pink (WordPress Block Theme)

#### Release history (all production)

**2026-01-11 — Design System Alignment + Token Updates**
- Upgraded Sugartown Pink to `#FF247D`; semantic tokens for single posts/pages
- Fixed chip sizing, code block background CSS variable, content width constraints
- Standardized footer pattern across archive and single templates
- Accessibility and layout fixes for footer heading hierarchy

**2026-01-03 — Responsive Tables Stabilization**
- Fixed mobile table card layout: overflow, box-sizing, width constraints
- Canonical design tokens confirmed loading correctly post-cache invalidation
- Added `st-table`, `st-table--wide`; deprecated `st-table--review`
- Added `st-filter`; deprecated `kg-filter`

**2026-01-01 — Design System Alignment & Accessibility Audit**
- Canonicalized `st-chip` as single interactive primitive across archive filters, hero nav, and metadata tags
- Removed competing chip variant classes; normalized card border colors and grid spacing
- Refactored CSS architecture: element styles moved to global base rules
- Accessibility audit: 16 documented issues with priority levels
- Created `CSS_FILE_ORGANIZATION_RULES.md`; standardized `ds-` → `st-` namespace

**2025-12-29 — AI Governance + Design System Foundations**
- Three-tier design token system: brand colors, spacing, typography
- `st-*` namespace standardized across tokens and docs
- AI Ethics & Operations policy published; design system ruleset and prompt templates published

**2025-12-27 — Taxonomy v4 + Interactive Filter System**
- `st-chip` interactive primitives for archive filters; floating multi-column dropdowns
- Taxonomy v4 complete: WordPress categories as single source of truth; `gem_category` meta eliminated
- Publisher v4.1: dynamic category ID lookup; auto-creates missing categories
- Archive result counter reflects actual filtered results; pagination accuracy fixed

**2025-12-24 — Knowledge Graph Landing + Template Integration**
- `/knowledge-graph/` established as intentional section landing with narrative context
- WP Block Theme template parts (`do_blocks()`) integrated in PHP templates
- Content model rule established: narrative content as Gems; archive templates render structure only

**2025-12-21 — Canonical st-card Adoption**
- `st-card` replaces archive-specific gem cards; dark variant (`st-card--dark`) for system/infra gems

**2025-12-19 — st-card Migration**
- `pink-card` → `st-card`; canonical gradient recipe, unified tag/term styling

**2025-12-17 — Design System v3.3**
- Grid layout decoupled; overlap fixes; automation hook

**2025-12-03–07 — Initial commits**
- `Initial commit: Sugartown Pink Theme` (`7671c1c` 2025-12-03)
- Stink Pink color iteration; post type updates (`5b4042c` 2025-12-07)

### repos/sugartown-cms (Python pipeline)

#### Added
- Initial commit: pipeline scripts, README (`e8c40b7` 2025-11-27)
- Resume ingestion workflow (`b883867` 2025-11-30)
- Publishing Architecture Gem; upsert logic; Resume workflow gems (`2544791`, `274aed1` 2025-11-27–12-03)
- `publish_gem.py` v3.7: draft-aware, fuzzy match, taxonomy-aware (`4012fd0` 2025-12-05)
- Finalized README with v3.7 architecture (`69c6edd` 2025-12-05)
- Synced with WP theme release history through Jan 2026
