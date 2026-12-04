---
'@jobber-space/i18n': patch
---

`i18n-messages` (and `withI18n` of `@jobber-space/i18n-next`) writes one more file into an app's catalog, `.i18n/catalogs/index.mjs`: every locale's catalog under its code, `{ de, fr }`, the JSON imported with its type. Nothing else it writes changes; an app's `.i18n/` is not in git, so a project has nothing to commit.
