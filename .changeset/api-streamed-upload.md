---
'@jobber-space/api': patch
---

An upload read as it comes: `formData({ stream: true, fileSize, files })` hands the handler its parts in order, each file a `ReadableStream`, with a 413 past a file's size, past its count, or past `limits.form` for what is held in memory. Nothing of it needs Node: the app writes a file where it wants.
