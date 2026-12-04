---
'@jobber-space/components': patch
---

- `SelectSelectAll`: for a `multiple` select, chooses every enabled item or clears them all, marked with a check or, for some, a dash ("Select all" unless given its text). `SelectStatus`: "Loading…" or the error while options load (`useAsyncOptions`), and how many results show for a screen reader (`loadingText`, `errorText`, `resultsText`).
- `ToggleGroup` takes `variant`: `segmented` (the default, as before) or `separate`, a row of toggle buttons any of which can be unpressed, with `multiple` several at once (a toolbar's bold, italic, underline).
- **`FileDropzone`'s `onFiles` is `(files, { rejected })`**: `files` are only those that passed its rules, and `rejected` lists the others with every reason (`file-type`, `file-too-large`, `file-too-small`, `too-many-files`, or one's own). A file of another type no longer arrives in `files`. New rules `maxFiles`, `maxSize`, `minSize` and `validate`, and `announcement`. The zone turns red while a drag it won't take is over it, and when the Field around it is invalid.
