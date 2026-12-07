---
'@jobber-space/i18n': patch
---

The translators' `has`, `find`, `text` and `template` are typed as properties, not methods: passing one on (`messageKey(message, t.has)`) no longer trips an app's type-aware lint (`unbound-method`). Calls are the same.
