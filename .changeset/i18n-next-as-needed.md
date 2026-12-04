---
'@jobber-space/i18n-next': patch
---

`defineLocales({ localePrefix: 'as-needed' })`: the default locale's addresses have no prefix, as next-intl's `as-needed` (`/orders` and `/ro/orders`). The proxy rewrites such an address to the folder of the default locale when that is the locale it finds (the cookie, then `Accept-Language`), and redirects the default locale's prefix (`/en/orders`) to the address without it, with its cookie. `Link`, `redirect`, the router and `localizedPath` write the default locale's addresses without the prefix; `splitLocale` gives its `prefix` as `''`, and now the `locale` too. `localePrefix` is `always` by default: nothing changes for an app that doesn't set it.
