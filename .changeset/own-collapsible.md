---
'@jobber-space/components': patch
---

`Collapsible` opens and closes on the code of `Accordion`'s panel, with no ui-sdk part behind it: 2.6 KB instead of 18 (gzip, with React apart). Its parts, their slots, attributes, `--collapsible-panel-height` and callbacks stay, and its types come out beside it (`CollapsibleProps`, `CollapsibleOpenChangeDetails` and the rest).

What an app may have to change:

- `CollapsibleTrigger` is a `<button>`, or a component that renders one (`render={<Button />}`): rendered as another element, it no longer gets `role="button"` and the keyboard.
- In a disabled `<fieldset>` the trigger is disabled by the browser alone, without `data-disabled`: a look reads `:disabled` there.
- `createCollapsibleController` gives a controller of the kit's, of the same shape.

`Accordion`, with `hiddenUntilFound`: a closed panel no longer leaves its height empty on the page, is hidden in the server's markup too, hides again when the change that find in page asked for is canceled, and an item opened by find in page runs `onOpenChangeComplete`.
