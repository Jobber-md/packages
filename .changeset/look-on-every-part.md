---
'@jobber-space/components': patch
---

An app adds a variant to a component without a release of the kit. Every component takes `variant`, `tone`, `size` and `layout` on its root or its popup, with the values the app names for the slot, and an axis of the app's own (`alert: { density: ['compact'] }`) is a prop too, `<Alert density="compact">`, typed by the same list, once `next.config.ts` says where the list is: `withVariants(config, './src/variants.ts')`, from the new `@jobber-space/components/next` (README, "The look"). `checkVariants` holds such an axis to the CSS too, and refuses a name that is a state's (`open`, `side`) or a prop's (`title`, `width`). The new type `Look<'button'>`, from `/variants`, is a slot's whole look.

**Breaking:** `plain` is gone from the lists: each value in them has a rule in the CSS. Leave out the name of the look a part has without a value, or write its rule (`[data-variant='plain']`).

**Breaking:** the types of a single axis (`ButtonSize`, `ButtonVariant`, `ControlSize`, `CalendarSize`, `DatePickerSize` and the like) are gone: write `ButtonProps['size']` or `Look<'button'>['size']` (README, "The types of a look"). A `data-variant`, `data-tone`, `data-size` or `data-layout` written on a part by hand, or the `data-*` of an axis of the app's own, now gives way to its prop.
