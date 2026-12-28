---
'@jobber-space/form': patch
---

A form sees that one `File` was put in place of another: `changed` and `dirty` said nothing had changed, so a dialog of `useFormDialog` closed without asking, and a file chosen while a submit was on its way was lost to `saved`. A `bigint` in the values no longer throws when `changed` or `dirty` is read. Values are now compared one by one, not as JSON: an object or a list by what it holds, a `Date` by its time, and what says nothing of itself (a `File`, a `Blob`, a `Map`) only as itself.
