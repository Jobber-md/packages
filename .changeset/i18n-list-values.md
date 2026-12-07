---
'@jobber-space/i18n': patch
'@jobber-space/i18n-next': patch
---

A list as a value is written in the message's locale with `Intl.ListFormat` (`ru, en и ro`), not joined with commas; a plain argument's type is `string | number | readonly string[]`, and `t.rich` takes a list too. A boolean in a plain argument is an error in every build (icu-minify's development build threw, its production one wrote "true"); a select with a `true` or `false` case takes a boolean, and its type now says so (`'true' | boolean | (string & {})`). `i18n-messages` writes these types into `src/generated/values.ts`, so the file changes for every project that has a plain argument or such a select; nothing to commit, it isn't in git.
