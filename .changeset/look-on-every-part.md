---
'@jobber-space/components': patch
---

An app adds a variant to a component without a release of the kit. Every component takes `variant`, `tone`, `size` and `layout` on its root or its popup, with the values the app names for the slot, and an axis of the app's own (`alert: { density: ['compact'] }`) is written as `data-density="compact"`, typed by the same list. `checkVariants` holds such an axis to the CSS too, and refuses a name that is a state's (`open`, `side`). The new type `Look<'button'>`, from `/variants`, is a slot's whole look.

**Breaking:** the types of a single axis (`ButtonSize`, `ButtonVariant`, `ControlSize`, `CalendarSize`, `DatePickerSize` and the like) are gone: write `ButtonProps['size']` or `Look<'button'>['size']` (README, "The types of a look"). A `data-variant`, `data-tone`, `data-size` or `data-layout` written on a part by hand now gives way to its prop.
