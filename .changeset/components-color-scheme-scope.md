---
'@jobber-space/components': patch
---

`data-seed-scope` is gone: a scope is any element with `data-color-scheme`, as <html> is. The theme's tokens are
declared on `:root, [data-color-scheme]`, and `data-color-scheme="light"` keeps an element light on a dark page, where
`data-seed-scope="light"` did. `themeToCss` writes its block for `:root,\n[data-color-scheme]`, and a `themeToStyle`
preview takes `data-color-scheme` with the same scheme. The `dark` variant leaves out a light scope inside a dark one,
so `dark:` no longer applies inside a light preview on a dark page.

In an app, search for `data-seed-scope`: `data-seed-scope="light"` becomes `data-color-scheme="light"`, a bare
`data-seed-scope` beside `data-color-scheme` goes, and a CSS selector `[data-seed-scope]` becomes
`[data-color-scheme]` (`:not([data-seed-scope='light'])` becomes `:not([data-color-scheme='light'])`).
