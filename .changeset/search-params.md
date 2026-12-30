---
'@jobber-space/search-params': patch
---

A new package: a page's address read and written through its zod schema, of `zod` or `zod/mini`. `readSearchParams` and `readQuery` give typed values, with a field's default (or `undefined`) for a parameter that is absent, empty or refused by the schema; `searchParamsQuery` and `changeQuery` write an address without the defaults. Plain functions, no React and no framework; `zod` 4 is a peer dependency.
