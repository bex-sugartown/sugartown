# Avatar contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Avatar`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Avatar is the round picture that stands for a person, or their initials when there is no picture.

## Use for

- The person a profile page is about: `size="xl"`.
- A person in a list of people: `size="lg"`.

## Not for

- Any other image: use Media.
- A logo: use Media, which does not crop it to a circle.
- An icon for an account menu: use IconButton.

## Variants

| Size | Width | Production use on 2026-12-25 |
|---|---|---|
| `lg` | 40px | Lists of people |
| `xl` (default) | 88px | A person's profile page |

With no `src`, the first and last initials of `name` are drawn; a one-word name gives one letter. `name` is always the accessible name.

## States

None. An Avatar is not a control. A `src` that fails to load leaves a broken picture: the initials are drawn only when `src` is missing.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| An empty `name` | unenforced: the picture has no accessible name and the fallback has no letter |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `src` | `string` | no |  | Image URL — if omitted, initials fallback renders |
| `name` | `string` | yes |  | Name used to derive initials when src is absent |
| `size` | `AvatarSize` | no | `'xl'` | `lg` is 40px, for a list of people; `xl` is 88px, for a profile page. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
15 render sites in 7 files, counted by `pnpm ds:usage Avatar`.
<!-- /generated:calls -->

## Sources


- Callers: `PersonProfilePage.jsx` and `TaxonomyArchivePage.jsx` in `apps/web/src/pages`.
