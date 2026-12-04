---
'@jobber-space/i18n-next': patch
---

`createNavigation<AppRoutes>()` takes Next's generated routes as they are: the hrefs leave out `/[locale]` and a catch-all `[...rest]` themselves, so an app's `src/i18n/navigation.ts` no longer writes its own `WithoutLocale` type; pages under another folder name it, `createNavigation<AppRoutes, 'lang'>()`. `Href`, `LinkHref` and the new `Pathname` and `StaticPathname` are functions of the same routes (routes already without their locale still work, but a catch-all `[...x]` is now left out of them). `localPath(value, { except })` checks a sign-in's `?next=`: one leading `/`, on this origin once resolved, not `/api` or `/_next`, no locale and no `[`; every href, and so `redirect`, takes what it gives.
