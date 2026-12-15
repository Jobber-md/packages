---
'@jobber-space/components': patch
---

What writing the playground's examples turned up.

- **`@jobber-space/components/date`**: `todayDate()`, `addDays(day, days)` and `formatDate(day, locale)`, on ISO dates and without a component, so a server component may use them. `date-picker` still exports `formatDate`.
- **`Separator` is a `<span>`**, no longer a `<div>`, so it may stand in a `<p>` without breaking hydration. A `ref` typed as `HTMLDivElement` or a CSS rule on the `div` changes.
- **`MenuCheckboxItem` needs no `value`**, and its props are `MenuCheckboxItemProps`.
- **`InputGroupInput type="search"`** beside an `InputGroupButton` no longer shows the browser's clear button next to it.
- **`Contents`** marks the last heading once the page is scrolled to its end, where a short last section never reached the line.
