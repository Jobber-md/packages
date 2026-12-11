---
'@jobber-space/components': patch
---

Toolbar, the charts (`chart`, `chart-bar`, `chart-column`, `chart-line`) and Diagram draw their looks from nested CSS in
`@layer components` (`toolbar.css`, `chart.css`, `chart-bar.css`, `chart-column.css`, `chart-line.css`, `diagram.css`,
imported by `theme.css`) instead of `tv` recipes, and look the same. A className passed to them is the app's alone,
and wins by layer. The chart's points and each point take slots of their own, `chart-points` and `chart-point`, and a
diagram's controls and node toolbar `diagram-controls` and `diagram-node-toolbar`, so the toolbar's look doesn't apply
under them. A ToolbarButton writes `data-toolbar-button`, which keeps the toolbar's look on a trigger it is drawn as
(`render={<MenuTrigger />}`). A point's crosshair carries `data-highlight`, a diagram's background, edges, controls and minimap their
axes as `data-*`; `chartVariants` and `diagramVariants` list the values. The `--chart-*` variables stay as they are.
A plot given a `plotClassName` without a height now keeps its default height.
