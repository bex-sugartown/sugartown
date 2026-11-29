# CMS platform comparison: recommendations

**Status:** draft, 2026-11-29. Not published. Issue #177 (ST-177).
**Diagram:** `docs/diagrams/cms-platform-comparison.svg`, FigJam board [ST-177 CMS platform comparison](https://www.figma.com/board/bXispatfQL5t8fQa2LYRiR).
**Claims:** every cell is sourced in `docs/diagrams/redpen-cms-platform-comparison.md`.

## The case in one paragraph

Content-data work transfers across CMS platforms. The diagram compares six implementations: AEM Cloud Service in three forms (traditional, headless, Edge Delivery Services), Contentful, Storyblok and Sanity. Nine of thirteen comparison rows are the same job under a different name: modelling structured content, reusing it by reference, previewing it, publishing it, querying it over an API and caching it at the edge. Four rows genuinely differ: where the model is defined, who can change it and who reviews the change, how far the editor UI bends, and who runs delivery. Someone who has done the nine jobs on one platform has done them on all of them. The four differences are what a new platform has to teach, and they can be learned.

## How to use the diagram in a hiring conversation

1. **Name the job, then the platform's word for it.** "I modelled structured content" travels. "I built Content Fragment Models" does not, to a reader who only knows Sanity. Use the "Same job, different name" table to translate in both directions.
2. **Point at the four differences before the interviewer does.** Saying which of the four rows changes on their platform shows you know the platform, not only the job.
3. **Treat model governance as its own topic.** Most platforms in the diagram now have two ways to change the model: a UI and code. Edge Delivery Services is the exception, with its model in the repo. A UI change usually goes live with no review (Contentful, Storyblok, AEM Content Fragment Models, a Sanity MCP-managed schema). A code change gets whatever review the team sets up. AI tools lower the barrier on both paths, which makes the review question more important, not less. This is the row where content-data experience shows most.
4. **Use the traditional AEM column carefully.** Adobe's own documentation now recommends Edge Delivery Services for new AEM projects. Experience with page-based AEM is real experience, and the comparison shows which parts of it carry over.
5. **Keep personal claims out of this document.** Talking points about specific roles and employers belong in the job-search project under its resume rules. This repository is public.

## What the AEM job postings suggest

**This is an estimate from a small sample, not a measurement. Do not quote it as a figure.**

| Item | Value |
|---|---|
| Date | 2026-10-21 |
| Board and query | Dice, "Adobe Experience Manager", sorted by date posted |
| Read | First 30 results; 11 were AEM roles, each read in full |
| Tally | 6 page-based (1 of them classic AEM 6.x), 1 naming headless, 1 naming Edge Delivery Services, 3 with no architecture signal |
| Headless as an add-on | 4 of the 6 page-based roles also listed Content Fragments, GraphQL or "headless CMS" |

**Limits:**

- One day, one board, US postings only. Dice leans toward staffing firms.
- Postings show what employers hire for, not what their clients run.
- No published split of AEM customers by classic, Cloud page-based and Cloud headless was found in three searches on 2026-10-21.

**What it supports:** page-based AEM work was the most common signal in the postings reviewed, and headless appeared mostly as an extra skill. Say "in the postings I reviewed". Never give a percentage.

**To firm it up:** repeat the read on another day and on a second board, and look for an adoption split in Adobe earnings material or analyst reports.

## Limits of the comparison

- Each column is one example implementation of its platform, not every way to use it.
- The two ANALOGY rows (governed UI baseline, page structure control) are our mapping of the job, not equivalents any vendor states.
- Several features in the cells depend on the vendor's plan: Contentful custom roles, Workflows and Launch; Storyblok custom roles, workflows and releases. The cells say what exists, not what every plan includes.
- Sanity Workflows is in early access as of 2026-11-29.
- Vendor documentation changes. Every source was fetched on 2026-11-29; re-check before quoting a cell after that.

## Next

- PIM and DAM comparisons reuse the layout in `docs/briefs/platform-comparison-template.md`. Each needs its own epic.
- Publishing the diagram or this brief anywhere needs a separate decision and the red-pen gate in `CLAUDE.md`.
