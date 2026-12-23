---
'@jobber-space/components': patch
---

AlertClose moves focus on to what comes after the alert whenever the alert goes, after a promise of `onClick` too: until
now an alert hidden once the promise had settled dropped focus to the top of the page.

ImageViewer's thumbnails each have an `id` of their own, or the one they are given. A page with several no longer warns of
a hydration mismatch when React pauses among them.
