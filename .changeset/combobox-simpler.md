---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

`Combobox` needs less markup for what it usually is, the old markup still working. A `ComboboxInput` alone is a single combobox's whole field: its frame, the chevron (`showTrigger`, on) and the clear button (`showClear`), named by `triggerLabel` and `clearLabel` (English by default); among chips it adds the buttons asked for; in a `ComboboxInputGroup` (an icon over the input, buttons of one's own) it stays bare. A `ComboboxItem` brings its check (`indicator={false}` leaves it out; a `ComboboxItemIndicator` among its children still takes its place). `ComboboxList` takes `children` as `(item, index) => …` over the root's `items`, filtered by what is typed. `ComboboxChip` takes `removeLabel`, which adds its remove button. `ComboboxContent`'s `anchor` takes a ref too. `ComboboxField` uses these.
