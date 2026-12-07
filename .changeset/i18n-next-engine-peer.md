---
'@jobber-space/i18n-next': patch
---

`@jobber-space/i18n` is a peer dependency now, not a dependency: an app has one engine, and a different version fails the install (`strictPeerDependencies`) instead of bringing a second copy, whose registry of texts a page doesn't read. The version is the one this package is released with. pnpm installs it with this package when the app doesn't name it, so a package that depends on `@jobber-space/i18n-next` alone keeps working. `@formatjs/intl-localematcher`, `negotiator` and `server-only` are ranges.
