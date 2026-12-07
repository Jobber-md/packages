---
'@jobber-space/i18n': patch
---

`i18n-messages` (and `withI18n` of `@jobber-space/i18n-next`) fails on a plural that lacks a case its locale has, as icu-minify would write it with `other` ("2 файлов"): `messages/ru/home.json: home.files: {count, plural} lacks plural case few (2, 3, …), many (0, 5, …) of ru`. Every locale is checked, the default one too, cardinals and ordinals. An exact case that takes all of a case's numbers stands for it (`=1` for en's `one`), and one case alone may be left to `other` where `other` has no whole numbers (ru's `many`). **Catalogs that passed may fail now:** an app fixes the messages it names when it updates.
