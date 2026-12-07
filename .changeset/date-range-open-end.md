---
'@jobber-space/components': patch
---

DateRangePicker: `openEnd` lets a range leave an end open, as a filter allows: a switch over the calendar (`DateRangePickerBounds`, `boundLabels`) picks both ends, or one day from which on or up to which, and the button says "From 16 Nov 2026" (`openRangeText`). The value is then `DateRange | OpenDateRange` (`{ start, end: null }` or `{ start: null, end }`); `DateRangePickerProps` takes it as a type parameter that defaults to `DateRange`, so a picker without `openEnd` keeps its types as they were. Not a breaking change.
