---
'@jobber-space/email-components': patch
---

No React: the parts are plain functions that return HTML (`button({ href }, 'Open')` in place of `<Button>`), `layout` gives the whole letter as a string, `Text tone="muted"` is `mutedText`, and `/render` is gone. Text is escaped and addresses are checked by `element`, which a project can use for parts of its own.
