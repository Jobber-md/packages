---
'@jobber-space/components': patch
---

Default layouts: a part whose children are nearly always the same draws them when given none, and children still replace them.

- `Switch` draws its thumb; `Checkbox` its indicator; `Radio` (`check`) its dot.
- `SelectTrigger` its value and chevron, with `placeholder`.
- `Slider` its track, fill and a thumb per value; a range's thumbs are named by `thumbLabels` ("Minimum", "Maximum" by default).
- `Meter` and `Progress` their track and fill.
- `NumberInput` its box (− input +), with `size`; `PasswordInput` its input and toggle; `OTPInput` a slot per character, in `groups` (`[3, 3]`) with a dash between; `OTPInputSeparator` is a dash by default.
- `ScrollArea` with `orientation` (`vertical`, `horizontal`, `both`) draws its viewport, scrollbars and corner; `label` names the viewport as a region.
- `TabsList` draws its indicator (`indicator={false}` for none): **remove a `<TabsIndicator />` written inside it**, or there are two.
- `AccordionTrigger` stands in a heading of its own (`level`, 3 by default) unless inside an `AccordionHeader`.
- `TreeItemIndicator` is a chevron by default.
- `AutocompleteInput` draws its clear button and chevron with `showClear` and `showTrigger` (`clearLabel`, `triggerLabel`), as `ComboboxInput` does.
