---
'@jobber-space/components': patch
---

ui-sdk `0.1.0-beta.25`. What an app may notice: a `SegmentedControl` inside a `Toolbar` joins the toolbar's single tab stop, where arrow keys only move focus and Space or Enter checks the item; a part rendered as a link through `render` no longer carries `type="button"`; a control with an `aria-label` of its own inside a `Field` is named by it instead of by the field's label; a dialog or drawer opened with `open` from inside another stacks above it like one opened from a trigger.
