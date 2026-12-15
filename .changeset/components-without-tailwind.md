---
'@jobber-space/components': patch
'@jobber-space/editor': patch
'@jobber-space/form': patch
---

The kit works without Tailwind, the last step of `docs/plain-css-proposal.md`:

- **An app on Tailwind** imports `@jobber-space/components/tailwind.css` after `tailwindcss`, in place of `theme.css`.
  Its utilities, `dark:` and `sidebar-collapsed:` are what they were.
- **An app without it** imports `@jobber-space/components/styles.css`, plain CSS the browser reads as it is.
  `tailwindcss` is an optional peer dependency.

`styles.css` no longer brings the theme's utilities. An app on Tailwind that imports it (from a snapshot) builds with no
error and loses `bg-surface`, `rounded-md`, `dark:` and the rest: search the app's CSS for
`@jobber-space/components/styles.css` and make it `tailwind.css`.

Without Tailwind's reset, a shared look on an app's own element (`popup-surface`, `list-row`) keeps its size, and a tap
on a part of the kit no longer flashes grey on a phone.
