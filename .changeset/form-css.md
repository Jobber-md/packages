---
'@jobber-space/form': patch
---

`@jobber-space/form/form.css`, new: the Tailwind classes the fields use. Without it `NumberField` fills its column instead of stopping at 12rem (`max-w-48`). An app adds one line to its stylesheet, after the theme: `@import '@jobber-space/form/form.css';`.
