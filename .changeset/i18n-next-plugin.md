---
'@jobber-space/i18n-next': patch
---

`withI18n(config)` of `@jobber-space/i18n-next/plugin`, for the app's `next.config.ts`: it compiles the app's texts as `next build`, `next typegen` and `next dev` load the config (and again on every change in `next dev`), and adds the aliases to `src/i18n/locales.ts` and `src/i18n/request.ts`, the loader over the app's catalog and the installed packages whose texts it shows to `transpilePackages`. An app that takes it drops `i18n-messages` from its scripts, the two aliases and `@jobber-space/i18n/loader` from its config (a config that still names the loader fails: it would run twice).
