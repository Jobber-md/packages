---
'@jobber-space/components': patch
---

`Tabs` whose selected tab isn't in the list can be reached by keyboard again. No tab was a stop for the Tab key, and no panel showed, when `defaultValue` named none of the tabs or the selected one was removed.

- **A `defaultValue` that names no tab** selects the first enabled one, as no `defaultValue` does, without `onValueChange`; if its tab comes later, before anyone has chosen, that one is selected. So does a list whose tabs all come later.
- **A selected tab that is removed** hands over to the first enabled one. `onValueChange` hears it with a new reason, `item-removed`, and can `cancel()` it.
- **A `value` of the app's** stays as it is: the first enabled tab takes the Tab key until the app gives another.
