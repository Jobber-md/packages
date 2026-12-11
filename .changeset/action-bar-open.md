---
'@jobber-space/components': patch
---

ActionBar takes `open`, `onOpenChange(open, { reason })` and `onOpenChangeComplete`: it rises into place when opened and fades out before it leaves the page. Its × (`ActionBarClear`) and Escape inside the bar ask to close (`clear-press`, `escape-key`), and focus inside a leaving bar goes back where it came from. It is our own primitive now (`actionBar`, action-bar.primitive.ts). Breaking: `ActionBarActions` is gone (the buttons are the bar's own children, with a vertical `Separator` between groups), `ActionBarCount` is `ActionBarLabel` (`data-slot="action-bar-label"`), and a bar without `open` stays closed.
