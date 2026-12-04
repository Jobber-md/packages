---
'@jobber-space/components': patch
---

Charts under 0: `valueTicks(highest, { min: lowest })` gives an axis that reaches down to the lowest value, 0 always one of its ticks, and returns its `min` with its `max`. `ChartColumn` stands on the zero line and hangs from it under 0, rounded at its free end.
