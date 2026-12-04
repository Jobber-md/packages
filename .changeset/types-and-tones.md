---
'@jobber-space/components': patch
---

One tone scale and the types an app needs:

- Tones: `neutral`, `primary`, `success`, `warning`, `danger`, `info` wherever a component colours by meaning. Alert gains `primary`; IconTile and ProgressRing `info`; CodeBlock all six; Meter and Progress a `tone` for their fill (primary by default). The theme gains `border-info`.
- Every index exports what its component's files declare: the `*Props` of each part (`SelectProps`, `ComboboxItemProps`, `DateInputProps`, `MeterProps`…), its types (`CheckedState`, `HourCycle`, `TourAnchor`…), `formatDate` and `formatDateTime`, and ui-sdk's controllers that were missing (`createAccordionController`, `createCalendarController`, `createCheckboxGroupController`, `createInputController` on Input and Textarea, `createRadioGroupController`, `createTabsController`, `createToggleController`, `createToggleGroupController`, `createToolbarController`, `createFileInputController` on FileDropzone), each with its `*Controller` type. A test holds it.
- Every wrapper of a ui-sdk part takes an explicit `undefined` (`Loose`), Badge too; Dialog's root no longer handles `controller` by hand.
- Recipes with parts are called once per module, their variants given to the part (Alert, Avatar, Calendar, Card, Empty, Field, NavigationMenu, Radio, Table, TextSkeleton, the date pickers).
