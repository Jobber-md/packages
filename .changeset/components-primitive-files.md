---
'@jobber-space/components': patch
---

A component's files without React are named by what they hold: `<name>.primitive.ts` its primitive (`copy-button.primitive.ts`, `sidebar.primitive.ts`) and `<name>.preference.ts` its saved preference (`sidebar.preference.ts`, `theme/theme.preference.ts`), in place of `<name>.core.ts`; plain helpers by their content (`chart-scale.ts`, `date-range-picker-value.ts`, `discard-changes-link.ts`, `flag-store.ts`). Nothing changes for an app: the entries and what they export are the same.
