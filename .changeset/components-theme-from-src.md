---
'@jobber-space/components': patch
---

`@jobber-space/components/theme.css` is served from `src/styles/theme.css`, as it is written, and its `@source` reads the compiled components in `dist`: the stylesheets are no longer copied into `dist`. The import stays the same for an app.
