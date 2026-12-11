---
'@jobber-space/components': patch
---

ScrollArea, ScrollFade, Accordion, Collapsible, Tabs, Message and Tree draw their look from CSS in
`@layer components` (`theme.css` brings it), by `data-*` attributes and ui-sdk's states, and add no classes of their
own: a `className` reaches the element as it is. Tabs' list, tabs and indicator write the root's `data-variant` (and
a tab its `data-size`), so tabs inside another's panel keep their own look. MessageBubble writes `data-tone` and
`data-size`. CollapsibleTrigger keeps the `group` class an app's `group-data-open:` reads. `tabsVariants`,
`messageVariants` and `scrollFadeVariants` list the axes' values.
