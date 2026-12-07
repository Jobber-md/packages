---
'@jobber-space/components': patch
---

DateRangePicker: `trigger="button"` draws one outline button for a report's filter bar instead of the two fields (`DateRangePickerButton` in a layout of one's own): it shows the range in the page's locale ("16 – 20 Nov 2026"), the name of the root's `presets` entry it equals, or `placeholder` ("Any date"), and commits on Apply by default. `presets` (with `presetsLabel`) also draws the named periods beside the calendar in either layout.
