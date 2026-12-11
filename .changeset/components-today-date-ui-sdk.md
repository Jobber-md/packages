---
'@jobber-space/components': patch
---

Calendar and the date pickers take today's date from ui-sdk's `todayDate` (`@ui-sdk/core/date`) instead of a copy of their own. Nothing changes for an app: the copy wasn't exported, and both give the same ISO date in the given time zone.
