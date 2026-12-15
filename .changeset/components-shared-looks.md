---
'@jobber-space/components': patch
'@jobber-space/editor': patch
'@jobber-space/form': patch
---

The looks the components share (`popup-surface`, `list-row`, `control-text`, `focus-ring`, `tap-target` and the rest of
the README's table) are plain classes in `@layer components` now, no longer Tailwind utilities, and `form.css` and
`editor.css` are plain CSS too (`docs/plain-css-proposal.md`, step 4). The components, the fields and the editor look and
behave as before, and the classes keep their names.

What changes for an app that uses these classes on elements of its own:

- **No variant.** `md:popup-surface` or `focus-visible:focus-ring` builds nothing: write the class without it
  (`focus-ring` shows only on keyboard focus by itself), or a rule of the app's own. Search for `:` before a look's name.
- **No `@apply`.** `@apply focus-ring` is a build error, "Cannot apply unknown utility class": put the class on the
  element.
- **A utility on the same element wins in every state.** `outline-none focus-ring` shows no ring any more, and `list-row
  bg-surface` no highlight: take that utility away. Search for `outline-none` beside `focus-ring`.
- A class sorter (oxfmt, Prettier) takes them for classes it doesn't know and puts them first.

`container`, `sidebar-glide` and the safe-area family (`pt-safe`, `pb-safe-4` …) stay Tailwind utilities, with variants
and `@apply`, and the first two are classes as well, for an app without Tailwind.

Take the three packages together: an older `editor.css` applies `prose-article` and doesn't build with these components.
