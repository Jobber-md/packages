---
'@jobber-space/components': patch
---

Styles: a few techniques of ui-sdk's own stylesheet.

- A look several parts share (`button-look`, `control`, `control-group`, `list-row`, the popup looks) is one
  `:is()` rule listing the kit's parts, not a copy in each part's rule: the compiled CSS holds each look once, and
  nothing looks different. The utilities stay for an app's own elements.
- A list's highlighted row is outlined when the list is used from the keyboard (ui-sdk's `data-modality`), where
  the fill alone was too faint to follow. With the pointer it keeps the fill alone.
- A control's 16px text and a list row's 44px height go by the pointer (`pointer-coarse:`), not by the screen's
  width: an iPad, as wide as a laptop, no longer zooms into a field, and a narrow window with a mouse keeps the
  desktop sizes. A menu's items now take 44px on a touch screen too.
- `pending-dim`, a new utility: a pending row or toast action dims 150ms after the wait begins and lifts 300ms
  after it ends, so a quick action no longer flickers.
- `rounded-pill` (`--radius-pill`) follows `--roundness`: a switch, a chip, a slider, a progress or meter bar and
  a round player or viewer button are square at `--roundness: 0` with the rest of the kit. `rounded-full` stays
  for what is round by nature (an avatar, a radio, a status dot, a point on a chart) and for a part's
  `rounded="full"`.
