# Ledger contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Ledger`, never edit them by hand.

Last verified: 2026-12-27

## Meaning

Ledger is the record of one piece of content or one person, shown once at the top of its detail page: who made it, when, for whom, and what it is filed under.

## Use for

- The detail page of an article, node, case study, project or release note.
- The profile page of a person: `titles` and `expertise`.

## Not for

- A list of label and value pairs that is not a content record: use DescriptionList.
- A piece of content in a list or grid: use ContentCard.
- A band of numbers: use StatTile.

## Variants

None. The fields given decide what is drawn. An absent field draws nothing, and a Ledger with no fields, chips or draft badge draws nothing at all.

| Part | Drawn by | Holds |
|---|---|---|
| Fields | DescriptionList, `layout="cells"` | Project, Author, Type, Version, Status, Client, Employer, Contract, Company Size, Industry, Region, Role, Date Range, Reading Time, then Published or Released |
| Person rows | DescriptionList, `layout="rows"`, one per section | Titles, then Skills (the `expertise` categories) |
| Chips | DescriptionList, `layout="rows"`, one per section | Tools and Category; Project, only when no project ID is known; Terms and Tags |
| Draft badge | the `draftBadge` slot | A DraftBadge, over the upper-right corner |

The Tools, Category, Terms and Tags labels link to their archives. A chip links to its own page when it has a slug.

## States

Links have hover. The Ledger itself is not a control.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `contentTypeHref` without `contentType` | unenforced: the link has no text, so nothing is drawn |
| `projectId` with a `projects` entry for another project | unenforced: the first field would show one project's ID with the other's name |
| A second Ledger on one page | unenforced: a page is the record of one piece of content |

No row is a type error. The pages that render Ledger pass untyped Sanity data, which a type rule does not reach, and `pnpm validate:ds-props` checks design-system components only (#473).

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `authors` | `Person[]` | no |  | The first author is shown, linked when the person has a slug. |
| `contentType` | `string` | no |  | Display name of the document type, such as "Case Study". |
| `contentTypeHref` | `string` | no |  | Links the type to its archive. |
| `publishedAt` | `string` | no |  | ISO date. |
| `version` | `string` | no |  | Release version. |
| `status` | `string` | no |  | Schema value, shown as its display label. |
| `client` | `string` | no |  |  |
| `employer` | `string` | no |  |  |
| `contractType` | `string` | no |  | Schema value, shown as its display label. |
| `industry` | `string[]` | no |  |  |
| `companySize` | `string` | no |  | Schema value, shown as its display label. |
| `region` | `string` | no |  |  |
| `role` | `string` | no |  |  |
| `titles` | `string[]` | no |  | A person's job titles, in order. |
| `expertise` | `Named[]` | no |  | The categories a person works in, labelled "Skills". |
| `dateRange` | `DateRange` | no |  | A range with no end date reads "Present". |
| `tools` | `Named[]` | no |  |  |
| `readingTime` | `number` | no |  | Minutes. |
| `projectId` | `string` | no |  | Shown as the first field, in place of the first project's own ID. |
| `categories` | `Named[]` | no |  |  |
| `tags` | `Named[]` | no |  |  |
| `inlineTerms` | `Term[]` | no |  | Glossary terms linked in the body. |
| `projects` | `Project[]` | no |  | The first project is a field when it has an ID. |
| `draftBadge` | `ReactNode` | no |  | Drawn over the upper-right corner. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
11 render sites in 8 files, counted by `pnpm ds:usage Ledger`.
<!-- /generated:calls -->

## Sources

- #397: a person's titles and expertise.
- #477: renamed from MetadataCard and rebuilt on DescriptionList, with no change to how it looks.
- #471 and #472: the card family audit, which kept this apart from Card.
- #136: Terms come only from terms linked in the body.
