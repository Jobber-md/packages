---
'@jobber-space/components': patch
---

More of the kit's own primitives say what an agent may do through ui-sdk's bridge: `Tour` (`next`, `back`, `dismiss`, as its buttons), `CopyButton` (`copy`) and the sidebar's menu (`expand` and `collapse` a section with sub-items, named by its label or `value`; a name that isn't one is refused with the sections that are). The menu no longer offers its internal `toggle`, which the bridge had picked by its name.
