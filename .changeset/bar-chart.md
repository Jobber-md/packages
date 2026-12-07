---
'@jobber-space/components': patch
---

`BarChart` (`@jobber-space/components/chart-bar`): `ColumnChart` on its side, for categories with long names. The same props (`data`, `x`, `series`), the values along x with their ticks and grid, the categories down the y axis (two lines at most, the whole name in the row's tooltip), a row per category a person reaches with ↑ ↓, and a plot as tall as its rows unless `plotClassName` says; `BarChartSkeleton` holds its place. `ColumnChart` and `BarChart` take `stacked`: a row's series on each other, those under 0 down from the zero line. The chart parts turn with `ChartPlot`'s new `orientation` (`horizontal`: `ChartColumn` draws a bar), `ChartAxisXTick` and `ChartAxisYTick` take a `value` or an `index`, and `ChartColumn` a `from`. The charts from data write their numbers in the nearest `LocaleProvider`'s locale when they have no `locale` of their own (they wrote English before). The `ChartBars` list is unchanged.
