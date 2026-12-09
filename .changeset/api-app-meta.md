---
'@jobber-space/api': patch
---

An app's hooks read `meta` by its type: `defineApp<z.output<typeof meta>>(…)` gives every event's `entry.meta` what the
app's schema makes of an operation's, so a key it doesn't have is a type error. A module of `defineModule` carries its
API's `meta` as `Module<M>`, and `use` refuses, in the types, one whose `meta` lacks what the app reads. A module of no
API, or one typed `Module`, fits any app. The events and hooks take the `meta` as a parameter (`RequestEvent<M>`,
`AppHooks<M>` …); without it, as before, any `meta`.
