---
'@jobber-space/components': patch
---

Charts from data: `LineChart` (`@jobber-space/components/chart-line`) and `ColumnChart` (`@jobber-space/components/chart-column`) take rows and series (`data`, `x`, `series={{ key: { label, color } }}`) and draw what took 40–60 lines of parts: the header, the legend, the y axis worked out from the data (`valueTicks`, under 0 too) or from `max` and `min`, the grid, the lines or columns, the points a person reaches with their tooltips, and the x axis. Numbers in `locale` or by `format`, categories by `formatX`; `dots` for a line chart, `points={false}` for a picture. Server components, built on the parts, which stay for a chart of one's own. Their shared types: `ChartSeriesConfig`, `ChartRow`, `DataChartProps` (`@jobber-space/components/chart`).
