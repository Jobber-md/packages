---
'@jobber-space/api': patch
---

An upload read as it comes (`formData({ stream: true, … })`) is read from Node's own request, for about 14% less of the
processor's time. Nothing changes for an app.
