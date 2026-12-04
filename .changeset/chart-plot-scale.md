---
'@jobber-space/components': patch
---

Charts take their scale once:

- `ChartPlot` takes `max`, `min` and `count` and gives them to every mark inside as CSS variables (`--chart-max`, `--chart-min`, `--chart-count`): a tick, a grid line, a line, a dot, a column, a point sets only its `value` or its `index`. A mark's own `max`, `min` or `count` still wins for it, so charts written today are unchanged. `ChartAxisXTick` keeps `count` for thinning its labels.
- `ChartLine` takes `dots`, a dot on each value; its stroke is a variable a project may set (`--chart-line-width`, 2px).
- `ChartBars` takes `max` (100 by default) for its bars and marks, and `ChartBarFill` a `color`, as the other charts take theirs (`bg-*` classes still work).
- Right to left: the marks stand from the inline start and the line mirrors, so a chart reads from the right in Arabic, its points' arrows following.
- The y axis's labels are as wide as a project sets (`--chart-axis-y-width`, 36px otherwise).
