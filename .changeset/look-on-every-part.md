---
'@jobber-space/components': patch
'@jobber-space/editor': patch
---

The axes of a look are the app's alone. An app adds one, or a value of one, to any component with a line in its list and a rule in its CSS, and it is a prop, typed by the list: `badge: { rounded: ['full'] }` gives `<Badge rounded="full">`. A list beside the parts (`tone: ['danger']`, or any other name) is an axis of every part. Every component takes its look on its root or its popup, a skeleton takes its part's whole look, and `checkVariants` holds every axis to the CSS and refuses a name that is a state's (`open`, `side`) or a prop's (`title`, `width`). The new type `Look<'button'>`, from `/variants`, is a slot's whole look.

**Breaking** (README, "Moving to axes of the app's own"):

- `variant`, `tone`, `size` and `layout` are no longer built in. An app says where its list is, in `next.config.ts`: `withVariants(config, './src/variants.ts')`, from the new `@jobber-space/components/next`. Without it no part has a variant, and the parts say so in the console in development.
- `<MenuItem tone="danger">` is `<MenuItem destructive>`; the codemod `variants.mjs` moves it.
- A DiagramSurface's `background` is an axis of `diagram-surface`, written as `data-background` on the surface, and no `data-variant` on `diagram-background`. A DiagramEdge's `tone` is an axis of `diagram-edge`.
- A StatusIndicator takes its `size` from a list of its own, `status-indicator`.
- A Sidebar keeps its `variant` in a phone's drawer.
- `plain` is gone from the lists: each value in them has a rule in the CSS. Leave out the name of the look a part has without a value, or write its rule (`[data-variant='plain']`).
- The types of a single axis (`ButtonSize`, `ButtonVariant`, `ControlSize`, `CalendarSize`, `DatePickerSize` and the like) and `LookAxis` are gone: write `ButtonProps['size']` or `Look<'button'>['size']` (README, "The types of a look"). The attribute of an axis written on a part by hand (`data-size`) now gives way to its prop.
