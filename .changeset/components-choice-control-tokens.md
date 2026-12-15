---
'@jobber-space/components': patch
---

Checkbox, Radio, Switch, Slider, Chip, Toggle, Tabs and SegmentedControl can be set from outside, as Button, Badge, Card
and the fields are. Nothing looks different until an app sets something.

- **Component tokens.** `--checkbox-*`, `--radio-*`, `--switch-*`, `--slider-*`, `--chip-*`, `--toggle-*`, `--tabs-*` and
  `--segmented-control-*` set sizes, corners, borders, type and colours, on the page or on any part of it. What is chosen
  (checked, pressed, the open tab) is `selected`: `--checkbox-selected-bg`, `--chip-selected-bg-hover`. The README has the
  table, `componentTokens` every name with its default.
- **One segmented look.** `--segmented-control-*` sets the track and the raised segment of a SegmentedControl, of segmented
  Tabs and of a segmented ToggleGroup alike; their sizes stay each one's own.
- **Sizes of an app's own** for Chip, Tabs and SegmentedControl: `chipSize`, `tabsSize` and `segmentedControlSize` in
  `ThemeExtensions`.
- A Switch's knob slides as far as the track leaves it, so a wider switch needs `--switch-width` alone.
- `componentTokens` also lists `--chart-axis-y-width`, `--chart-line-width` and `--scroll-fade-size`, which apps could set
  already.
