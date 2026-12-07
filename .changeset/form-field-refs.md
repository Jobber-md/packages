---
'@jobber-space/form': patch
---

A group of fields that stands under different paths in different forms takes `FieldRefs<Values>`, a ref per key: `subFields(form.field('window'), ['days', 'from', 'to'])` over a path that holds more than the group edits, or a map of refs written out from anywhere in the form. Each ref keeps its value's type exactly. `subField` and a group of one path's ref work as before.
