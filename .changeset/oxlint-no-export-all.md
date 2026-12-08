---
'@jobber-space/oxlint-plugin': patch
---

`jobber-space/no-export-all`: a module re-exports by name, `export { a } from …` and `export type { B } from …`, never
`export * from …`; `export * as ns` is left alone. Not in `recommended`: a project turns it on.
