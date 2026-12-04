---
'@jobber-space/components': patch
---

`ChartColumns`, `ChartColumnGroup`, `ChartColumn` (`@jobber-space/components/chart-column`): a column chart inside `ChartPlotArea`, a group of columns per category (a day), one per series side by side, server-rendered in percent of the plot like the line chart. `valueTicks(max, { count, integer })` (`@jobber-space/components/chart`) gives an axis for counts its ticks and top (`valueTicks(37)` → 0–40 by 10). `ChartPointTrigger` takes `highlight="band"` (its band tinted instead of a line across the plot), and `ChartPointMark` places a point's tooltip over a value without a ring: a group's highest column.
