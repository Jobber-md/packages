---
'@jobber-space/components': patch
---

`Input`, `Textarea`, `InputGroupInput` and `Meter` are plain elements with no ui-sdk part behind them: less code in the page and a faster mount. Their props, slots, `data-*` and events stay as they were.

What differs in the fields:

- Text written straight to the element (`ref.current.value = '…'`) no longer updates `data-filled`: use `value`, or the `controller`.
- A `controller` whose field has left the page answers `false` to `setValue` and `clear`, not `true`.
- `createInputController` is the kit's own: one made by ui-sdk no longer drives these fields.
- ui-sdk's `debug`, `details.source` and its agent tools no longer cover these fields and `Meter`.

`DateRangePickerApply` and `DateRangePickerCancel` stand on the kit's own button, as the other parts do.
