---
'@jobber-space/components': patch
'@jobber-space/editor': patch
'@jobber-space/form': patch
'@jobber-space/api-contract': patch
'@jobber-space/i18n': patch
'@jobber-space/config': patch
---

What the packages bring is a range now, `^1.2.3`, not an exact version: `tailwind-variants`, `cn`, `country-flag-icons`, `libphonenumber-js` and `lucide-react` (components), every `@tiptap/*` (editor), `@standard-schema/spec` (form, api-contract), `@babel/parser` and `icu-minify` (i18n). An app dedupes them with its own copies and takes a fix without a release of the kit; its lockfile still decides what it installs. ui-sdk's betas stay exact. `@jobber-space/config` takes `@jobber-space/oxlint-plugin` as `workspace:^`, the same version while on `0.0.x`.
