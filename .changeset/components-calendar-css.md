---
'@jobber-space/components': patch
---

Calendar and CalendarSkeleton draw their look from CSS in `@layer components` (`theme.css` brings it), by `data-size`
on the root and ui-sdk's day states, and add no classes of their own: a `className` reaches the element as it is. The
kit's wrappers in a month take slots of their own (`calendar-months`, `calendar-caption`, `calendar-day-label` …), and
a date picker's calendar keeps the same look under its own root. `calendarVariants` lists the sizes.
