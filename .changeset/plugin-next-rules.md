---
'@jobber-space/oxlint-plugin': patch
---

Three rules for a Next.js app on `@jobber-space/i18n-next`, on through the new preset `@jobber-space/oxlint-plugin/next` (not in `recommended`): `jobber-space/one-translator` (one `useTranslations()` or `getTranslations()` per function), `jobber-space/metadata-shape` (`generateMetadata`'s object over several lines, after a blank line; fixable) and `jobber-space/client-language-name` (a client component names a language through `languageName()`, the same in every browser).
