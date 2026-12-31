---
'@jobber-space/components': patch
---

`HoverCard`, `Tour` and a chart's points stand on the kit's own popups, as `Tooltip` and `Popover` do, with no ui-sdk popup behind them: `HoverCard` weighs 6 KB instead of 40, `Tour` 25 instead of 64, `LineChart` 10 instead of 51 (gzip, with React apart). What they do, their slots and their attributes stay.

`Tooltip` takes `toggleable`: a press opens it and keeps it open, and the next one closes it, for a trigger that does nothing else.

What an app may have to change:

- The card, the step and a chart's tooltip are the browser's popover, which has a border, a padding, a background and a text colour of its own until the app's CSS sets them, as `popover-content` and `tooltip-content` do. A look that leaves one of the four out on `hover-card-content`, `tour-content` or `chart-tooltip-content` sets it now (`border: 0`).
- `HoverCard` has no `onPayloadChange`, and `HoverCardContent` no `container`: the card is always in place, next to its link.
- `ChartPoints` has no `controller` and no `disabled`, and a `chart-point` no `data-orientation`: the plot has it (`[data-slot='chart-plot'][data-orientation='vertical']`).
- `createHoverCardController` gives a controller of the kit's, of the same shape as a popover's.

A popup of the kit's whose CSS caps it by `--available-width` or `--available-height` goes to the other side when it does not fit, a `Popover` and a `Tooltip` too: it was squeezed into the room it had.
